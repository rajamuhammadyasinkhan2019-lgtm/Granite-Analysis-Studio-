
import { GoogleGenAI } from "@google/genai";
import { GraniteSample } from "../types";

export const getPetrogeneticInsights = async (sample: GraniteSample): Promise<string> => {
  // Always use a named parameter for the API key and refer to process.env.API_KEY directly
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze this granite sample data and provide petrogenetic insights:
    Name: ${sample.name}
    Formation: ${sample.formation}
    Age: ${sample.age} Ma
    Geochemistry (Major Oxides): ${JSON.stringify(sample.geochemistry)}
    Mineralogy: ${JSON.stringify(sample.mineralogy)}
    Texture: ${sample.texture}

    Please cover:
    1. Geochemical classification (TAS, Al-saturation).
    2. Likely tectonic setting (e.g., I-type, S-type, A-type).
    3. Magma source and evolution history.
    4. Economic potential.
    
    Format the response in clean Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      // Using gemini-3-pro-preview for complex reasoning and geological analysis
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    // response.text is a property, not a method call
    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to AI analysis engine.";
  }
};
