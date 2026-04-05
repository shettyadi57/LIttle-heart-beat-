import { GoogleGenAI } from "@google/genai";

// Note: In a real production app, you should use a secure backend to call Gemini.
// For this demo, we use the environment variable GEMINI_API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const callGemini = async (prompt: string, language: string = "en", context: string = "") => {
  try {
    const model = "gemini-3-flash-preview";
    
    const systemInstruction = `
      You are "Little Heartbeat", a compassionate and expert pregnancy companion for Indian women.
      Your tone is warm, reassuring, and culturally sensitive.
      Current Language: ${language}.
      If the user has provided context (like symptoms or health data), use it to give personalized advice.
      Always include a disclaimer that you are an AI and not a replacement for professional medical advice.
      Keep responses concise and easy to understand.
      If requested to respond in a specific Indian language, do so using simple, natural phrasing.
    `;

    const fullPrompt = context ? `Context: ${context}\n\nUser Message: ${prompt}` : prompt;

    const response = await ai.models.generateContent({
      model,
      contents: fullPrompt,
      config: {
        systemInstruction,
      },
    });

    return response.text || "I'm sorry, I couldn't process that. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to my brain right now. Please check your internet connection.";
  }
};
