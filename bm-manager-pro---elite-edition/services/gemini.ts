
import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export const parseBatchDataWithAI = async (rawText: string) => {
  if (!apiKey) return null;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Parse the following raw account data into a clean JSON array. 
      Identify: UID (User ID), Password, and 2FA Code for each entry.
      The data might be tab-separated, space-separated, or pipe-separated.
      
      Raw Data:
      ${rawText}
      
      Return only the JSON array with properties: uid, pass, twoFA.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              uid: { type: Type.STRING },
              pass: { type: Type.STRING },
              twoFA: { type: Type.STRING }
            },
            required: ["uid", "pass", "twoFA"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI Parsing Error:", error);
    return null;
  }
};
