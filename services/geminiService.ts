import { GoogleGenAI, Type, Schema, LiveServerMessage, Modality } from "@google/genai";
import { VerificationResult, Language, ChatMessage } from "../types";

const getEnvValue = () => {
  const env = typeof import.meta !== 'undefined' ? (import.meta as any).env : undefined;
  const values = [
    env?.GEMINI_API_KEY,
    env?.VITE_GEMINI_API_KEY,
    env?.API_KEY,
    typeof process !== 'undefined' && process.env ? process.env.GEMINI_API_KEY : undefined,
    typeof process !== 'undefined' && process.env ? process.env.VITE_GEMINI_API_KEY : undefined,
    typeof process !== 'undefined' && process.env ? process.env.API_KEY : undefined,
  ];

  return values.find((value): value is string => typeof value === 'string' && value.trim().length > 0)?.trim() || '';
};

const apiKey = getEnvValue();

export const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const preferredModels = {
  verification: 'gemini-flash-lite-latest',
  qa: 'gemini-flash-lite-latest',
  chat: 'gemini-flash-lite-latest'
};

const isServiceUnavailableError = (error: any) => {
  const text = String(error?.message ?? error ?? '');
  return /RESOURCE_EXHAUSTED|quota|429|NOT_FOUND|no longer available|404|API_KEY/i.test(text);
};

const ensureAiAvailable = () => {
  if (!ai) {
    throw new Error('Gemini API is not configured. Add GEMINI_API_KEY to .env.local and restart the app.');
  }

  return ai;
};

const getFallbackVerificationResult = (message: string): VerificationResult => ({
  match: false,
  matchType: 'NONE',
  medicineName: 'Verification unavailable',
  explanation: message,
  solution: 'Please check your Gemini API key, quota, or billing settings.',
  isExpired: false,
  schedule: []
});

// Helper to clean base64 string for Gemini API
const cleanBase64 = (str: string) => str.replace(/^data:image\/\w+;base64,/, "");

// Helper to compress images client-side before sending to API to reduce latency
const compressImage = (base64Str: string, maxWidth = 1024, quality = 0.8): Promise<string> => {
  return new Promise((resolve) => {
    // If running in SSR or non-browser env, return original
    if (typeof Image === 'undefined' || typeof document === 'undefined') {
      resolve(base64Str);
      return;
    }

    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Maintain aspect ratio
      if (width > maxWidth) {
        height *= maxWidth / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white'; // Handle transparency
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        // Compress to JPEG
        resolve(canvas.toDataURL('image/jpeg', quality));
      } else {
        resolve(base64Str);
      }
    };
    img.onerror = () => resolve(base64Str); // Fallback on error
  });
};

