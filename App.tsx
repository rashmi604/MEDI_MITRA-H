// Release milestone 50: safety review checkpoint
// Release milestone 49: safety review checkpoint
// Release milestone 48: safety review checkpoint
// Release milestone 47: safety review checkpoint
// Release milestone 46: safety review checkpoint
// Release milestone 45: safety review checkpoint
// Release milestone 44: safety review checkpoint
// Release milestone 43: safety review checkpoint
// Release milestone 42: safety review checkpoint
// Release milestone 41: safety review checkpoint
// Release milestone 40: safety review checkpoint
// Release milestone 39: safety review checkpoint
// Release milestone 38: safety review checkpoint
// Release milestone 37: safety review checkpoint
// Release milestone 36: safety review checkpoint
// Release milestone 35: safety review checkpoint
// Release milestone 34: safety review checkpoint
// Release milestone 33: safety review checkpoint
// Release milestone 32: safety review checkpoint
// Release milestone 31: safety review checkpoint
// Release milestone 30: safety review checkpoint
// Release milestone 29: safety review checkpoint
// Release milestone 28: safety review checkpoint
// Release milestone 27: safety review checkpoint
// Release milestone 26: safety review checkpoint
// Release milestone 25: safety review checkpoint
// Release milestone 24: safety review checkpoint
// Release milestone 23: safety review checkpoint
// Release milestone 22: safety review checkpoint
// Release milestone 21: safety review checkpoint
// Release milestone 20: safety review checkpoint
// Release milestone 19: safety review checkpoint
// Release milestone 18: safety review checkpoint
// Release milestone 17: safety review checkpoint
// Release milestone 16: safety review checkpoint
// Release milestone 15: safety review checkpoint
// Release milestone 14: safety review checkpoint
// Release milestone 13: safety review checkpoint
// Release milestone 12: safety review checkpoint
// Release milestone 11: safety review checkpoint
// Release milestone 10: safety review checkpoint
// Release milestone 09: safety review checkpoint
// Release milestone 08: safety review checkpoint
// Release milestone 07: safety review checkpoint
// Release milestone 06: safety review checkpoint
// Release milestone 05: safety review checkpoint
// Release milestone 04: safety review checkpoint
// Release milestone 03: safety review checkpoint
// Release milestone 02: safety review checkpoint
// Release milestone 01: safety review checkpoint
import React, { useState, useEffect, useRef } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { verifyMedicine, askMedicineQuestion, chatWithMedicineBot, ai } from './services/geminiService';
import { VerificationResult, Language, HistoryItem, ChatMessage } from './types';
import { 
  CheckCircleIcon, XCircleIcon, ExclamationIcon, LoadingSpinner, 
  RefreshIcon, SpeakerIcon, MedicalShieldIcon, SunIcon, MoonIcon, SunsetIcon, PlateIcon,
  MicrophoneIcon, WaveformIcon, ToggleMoonIcon, ToggleSunIcon, SmallMicIcon, WarningCircleIcon, ShareIcon,
  ChatIcon, RobotIcon, SparklesIcon, LiveVoiceIcon, UserIcon, SendIcon, PhoneOffIcon, PremiumHistoryIcon, BackIcon, GlobeIcon, TrashIcon, RecentHistoryIcon
} from './components/Icons';
import { Modality, LiveServerMessage } from "@google/genai";

// Declare confetti and SpeechRecognition globals
declare global {
  interface Window {
    confetti: any;
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    webkitAudioContext: any;
  }
}

