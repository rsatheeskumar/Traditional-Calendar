import { GoogleGenAI } from "@google/genai";
import { PanchangData } from "../utils/panchang";
import { Language } from "../utils/i18n";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getDailyInsight(
  date: Date, 
  panchang: PanchangData, 
  language: Language
): Promise<string> {
  const languageNames: Record<Language, string> = {
    en: 'English',
    hi: 'Hindi',
    ta: 'Tamil',
    mr: 'Marathi'
  };

  const prompt = `
    Today's Date: ${date.toDateString()}
    Panchang Details:
    - Tamil Month: ${panchang.tamilMonth}
    - Tithi: ${panchang.tithi}
    - Nakshatra: ${panchang.nakshatra}
    - Full Moon (Purnima): ${panchang.isPurnima}
    - Dark Moon (Amavasya): ${panchang.isAmavasya}
    
    Current Language: ${languageNames[language]}

    As an AI Astro Intelligence analyst, provide a short (2-3 sentences), empowering, and culturally relevant daily insight or "vibe check" for today based on these markers. 
    If it is a Full Moon or Dark Moon, mention its significance for intentions or letting go.
    The tone should be inspiring like a digital mindfulness coach, blending ancient wisdom with modern mindset.
    
    IMPORTANT: Respond ONLY in ${languageNames[language]}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are Nitya, a wise and modern astrological intelligence agent. You provide short, poetic, and practical daily guidance based on Vedic astrology markers. You never make medical or financial predictions, only spiritual and mindset guidance.",
      }
    });

    return response.text || "May your day be filled with light and purpose.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The stars are silent right now, but your inner light still shines.";
  }
}
