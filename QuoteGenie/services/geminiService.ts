
import { GoogleGenAI, Type } from "@google/genai";
import { Quote } from "../types";

// Helper to generate unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

export const generateQuotes = async (
  topic: string,
  count: number,
  tone: string,
  wordLimit?: number
): Promise<Quote[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing from environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });

  let constraint = "";
  if (wordLimit && wordLimit > 0) {
    constraint = `Each quote text MUST be ${wordLimit} words or less.`;
  }

  // Updated Prompt for Structured Object
  let promptText = `Generate ${count} unique, engaging quotes about "${topic}". 
  The tone should be ${tone}. 
  ${constraint}
  Also generate 3-5 relevant trending hashtags for each quote.
  Return a JSON array of objects with properties: "text" (string) and "hashtags" (array of strings).`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      }
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("No text returned from Gemini");
    }

    const parsed = JSON.parse(rawText) as { text: string, hashtags: string[] }[];
    
    return parsed.map((item) => ({
      id: generateId(),
      text: item.text,
      hashtags: item.hashtags
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateAiBackground = async (topic: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `A high quality, abstract, cinematic background image representing the concept of "${topic}". 
  Minimalist, atmospheric, suitable for overlaying text. 4k resolution, highly detailed, professional photography style. 
  No text in the image. Use a color palette of Denim Blue, Black, and White if possible.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
    });

    let base64Image = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
           base64Image = part.inlineData.data;
           break;
        }
      }
    }

    if (!base64Image) {
      throw new Error("No image data generated");
    }

    return `data:image/png;base64,${base64Image}`;

  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    throw error;
  }
};