const translations = {
  en: {
    appTitle: "Medi Mitra",
    newCheck: "New Check",
    setupTitle: "Verify Medicine",
    setupSubtitle: "Upload photos to check safety",
    uploadPrescription: "Prescription",
    uploadStrip: "Medicine Strip",
    verifyButton: "Verify Medicine",
    verifying: "Analyzing...",
    safeToUse: "Safe to Use",
    matchConfirmed: "Match Confirmed",
    partialMatch: "Partial Match",
    genericSub: "Generic Substitute Identified",
    doNotUse: "Do Not Use",
    expired: "Medicine Expired",
    mismatch: "Mismatch Found",
    mismatchDesc: "Does not match prescription",
    medicineDetected: "Identified Medicine",
    analysis: "Explanation",
    expiredLabel: "Expired",
    disclaimer: "Disclaimer: Use for reference only. Always consult a doctor.",
    errorGeneric: "Verification failed. Please try again.",
    playAudio: "Read Aloud",
    shareResult: "Share Result",
    smartSchedule: "Medicine Schedule",
    Morning: "Morning",
    Afternoon: "Afternoon",
    Evening: "Evening",
    Night: "Night",
    "Before Food": "Before Food",
    "After Food": "After Food",
    "With Food": "With Food",
    askQuestionTitle: "Ask a Question",
    tapToSpeak: "Tap & Speak",
    listening: "Listening...",
    processingQuestion: "Thinking...",
    tryAgain: "Try Again",
    uploadAction: "Camera, Gallery or Files",
    recentScans: "Recent Scans",
    loadingStep1: "Scanning Images...",
    loadingStep2: "Reading Prescription...",
    loadingStep3: "Comparing Composition...",
    loadingStep4: "Finalizing Result...",
    voiceControl: "Voice Control",
    verifyTooltip: "Please upload both Prescription and Medicine photos to verify",
    sources: "Sources: Google Search",
    chatWithBot: "Medi Mitra Assistant",
    liveHelp: "Live Voice Help",
    online: "Online",
    typeMessage: "Type a message...",
    speaking: "Speaking...",
    endCall: "End Call",
    historyTitle: "Verification History",
    noHistory: "No scan history found.",
    clearHistory: "Clear History"
  },
  hi: {
    appTitle: "मेडी मित्रा",
    newCheck: "नई जाँच",
    setupTitle: "दवाई सत्यापन",
    setupSubtitle: "सुरक्षा जाँच के लिए फोटो लें",
    uploadPrescription: "डॉक्टर की पर्ची",
    uploadStrip: "दवाई का पत्ता",
    verifyButton: "दवाई की जाँच करें",
    verifying: "जाँच हो रही है...",
    safeToUse: "सुरक्षित है",
    matchConfirmed: "मेल सही है",
    partialMatch: "आंशिक मेल",
    genericSub: "जेनेरिक दवाई (साल्ट समान है)",
    doNotUse: "प्रयोग न करें",
    expired: "दवाई की तारीख निकल गई",
    mismatch: "मेल नहीं खाती",
    mismatchDesc: "पर्ची से अलग है",
    medicineDetected: "पहचानी गई दवाई",
    analysis: "विवरण",
    expiredLabel: "तारीख समाप्त",
    disclaimer: "अस्वीकरण: केवल सहायता के लिए। डॉक्टर की सलाह लें।",
    errorGeneric: "सत्यापन में त्रुटि हुई।",
    playAudio: "सुनें",
    shareResult: "परिणाम साझा करें",
    smartSchedule: "दवाई का समय",
    Morning: "सुबह",
    Afternoon: "दोपहर",
    Evening: "शाम",
    Night: "रात",
    "Before Food": "खाने से पहले",
    "After Food": "खाने के बाद",
    "With Food": "खाने के साथ",
    askQuestionTitle: "सवाल पूछें",
    tapToSpeak: "बोलने के लिए दबाएं",
    listening: "सुन रहा हूँ...",
    processingQuestion: "सोच रहा हूँ...",
    tryAgain: "फिर से कोशिश करें",
    uploadAction: "कैमरा, गैलरी या फाइल चुनें",
    recentScans: "हाल की जाँच",
    loadingStep1: "फोटो स्कैन हो रही है...",
    loadingStep2: "पर्ची पढ़ी जा रही है...",
    loadingStep3: "दवाई मिलाई जा रही है...",
    loadingStep4: "परिणाम तैयार है...",
    voiceControl: "आवाज़ से कंट्रोल",
    verifyTooltip: "जाँच के लिए कृपया पर्ची और दवाई दोनों की फोटो अपलोड करें",
    sources: "स्रोत: गूगल सर्च",
    chatWithBot: "मेडी मित्रा असिस्टेंट",
    liveHelp: "लाइव सहायता",
    online: "ऑनलाइन",
    typeMessage: "संदेश लिखें...",
    speaking: "बोल रहा हूँ...",
    endCall: "कॉल समाप्त करें",
    historyTitle: "जाँच इतिहास",
    noHistory: "कोई पुराना रिकॉर्ड नहीं मिला।",
    clearHistory: "इतिहास मिटाएं"
  }
};

const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl z-[150] flex items-center gap-3 animate-fade-in w-[90%] md:w-auto md:min-w-[300px] justify-between border border-gray-700">
        <span className="text-sm font-semibold truncate">{message}</span>
        <button onClick={onClose} className="text-gray-300 hover:text-white font-bold p-1">✕</button>
    </div>
);

