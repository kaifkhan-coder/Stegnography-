
export interface SteganoResult {
  imageUrl: string;
  message: string;
  success: boolean;
  error?: string;
}

export interface AIAnalysis {
  capacity: string;
  securityRating: number; // 1-10
  vulnerabilities: string[];
  recommendations: string;
}

export enum AppMode {
  ENCODE = 'ENCODE',
  DECODE = 'DECODE',
  ANALYZE = 'ANALYZE'
}
