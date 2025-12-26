
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysis } from "../types";

// Corrected API key initialization to use process.env.API_KEY directly as per guidelines
const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeImageForSteganography = async (base64Image: string): Promise<AIAnalysis> => {
  const ai = getAIClient();
  const prompt = `Analyze this image for steganographic potential. 
  Assess:
  1. Maximum data capacity based on pixel complexity and texture.
  2. Security rating (how easy it would be to detect a hidden message via statistical analysis).
  3. Vulnerabilities (e.g., large flat color areas).
  4. Recommendations for best hiding locations.
  
  Return ONLY a valid JSON object.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          capacity: { type: Type.STRING },
          securityRating: { type: Type.NUMBER },
          vulnerabilities: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          recommendations: { type: Type.STRING }
        },
        required: ["capacity", "securityRating", "vulnerabilities", "recommendations"]
      }
    }
  });

  try {
    // response.text is a property getter, correctly accessed without parenthesis
    return JSON.parse(response.text || '{}') as AIAnalysis;
  } catch (e) {
    throw new Error("Failed to parse AI analysis");
  }
};

export const detectAnomalies = async (base64Image: string): Promise<string> => {
  const ai = getAIClient();
  const prompt = "Act as a digital forensics expert. Inspect this image for visual artifacts or noise patterns that might suggest hidden information (steganography). Provide a detailed professional summary of any anomalies found.";
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: prompt }
      ]
    },
    config: {
      thinkingConfig: { thinkingBudget: 1000 }
    }
  });

  // response.text is a property getter
  return response.text || "No significant anomalies detected.";
};
