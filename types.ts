
export interface ScheduleItem {
  time: string; // "Morning", "Afternoon", "Evening", "Night"
  dosage: string; // "1 Tablet", "5ml"
  food: string | null; // "Before Food", "After Food", "With Food"
}

export type MatchType = 'FULL' | 'PARTIAL' | 'NONE';

export interface VerificationResult {
  match: boolean;
  matchType: MatchType; // New field for Exact vs Generic match
  medicineName: string;
  explanation: string;
  solution?: string; // Optional advice if mismatch
  isExpired: boolean;
  schedule?: ScheduleItem[];
  groundingMetadata?: any; // For search grounding sources
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  medicineName: string;
  result: VerificationResult;
}

export interface ImageUploadProps {
  id: string;
  label: string;
  images: string[]; // Changed from imageSrc: string | null
  onAddImage: (file: File) => void; // Changed from onImageChange
  onRemoveImage: (index: number) => void; // Changed from onClear
  texts: {
    uploadAction: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export type Language = 'en' | 'hi';