// --- Audio Utils for Live API ---
function base64ToUint8Array(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function floatTo16BitPCM(input: Float32Array) {
    const output = new Int16Array(input.length);
    for (let i = 0; i < input.length; i++) {
        const s = Math.max(-1, Math.min(1, input[i]));
        output[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return output;
}

function arrayBufferToBase64(buffer: ArrayBuffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

const App: React.FC = () => {
  // Changed state to Arrays
  const [prescriptionImages, setPrescriptionImages] = useState<string[]>([]);
  const [stripImages, setStripImages] = useState<string[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [isVoiceControlActive, setIsVoiceControlActive] = useState(false);

  // Q&A State
  const [isListening, setIsListening] = useState(false);
  const [userQuestion, setUserQuestion] = useState<string | null>(null);
  const [qaAnswer, setQaAnswer] = useState<{text: string, sources?: any[]} | null>(null);
  const [isAsking, setIsAsking] = useState(false);

  // Chatbot State
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Live API State
  const [isLiveActive, setIsLiveActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioInputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<Promise<any> | null>(null);
  
  // History View State
  const [showHistoryView, setShowHistoryView] = useState(false);

  // Refs for Speech Recognition
  const recognitionRef = useRef<any>(null);
  const qaRecognitionRef = useRef<any>(null);

  const t = translations[language];

  // --- Effects ---

  // Dark Mode Toggle
  useEffect(() => {
    if (isDarkMode) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Load History - Robust Error Handling
  useEffect(() => {
    try {
      const saved = localStorage.getItem('sehatSaathiHistory');
      if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setHistory(parsed);
          }
      }
    } catch (e) {
      console.error("Failed to load history", e);
      // If history is corrupt, clear it to prevent app crash
      localStorage.removeItem('sehatSaathiHistory');
      setHistory([]);
    }
  }, []);

  // Toast Timer
  useEffect(() => {
    if (showToast) {
        const timer = setTimeout(() => setShowToast(null), 5000);
        return () => clearTimeout(timer);
    }
  }, [showToast]);

  // Scroll to bottom of chat
  useEffect(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, showChat]);

  const triggerConfetti = () => {
    if (window.confetti) {
      window.confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#28a745', '#0056b3', '#ffffff']
      });
    }
  };

  const speakText = (text: string, isWarning: boolean = false) => {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    // Strip HTML tags for speech
    const cleanText = text.replace(/<[^>]*>/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = window.speechSynthesis.getVoices();
    
    const targetLangPrefix = language === 'hi' ? 'hi' : 'en';
    let voice = voices.find(v => v.lang.startsWith(language === 'hi' ? 'hi-IN' : 'en-US'));
    if (!voice) {
        voice = voices.find(v => v.lang.startsWith(targetLangPrefix));
    }
    if (voice) {
        utterance.voice = voice;
    }
    
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    utterance.volume = isWarning ? 1.0 : 0.9;
    utterance.rate = isWarning ? 0.9 : 1.0;

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (result) {
        if (result.match && !result.isExpired) {
          if (result.matchType === 'FULL') triggerConfetti();
        }
        const timer = setTimeout(() => {
            speakText(result.explanation, !result.match || result.isExpired);
        }, 800);
        return () => clearTimeout(timer);
    } else {
        window.speechSynthesis.cancel();
    }
  }, [result]);

  const handleAddImage = (file: File, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setter(prev => [...prev, reader.result as string]);
      // Reset states
      setResult(null);
      setError(null);
      setQaAnswer(null);
      setUserQuestion(null);
      window.speechSynthesis.cancel();
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (index: number, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(prev => prev.filter((_, i) => i !== index));
  };

  const handleVerify = async () => {
    if (prescriptionImages.length === 0 || stripImages.length === 0) {
        setShowToast("Please upload at least one image for both sections.");
        return;
    }

    setLoading(true);
    setLoadingStep(1);
    setError(null);
    setResult(null);
    setQaAnswer(null);
    setUserQuestion(null);
    window.speechSynthesis.cancel();

    // Step Animation - Fast for 2.5 flash
    const stepInterval = setInterval(() => {
        setLoadingStep(prev => prev < 4 ? prev + 1 : prev);
    }, 500); 

    try {
      const data = await verifyMedicine(prescriptionImages, stripImages, language);
      clearInterval(stepInterval);
      setLoadingStep(4);
      
      setTimeout(() => {
        setResult(data);
        
        // Save to History (Save ALL results)
        const newItem: HistoryItem = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            medicineName: data.medicineName,
            result: data
        };
        
        setHistory(prev => {
            const filtered = prev.filter(p => p.medicineName !== data.medicineName || (Date.now() - p.timestamp > 60000));
            const updated = [newItem, ...filtered].slice(0, 10);
            localStorage.setItem('sehatSaathiHistory', JSON.stringify(updated));
            return updated;
        });

        setLoading(false);
        setLoadingStep(0);
      }, 500);
    } catch (err: any) {
      clearInterval(stepInterval);
      setLoading(false);
      setLoadingStep(0);
      setError(err.message || t.errorGeneric);
      setShowToast(err.message || t.errorGeneric);
    }
  };

  const handleReset = () => {
      setPrescriptionImages([]);
      setStripImages([]);
      setResult(null);
      setError(null);
      setQaAnswer(null);
      setUserQuestion(null);
      window.speechSynthesis.cancel();
  };

  const handleClearHistory = () => {
      if (history.length === 0) return;
      if (window.confirm("Are you sure you want to clear all history?")) {
          setHistory([]);
          localStorage.removeItem('sehatSaathiHistory');
          setShowToast("History cleared");
      }
  };

  const handleShare = async () => {
      if (!result) return;
      const statusText = result.isExpired ? t.expiredLabel : 
                         result.matchType === 'PARTIAL' ? t.partialMatch :
                         result.match ? t.safeToUse : t.doNotUse;
      
      const shareData = {
          title: t.appTitle,
          text: `${t.appTitle} Verification\n\nMedicine: ${result.medicineName}\nStatus: ${statusText}\n\n${result.explanation.replace(/<[^>]*>/g, '')}\n\nDisclaimer: Consult a doctor.`
      };

      if (navigator.share) {
          try {
              await navigator.share(shareData);
          } catch (err) {
              // User cancelled
          }
      } else {
          navigator.clipboard.writeText(shareData.text);
          setShowToast("Result copied to clipboard");
      }
  };

  const getTimeIcon = (time: string) => {
    switch(time) {
      case 'Morning': return <SunIcon />;
      case 'Afternoon': return <SunIcon />;
      case 'Evening': return <SunsetIcon />;
      case 'Night': return <MoonIcon />;
      default: return <SunIcon />;
    }
  };

  // --- Simplified Debug-Friendly Voice Logic ---
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Voice not supported in this browser. Please use Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // One-shot command
    recognition.interimResults = false;
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';

    recognition.onstart = () => {
      setIsVoiceControlActive(true);
      setShowToast("Listening...");
    };

    recognition.onend = () => {
      setIsVoiceControlActive(false);
    };

    recognition.onerror = (event: any) => {
      setIsVoiceControlActive(false);
      if (event.error === 'not-allowed') {
         setShowToast("Microphone permission denied. Check settings.");
      } else {
         setShowToast("Voice Error: " + event.error);
      }
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      setShowToast(`Heard: ${transcript}`);

      // Basic Command Parsing
      if (transcript.includes("check") || transcript.includes("verify") || transcript.includes("जाँच") || transcript.includes("check karo")) {
        handleVerify();
      } else if (transcript.includes("reset") || transcript.includes("clear") || transcript.includes("saaf")) {
        handleReset();
      }
    };

    try {
        recognition.start();
    } catch (e) {
        console.error("Start error:", e);
        setShowToast("Could not start microphone.");
    }
  };

  // --- Q&A Voice Input Logic ---
  const startListeningQa = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input not supported in this browser.");
      return;
    }

    try {
        const recognition = new SpeechRecognition();
        qaRecognitionRef.current = recognition;
        
        recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        
        recognition.onend = () => {
            setIsListening(false);
            qaRecognitionRef.current = null;
        };
        
        recognition.onerror = (event: any) => {
            setIsListening(false);
            qaRecognitionRef.current = null;
            if (event.error === 'not-allowed') {
                 setShowToast("Microphone permission denied.");
            } else {
                 setShowToast("QA Mic Error: " + event.error);
            }
        };

        recognition.onresult = async (event: any) => {
          const transcript = event.results[0][0].transcript;
          setUserQuestion(transcript);
          if (stripImages.length > 0) {
             handleAskQuestion(transcript);
          } else {
             setShowToast("Please upload medicine image first.");
          }
        };

        recognition.start();
    } catch(e) {
        setShowToast("QA Microphone start error.");
        setIsListening(false);
        qaRecognitionRef.current = null;
    }
  };

  const handleAskQuestion = async (question: string) => {
    if (stripImages.length === 0) return;
    setIsAsking(true);
    try {
        const result = await askMedicineQuestion(stripImages, question, language);
        setQaAnswer(result);
        speakText(result.text);
    } catch (e) {
        setQaAnswer({ text: "Sorry, I couldn't understand. Try again." });
    } finally {
        setIsAsking(false);
    }
  };

  const handleChatSend = async () => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setIsChatLoading(true);

    try {
        const botResponse = await chatWithMedicineBot(chatMessages, userMsg.text, language);
        const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: botResponse };
        setChatMessages(prev => [...prev, botMsg]);
    } catch (e) {
        const errorMsg: ChatMessage = { id: Date.now().toString(), role: 'model', text: "Sorry, I encountered an error." };
        setChatMessages(prev => [...prev, errorMsg]);
    } finally {
        setIsChatLoading(false);
    }
  };

  // --- Live API Implementation ---
  const stopLiveSession = () => {
     setIsLiveActive(false);
     
     // Stop stream
     if (streamRef.current) {
         streamRef.current.getTracks().forEach(track => track.stop());
         streamRef.current = null;
     }
     
     // Stop Audio Contexts
     if (audioContextRef.current) {
         audioContextRef.current.close();
         audioContextRef.current = null;
     }
     if (audioInputContextRef.current) {
         audioInputContextRef.current.close();
         audioInputContextRef.current = null;
     }
     
     processorRef.current = null;
     sessionRef.current = null;
  };

  const startLiveSession = async () => {
      if (isLiveActive) return;
      if (!ai) {
        setShowToast('Gemini AI is not configured. Add a valid API key to .env.local.');
        return;
      }

      try {
        // 1. Initialize Audio Contexts
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const audioContext = new AudioContext({ sampleRate: 24000 }); // Output
        const inputContext = new AudioContext({ sampleRate: 16000 }); // Input
        
        audioContextRef.current = audioContext;
        audioInputContextRef.current = inputContext;
        nextStartTimeRef.current = 0;

        // 2. Get Microphone Stream
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        
        setIsLiveActive(true);
        setShowToast("Connecting to Medi Mitra Live...");

        // 3. Connect to Gemini Live API
        // CRITICAL: We use a ref to track the session promise to prevent stale closures
        const sessionPromise = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks: {
                onopen: () => {
                     setShowToast("Connected! Start speaking.");
                     
                     // Setup Input Streaming
                     const source = inputContext.createMediaStreamSource(stream);
                     const processor = inputContext.createScriptProcessor(4096, 1, 1);
                     
                     processor.onaudioprocess = (e) => {
                         const inputData = e.inputBuffer.getChannelData(0);
                         const pcm16 = floatTo16BitPCM(inputData);
                         const base64Data = arrayBufferToBase64(pcm16.buffer);
                         
                         // Send to Gemini
                         sessionPromise.then(session => {
                             session.sendRealtimeInput({
                                 media: { mimeType: 'audio/pcm;rate=16000', data: base64Data }
                             });
                         });
                     };
                     
                     source.connect(processor);
                     processor.connect(inputContext.destination);
                     
                     processorRef.current = processor;
                     audioSourceRef.current = source;
                },
                onmessage: async (msg: LiveServerMessage) => {
                    // Handle Audio Output from Model
                    const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                    if (base64Audio) {
                        try {
                            const audioBytes = base64ToUint8Array(base64Audio);
                            const int16Array = new Int16Array(audioBytes.buffer);
                            
                            // Decode custom PCM to AudioBuffer
                            // Since it's raw PCM, we create buffer manually
                            const buffer = audioContext.createBuffer(1, int16Array.length, 24000);
                            const channelData = buffer.getChannelData(0);
                            for (let i = 0; i < int16Array.length; i++) {
                                channelData[i] = int16Array[i] / 32768.0;
                            }
                            
                            // Schedule playback
                            const source = audioContext.createBufferSource();
                            source.buffer = buffer;
                            source.connect(audioContext.destination);
                            
                            const currentTime = audioContext.currentTime;
                            const startTime = Math.max(currentTime, nextStartTimeRef.current);
                            source.start(startTime);
                            nextStartTimeRef.current = startTime + buffer.duration;

                        } catch (e) {
                            console.error("Audio decoding error", e);
                        }
                    }
                    
                    // Handle Interruption
                    if (msg.serverContent?.interrupted) {
                        nextStartTimeRef.current = 0;
                        // In a real app we would stop current source nodes here
                    }
                },
                onclose: () => {
                    if (isLiveActive) stopLiveSession();
                },
                onerror: (err) => {
                    console.error("Live API Error", err);
                    setShowToast("Connection Error. Please try again.");
                    stopLiveSession();
                }
            },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
                }
            }
        });
        
        sessionRef.current = sessionPromise;

      } catch (e: any) {
          console.error(e);
          setShowToast("Microphone access failed.");
          stopLiveSession();
      }
  };

  const restoreHistory = (item: HistoryItem) => {
      // Validate item integrity before restore
      if (item && item.result) {
        setResult(item.result);
        setPrescriptionImages([]);
        setStripImages([]);
        setShowHistoryView(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setShowToast("Invalid history item.");
      }
  };

  const hasImages = prescriptionImages.length > 0 && stripImages.length > 0;

  return (
    // Outer Container
    <div className={`min-h-screen w-full flex flex-col items-center justify-start md:justify-center md:py-10 transition-colors duration-300 font-sans ${isDarkMode ? 'bg-gray-900' : 'bg-[#f8f9fa]'}`}>
      
      {showToast && <Toast message={showToast} onClose={() => setShowToast(null)} />}

      {/* App Frame */}
      <div className={`w-full md:max-w-md lg:max-w-md bg-white dark:bg-gray-800 transition-colors duration-300 shadow-none md:shadow-2xl md:rounded-[36px] overflow-hidden min-h-screen md:min-h-[85vh] md:h-auto flex flex-col relative border-0 md:border border-gray-100 dark:border-gray-700`}>
        
        {/* Header */}
        <header className="glass-header text-white sticky top-0 z-30 shadow-md">
          <div className="px-4 py-4 md:px-5 md:py-5 flex justify-between items-center">
            {/* Left: App Logo */}
            <div className="flex items-center gap-3">
               <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-md shadow-inner">
                  <MedicalShieldIcon />
               </div>
               <div className="flex flex-col">
                   <h1 className="text-xl md:text-2xl font-bold tracking-tight leading-none text-white">{t.appTitle}</h1>
                   <p className="text-[10px] md:text-xs text-blue-50 font-medium opacity-90 mt-0.5">AI Powered Safety</p>
               </div>
            </div>

            {/* Right: Actions Toolbar */}
            <div className="flex items-center gap-2 bg-white/10 p-1.5 rounded-full backdrop-blur-md shadow-sm border border-white/10">
                {/* Language Toggle */}
                <button 
                  onClick={() => setLanguage(l => l === 'en' ? 'hi' : 'en')}
                  className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/20 transition-all relative group"
                  title="Change Language"
                >
                   <GlobeIcon />
                   <span className="absolute -bottom-1 -right-1 text-[8px] bg-blue-800 px-1 rounded-sm font-bold border border-blue-400">
                     {language.toUpperCase()}
                   </span>
                </button>

                <div className="w-[1px] h-5 bg-white/20"></div>

                {/* Dark Mode Toggle */}
                <button 
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/20 transition-all"
                  title="Toggle Theme"
                >
                    {isDarkMode ? <ToggleSunIcon /> : <ToggleMoonIcon />}
                </button>

                <div className="w-[1px] h-5 bg-white/20"></div>

                {/* History Button (Main Action) */}
                <button 
                  onClick={() => setShowHistoryView(true)}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-white text-[#0056b3] shadow-md hover:scale-110 active:scale-95 transition-all"
                  title="View History"
                >
                  <PremiumHistoryIcon />
                </button>
            </div>
          </div>
        </header>

        {/* Live Voice Call Interface */}
        {isLiveActive && (
             <div className="absolute inset-0 z-50 bg-gradient-to-b from-blue-600 to-indigo-900 flex flex-col items-center justify-between py-12 px-6 animate-fade-in text-white h-full">
                  <div className="w-full flex justify-between items-center">
                      <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
                         <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                         <span className="text-sm font-medium">{t.online}</span>
                      </div>
                  </div>
                  <div className="flex flex-col items-center justify-center relative flex-grow">
                      <div className="absolute w-64 h-64 bg-blue-400/20 rounded-full animate-ping opacity-75"></div>
                      <div className="absolute w-48 h-48 bg-blue-400/30 rounded-full animate-pulse"></div>
                      <div className="relative w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-2xl z-10">
                          <RobotIcon />
                      </div>
                      <h2 className="mt-8 text-2xl font-bold tracking-tight text-white">{t.liveHelp}</h2>
                      <p className="mt-2 text-blue-100 animate-pulse font-medium">{t.listening}</p>
                  </div>
                  <div className="w-full flex justify-center items-center pb-8">
                       <button 
                         onClick={stopLiveSession}
                         className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 active:scale-95 transition-all"
                         title={t.endCall}
                         aria-label={t.endCall}
                       >
                           <PhoneOffIcon />
                       </button>
                  </div>
             </div>
        )}

        {/* Full History View - INCREASED Z-INDEX to 100 */}
        {showHistoryView ? (
             <div className="absolute inset-0 z-[100] bg-gray-50 dark:bg-gray-900 flex flex-col animate-fade-in h-full">
                {/* Header */}
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setShowHistoryView(false)} className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-full transition-colors">
                            <BackIcon />
                        </button>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t.historyTitle}</h2>
                    </div>
                    {/* Clear History Button */}
                    <button 
                        onClick={handleClearHistory}
                        disabled={history.length === 0}
                        className={`text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-full transition-colors flex items-center gap-1 ${history.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={t.clearHistory}
                        aria-label={t.clearHistory}
                    >
                        <TrashIcon />
                    </button>
                </div>

                {/* List */}
                <div className="flex-grow overflow-y-auto p-4 space-y-3">
                    {history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                             <PremiumHistoryIcon />
                             <p className="mt-4 font-medium">{t.noHistory}</p>
                        </div>
                    ) : (
                        history.map((item) => (
                            <div 
                                key={item.id}
                                onClick={() => restoreHistory(item)}
                                className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-md transition-all active:scale-[0.98] flex items-center gap-4"
                            >
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                                    item.result?.isExpired ? 'bg-red-100 text-red-700' : 
                                    !item.result?.match ? 'bg-red-100 text-red-700' :
                                    item.result?.matchType === 'PARTIAL' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-700'
                                }`}>
                                     {item.result?.isExpired ? <ExclamationIcon /> : 
                                      !item.result?.match ? <XCircleIcon /> : 
                                      item.result?.matchType === 'PARTIAL' ? <WarningCircleIcon /> : <CheckCircleIcon />}
                                </div>
                                <div className="flex-grow min-w-0">
                                     <h3 className="font-bold text-gray-900 dark:text-white truncate text-lg">{item.medicineName || "Unknown"}</h3>
                                     <p className="text-xs text-gray-500 mt-1">
                                        {new Date(item.timestamp).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', {
                                            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                        })}
                                     </p>
                                </div>
                                <div className={`text-xs font-bold px-3 py-1 rounded-full ${
                                     item.result?.isExpired ? 'bg-red-100 text-red-800' : 
                                     !item.result?.match ? 'bg-red-100 text-red-800' : 
                                     'bg-green-100 text-green-800'
                                }`}>
                                      {item.result?.isExpired ? t.expiredLabel : 
                                       !item.result?.match ? t.mismatch : 
                                       t.safeToUse}
                                </div>
                            </div>
                        ))
                    )}
                </div>
             </div>
        ) : null}

        {/* Chatbot Interface */}
        {showChat && !showHistoryView && (
             <div className="absolute inset-0 z-40 bg-white dark:bg-gray-800 flex flex-col animate-fade-in h-full">
                <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-100 dark:bg-indigo-900 p-2 rounded-full">
                            <RobotIcon />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900 dark:text-white leading-none">{t.chatWithBot}</h2>
                            <span className="text-xs text-green-600 font-medium flex items-center gap-1 mt-1">
                                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> {t.online}
                            </span>
                        </div>
                    </div>
                    <button onClick={() => setShowChat(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-700 p-2 rounded-full transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center">
                        <XCircleIcon />
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
                    {chatMessages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 opacity-60">
                            <RobotIcon />
                            <p className="mt-4 text-sm font-medium">How can I help you today?</p>
                        </div>
                    )}
                    {chatMessages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'model' && (
                                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                                    <RobotIcon />
                                </div>
                            )}
                            <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm text-sm ${
                                msg.role === 'user' 
                                ? 'bg-[#0056b3] text-white rounded-br-none' 
                                : 'bg-white dark:bg-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-bl-none text-gray-800'
                            }`}>
                                {msg.text}
                            </div>
                            {msg.role === 'user' && (
                                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center ml-2 flex-shrink-0 mt-1">
                                    <UserIcon />
                                </div>
                            )}
                        </div>
                    ))}
                    {isChatLoading && (
                        <div className="flex justify-start">
                             <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center mr-2">
                                <RobotIcon />
                            </div>
                            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1">
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></span>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-full px-2 py-1 border border-transparent focus-within:border-blue-500 transition-colors">
                        <input 
                            type="text" 
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder={t.typeMessage}
                            className="flex-grow bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white px-4 py-3 text-sm placeholder-gray-500 outline-none"
                            onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                        />
                        <button 
                            onClick={handleChatSend}
                            disabled={!chatInput.trim()}
                            className="bg-[#0056b3] text-white p-2.5 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 shadow-md min-w-[44px] min-h-[44px] flex items-center justify-center"
                            aria-label="Send message"
                        >
                            <SendIcon />
                        </button>
                    </div>
                </div>
             </div>
        )}

        {/* Main Content Area */}
        <main className={`flex-grow flex flex-col overflow-x-hidden relative ${showHistoryView || showChat ? 'hidden' : ''}`}>
          
          {!result ? (
            // Upload View
            <div className="flex flex-col gap-5 p-4 md:p-6 overflow-y-auto animate-fade-in w-full">
              <div className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 p-5 rounded-[24px] border border-blue-100 dark:border-gray-600 shadow-sm w-full">
                <h2 className="text-lg font-bold text-[#004494] dark:text-blue-300 mb-1">{t.setupTitle}</h2>
                <p className="text-sm text-gray-700 dark:text-gray-300">{t.setupSubtitle}</p>
                
                <div className="flex gap-3 mt-4">
                     <button 
                       onClick={() => setShowChat(true)}
                       className="flex-1 bg-white dark:bg-gray-800 py-3 px-4 rounded-2xl text-sm font-bold shadow-sm flex items-center justify-center gap-2 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900 hover:bg-indigo-50 dark:hover:bg-gray-700 transition-colors min-h-[48px]"
                     >
                         <ChatIcon /> {t.chatWithBot}
                     </button>
                     <button 
                       onClick={startLiveSession}
                       className="flex-1 bg-white dark:bg-gray-800 py-3 px-4 rounded-2xl text-sm font-bold shadow-sm flex items-center justify-center gap-2 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900 hover:bg-red-50 dark:hover:bg-gray-700 transition-colors min-h-[48px]"
                     >
                         <LiveVoiceIcon /> {t.liveHelp}
                     </button>
                </div>
              </div>

              <ImageUploader 
                id="prescription-upload"
                label={t.uploadPrescription}
                images={prescriptionImages}
                onAddImage={(file) => handleAddImage(file, setPrescriptionImages)}
                onRemoveImage={(index) => handleRemoveImage(index, setPrescriptionImages)}
                texts={{ uploadAction: t.uploadAction }}
                iconType="prescription"
              />

              <ImageUploader 
                id="strip-upload"
                label={t.uploadStrip}
                images={stripImages}
                onAddImage={(file) => handleAddImage(file, setStripImages)}
                onRemoveImage={(index) => handleRemoveImage(index, setStripImages)}
                texts={{ uploadAction: t.uploadAction }}
                iconType="strip"
              />

              <button
                onClick={handleVerify}
                disabled={loading || !hasImages}
                title={!hasImages ? t.verifyTooltip : ""}
                className={`
                   w-full py-4 md:py-5 rounded-full text-xl font-bold shadow-lg transition-all transform flex items-center justify-center gap-3 min-h-[56px]
                   ${!hasImages 
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                      : 'bg-[#0056b3] text-white hover:bg-blue-800 hover:scale-[1.02] active:scale-95 hover:shadow-xl'
                   }
                `}
              >
                {loading ? <LoadingSpinner /> : null}
                {loading ? t.verifying : t.verifyButton}
              </button>

              {/* Progress Stepper */}
              {loading && (
                  <div className="flex flex-col items-center mt-2 space-y-2">
                      <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700 overflow-hidden">
                          <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: `${loadingStep * 25}%` }}></div>
                      </div>
                      <p className="text-sm font-semibold text-[#004494] animate-pulse">
                          {loadingStep === 1 && t.loadingStep1}
                          {loadingStep === 2 && t.loadingStep2}
                          {loadingStep === 3 && t.loadingStep3}
                          {loadingStep === 4 && t.loadingStep4}
                      </p>
                  </div>
              )}
            </div>
          ) : (
            // Result View
            <div className="flex flex-col gap-6 p-4 md:p-6 overflow-y-auto animate-fade-in w-full">
              <div className={`relative p-6 rounded-[30px] shadow-lg border-2 ${
                  result.match && !result.isExpired
                    ? result.matchType === 'PARTIAL' 
                        ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-700'
                        : 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700'
                    : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700'
                }`}>
                
                {/* Status Header */}
                <div className="flex flex-col items-center text-center mb-6">
                  {result.isExpired ? <ExclamationIcon /> : 
                   !result.match ? <XCircleIcon /> : 
                   result.matchType === 'PARTIAL' ? <WarningCircleIcon /> : <CheckCircleIcon />}
                  
                  <h2 className={`text-2xl md:text-3xl font-extrabold mt-4 leading-tight ${
                      result.isExpired ? 'text-red-700' :
                      !result.match ? 'text-red-700' :
                      result.matchType === 'PARTIAL' ? 'text-yellow-700' : 'text-green-700'
                  }`}>
                    {result.isExpired ? t.expiredLabel : 
                     !result.match ? t.mismatch : 
                     result.matchType === 'PARTIAL' ? t.genericSub : t.matchConfirmed}
                  </h2>
                  
                  <p className="text-base md:text-lg font-medium text-gray-600 mt-2">
                     {result.isExpired ? t.doNotUse : 
                      !result.match ? t.mismatchDesc : 
                      result.matchType === 'PARTIAL' ? t.genericSub : t.safeToUse}
                  </p>
                </div>

                {/* Medicine Name */}
                <div className="bg-white/70 dark:bg-black/20 rounded-2xl p-4 mb-4 backdrop-blur-sm border border-white/50">
                   <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">{t.medicineDetected}</p>
                   <p className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white break-words">
                      {result.medicineName}
                   </p>
                </div>

                {/* Explanation */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
                   <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">{t.analysis}</p>
                      <div className="flex gap-1">
                        <button onClick={handleShare} className="text-gray-500 hover:text-[#0056b3] p-2 min-w-[40px] min-h-[40px] flex items-center justify-center" aria-label="Share">
                            <ShareIcon />
                        </button>
                        <button onClick={() => speakText(result.explanation)} className="text-gray-500 hover:text-[#0056b3] p-2 min-w-[40px] min-h-[40px] flex items-center justify-center" aria-label="Speak">
                            <SpeakerIcon />
                        </button>
                      </div>
                   </div>
                   <p 
                     className="text-base md:text-lg text-gray-800 dark:text-gray-200 leading-relaxed font-medium"
                     dangerouslySetInnerHTML={{ __html: result.explanation.replace(/(\d{2}\/\d{4})|(\d{2}-\d{2}-\d{4})/g, match => `<span style="background-color: #fef08a; padding: 2px 4px; border-radius: 4px; color: #854d0e;">${match}</span>`) }}
                   />
                   
                   {/* Solution for Mismatches */}
                   {result.solution && !result.match && (
                       <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-100 dark:border-blue-800">
                           <p className="text-sm text-blue-800 dark:text-blue-200 font-semibold flex items-center gap-2">
                               <ChatIcon /> {result.solution}
                           </p>
                       </div>
                   )}
                </div>

                {/* Smart Schedule */}
                {result.match && !result.isExpired && result.schedule && result.schedule.length > 0 && (
                    <div className="mt-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl p-5 border border-blue-100 dark:border-blue-800">
                        <h3 className="text-lg font-bold text-[#004494] dark:text-blue-300 mb-3 flex items-center gap-2">
                            <SunIcon /> {t.smartSchedule}
                        </h3>
                        <div className="space-y-3">
                            {result.schedule.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-xl shadow-sm border border-blue-50 dark:border-gray-700">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg shrink-0">
                                            {getTimeIcon(item.time)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white text-base md:text-lg">
                                                {t[item.time as keyof typeof t] || item.time}
                                            </p>
                                            <p className="text-sm text-gray-600">{item.dosage}</p>
                                        </div>
                                    </div>
                                    {item.food && (
                                        <div className="flex flex-col items-end shrink-0 ml-2">
                                            <PlateIcon />
                                            <span className="text-[10px] md:text-xs font-bold text-green-700 mt-1 text-right">
                                                {t[item.food as keyof typeof t] || item.food}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
              </div>
              
              {/* Ask Question with Search Grounding */}
              {hasImages && (
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-[30px] p-6 border-2 border-indigo-100 dark:border-indigo-800">
                    <h3 className="text-xl font-bold text-indigo-900 dark:text-indigo-300 mb-4">{t.askQuestionTitle}</h3>
                    
                    {qaAnswer && (
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl rounded-tl-none shadow-sm mb-4 border border-indigo-50 dark:border-gray-700">
                            <p className="text-base md:text-lg text-gray-900 dark:text-white">{qaAnswer.text}</p>
                            {/* Display Grounding Sources */}
                            {qaAnswer.sources && qaAnswer.sources.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                                    <p className="text-xs font-bold text-gray-500 flex items-center gap-1">
                                        <SparklesIcon /> {t.sources}
                                    </p>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {qaAnswer.sources.map((source: any, i: number) => (
                                            source.web?.uri ? (
                                                <a 
                                                    key={i} 
                                                    href={source.web.uri} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="text-xs text-blue-600 underline truncate max-w-[200px]"
                                                >
                                                    {source.web.title || source.web.uri}
                                                </a>
                                            ) : null
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex items-center gap-3">
                         <button 
                            onClick={startListeningQa}
                            disabled={isAsking}
                            className={`flex-grow py-4 rounded-2xl font-bold text-lg shadow-md transition-all flex items-center justify-center gap-2 min-h-[56px] ${
                                isListening 
                                ? 'bg-red-600 text-white animate-pulse' 
                                : 'bg-indigo-700 text-white hover:bg-indigo-800'
                            }`}
                         >
                            {isListening ? <WaveformIcon /> : <MicrophoneIcon />}
                            {isListening ? t.listening : isAsking ? t.processingQuestion : t.tapToSpeak}
                         </button>
                    </div>
                  </div>
              )}

              <button 
                onClick={handleReset}
                className="w-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 py-4 rounded-full font-bold text-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center gap-2 min-h-[56px]"
              >
                <RefreshIcon /> {t.newCheck}
              </button>
            </div>
          )}
        </main>
        
        {/* Footer */}
        <footer className={`p-4 text-center text-gray-500 text-xs font-medium border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 mt-auto ${showHistoryView ? 'hidden' : ''}`}>
           <p className="mb-1">{t.disclaimer}</p>
           <p>Powered by <span className="text-[#0056b3] dark:text-blue-400 font-bold">Gemini AI</span></p>
        </footer>
      </div>
    </div>
  );
};

export default App;