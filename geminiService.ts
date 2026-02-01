
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIAssistance = async (questionTitle: string, questionContent: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a helpful study assistant. A student asked the following question: "${questionTitle}". 
      Detailed context: "${questionContent}".
      Provide a clear, educational, and concise answer suitable for a student. Include key concepts and a "Pro Tip".`,
      config: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm sorry, I couldn't generate an AI response right now. Please try again later.";
  }
};

export const summarizeDiscussion = async (answers: string[]) => {
  if (answers.length === 0) return "No answers to summarize.";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Summarize the following student discussion and highlight the correct conclusion:\n${answers.join('\n\n')}`,
    });
    return response.text;
  } catch (error) {
    return "Could not summarize discussion.";
  }
};