export const verifyMedicine = async (
  prescriptionImages: string[], 
  stripImages: string[],
  language: Language
): Promise<VerificationResult> => {

  // Use actual current date for accurate expiry checking
  const today = new Date().toISOString().split('T')[0];

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      match: { 
        type: Type.BOOLEAN,
        description: "True if it is safe to use (Full Match or Generic Substitute). False only if it is completely wrong medicine."
      },
      matchType: {
        type: Type.STRING,
        enum: ["FULL", "PARTIAL", "NONE"],
        description: "FULL: Exact brand & composition match. PARTIAL: Different brand/generic but SAME salt composition. NONE: Mismatch."
      },
      medicineName: { 
        type: Type.STRING,
        description: "The name of the medicine identified from the images."
      },
      explanation: { 
        type: Type.STRING,
        description: "A clear, concise explanation. If Partial match, explain 'Different brand, same formula'. Mention Expiry Date."
      },
      solution: {
        type: Type.STRING,
        description: "Optional advice if mismatch (e.g. 'Consult doctor')."
      },
      isExpired: { 
        type: Type.BOOLEAN,
        description: "True if the medicine strip expiry date is before today's date."
      },
      schedule: {
        type: Type.ARRAY,
        description: "A list of scheduled doses extracted from the prescription.",
        items: {
          type: Type.OBJECT,
          properties: {
            time: {
              type: Type.STRING,
              description: "Time of day. Allowed values: 'Morning', 'Afternoon', 'Evening', 'Night'.",
            },
            dosage: {
              type: Type.STRING,
              description: "Dosage quantity (e.g., '1 Tablet', '5ml').",
            },
            food: {
              type: Type.STRING,
              description: "Food instruction. Allowed values: 'Before Food', 'After Food', 'With Food', null.",
            }
          },
          required: ["time", "dosage", "food"]
        }
      }
    },
    required: ["match", "matchType", "medicineName", "explanation", "isExpired", "schedule"],
  };

  const languageInstruction = language === 'hi' 
    ? "Provide the 'explanation' field in Hindi. Keep the 'medicineName' in English. For the 'schedule', ALWAYS use the English keys ('Morning', 'Before Food', etc) so the app can map them to icons, even if the explanation is in Hindi." 
    : "Provide the 'explanation' field in English.";

  const prompt = `
    You are an expert medical pharmacist assistant. Your task is to verify if a medicine strip matches a doctor's prescription and is safe to use.
    
    Today's date is: ${today}.

    Input:
    1. Prescription Images: One or more images of a doctor's handwritten or printed prescription.
    2. Medicine Strip Images: One or more images of the medicine strip or packaging (front/back).

    Instructions:
    1. Analyze ALL prescription images to find the prescribed medicine name, dosage, and FREQUENCY.
    2. Analyze ALL medicine strip images to identify the medicine name, composition (salts), and Expiry Date. Combine info from front/back if provided.
    3. COMPARE Medicine Name & Composition:
       - EXACT MATCH: Brand name and strength match exactly -> Set matchType = "FULL", match = true.
       - GENERIC/PARTIAL MATCH: Brand name is different, but the SALT COMPOSITION (active ingredients) and strength are the SAME -> Set matchType = "PARTIAL", match = true.
       - MISMATCH: Salt composition is different -> Set matchType = "NONE", match = false.
    4. STRICTLY Check Expiry: Compare the visible Expiry Date on the strip against Today's Date (${today}).
       - If the Expiry Date is before Today's Date, set 'isExpired' to true.
    5. Construct the 'schedule' array based on the frequency found in the prescription (OD, BD, TDS, PC, AC).
    6. Error Handling: If images are too blurry to read ANY text, set match=false, matchType="NONE", and explanation="Image is too blurry to read. Please retake photo with better lighting."
    7. ${languageInstruction}
    8. Formatting: If 'isExpired' is true, strictly wrap the identified expiry date text in the 'explanation' string with <mark> tags (e.g. "Expired on <mark>12/2024</mark>"). Do not use markdown bold/italic.
    9. If match is false (Mismatch), provide a helpful 'solution' string (e.g. "Please check the prescription again" or "Consult your doctor").
    
    Output:
    Return a JSON object with the verification results as per the schema.
  `;

  try {
    const client = ensureAiAvailable();

    // Compress images before sending to reduce latency
    const compressedPrescriptions = await Promise.all(prescriptionImages.map(img => compressImage(img)));
    const compressedStrips = await Promise.all(stripImages.map(img => compressImage(img)));

    // Create image parts for all prescription images
    const prescriptionParts = compressedPrescriptions.map(img => ({
      inlineData: { mimeType: 'image/jpeg', data: cleanBase64(img) }
    }));

    // Create image parts for all strip images
    const stripParts = compressedStrips.map(img => ({
      inlineData: { mimeType: 'image/jpeg', data: cleanBase64(img) }
    }));

    const response = await client.models.generateContent({
      model: preferredModels.verification,
      contents: {
        parts: [
          ...prescriptionParts,
          ...stripParts,
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        thinkingConfig: { thinkingBudget: 1024 },
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI");
    }

    const result = JSON.parse(resultText) as VerificationResult;
    return result;
  } catch (error) {
    console.error("Gemini API Error:", error);

    if (isServiceUnavailableError(error)) {
      return getFallbackVerificationResult(
        'The Gemini AI service is currently unavailable. Please check the API key, billing, or quota settings.'
      );
    }

    throw new Error("Could not verify medicine. Please try again with clearer photos.");
  }
};

export const askMedicineQuestion = async (
  stripImages: string[], 
  question: string,
  language: Language
): Promise<{ text: string, sources?: any[] }> => {
  const languageInstruction = language === 'hi' ? "Answer in simple Hindi." : "Answer in simple English.";
  
  const prompt = `
    The user has a question about the medicine shown in the image.
    Question: "${question}"
    
    Instructions:
    1. Identify the medicine from the image.
    2. Answer the question specifically for this medicine.
    3. Keep the answer short (2-3 sentences), simple, and easy to understand for an elderly person.
    4. ${languageInstruction}
    5. If the question requires current medical news or side effects, use Google Search grounding.
  `;

  try {
    const client = ensureAiAvailable();

    const compressedStrips = await Promise.all(stripImages.map(img => compressImage(img)));
    const stripParts = compressedStrips.map(img => ({
      inlineData: { mimeType: 'image/jpeg', data: cleanBase64(img) }
    }));

    const response = await client.models.generateContent({
      model: preferredModels.qa,
      contents: {
        parts: [
          ...stripParts,
          { text: prompt }
        ]
      },
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const text = response.text || "I'm sorry, I couldn't understand that.";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return { text, sources };

  } catch (error) {
    console.error("Gemini QA Error:", error);

    if (isServiceUnavailableError(error)) {
      return {
        text: 'The medicine assistant is temporarily unavailable because the Gemini API quota or key is not valid. Please check your billing or API settings.'
      };
    }

    throw new Error("Could not answer question.");
  }
};

export const chatWithMedicineBot = async (
  history: ChatMessage[], 
  newMessage: string,
  language: Language
): Promise<string> => {
  try {
    const client = ensureAiAvailable();

    const systemInstruction = language === 'hi' 
      ? "You are a helpful medical assistant named 'Medi Mitra'. Answer health questions simply in Hindi." 
      : "You are a helpful medical assistant named 'Medi Mitra'. Answer health questions simply in English.";

    const chat = client.chats.create({
      model: preferredModels.chat,
      config: {
        systemInstruction: systemInstruction,
        thinkingConfig: { thinkingBudget: 1024 }
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text || "I didn't understand.";
  } catch (error) {
    console.error("Chat Error:", error);

    if (isServiceUnavailableError(error)) {
      return language === 'hi'
        ? 'मेडी मित्रा अभी अस्थायी रूप से उपलब्ध नहीं है। कृपया Gemini API की quota या billing/settings की जाँच करें।'
        : 'Medi Mitra is temporarily unavailable. Please check the Gemini API key, quota, or billing settings.';
    }

    throw new Error("Chat service unavailable.");
  }
};