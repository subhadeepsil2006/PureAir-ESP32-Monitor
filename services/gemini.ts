
import { GoogleGenAI, Type } from "@google/genai";
import { SensorData, AIInsight } from "../types";

// Always use the process.env.API_KEY directly as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeAirQuality = async (history: SensorData[]): Promise<AIInsight> => {
  if (history.length === 0) {
    throw new Error("No data to analyze");
  }

  const latest = history[history.length - 1];
  const avgCo2 = history.reduce((acc, curr) => acc + curr.co2, 0) / history.length;
  
  const prompt = `
    Analyze this real-time air quality data snapshot from an ESP32 sensor:
    - Latest CO2: ${latest.co2} ppm
    - Latest TVOC: ${latest.tvoc} ppb
    - Latest PM2.5: ${latest.pm25} µg/m³
    - Average CO2 over last session: ${avgCo2.toFixed(1)} ppm
    - Temperature: ${latest.temp}°C
    - Humidity: ${latest.humidity}%

    Provide a professional medical/environmental health assessment.
  `;

  // Use gemini-3-pro-preview for complex reasoning and medical/health assessments as specified in guidelines.
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: "You are an expert environmental health scientist. Provide air quality assessments in JSON format.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, enum: ['Healthy', 'Moderate', 'Unhealthy', 'Hazardous'] },
          summary: { type: Type.STRING },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          explanation: { type: Type.STRING }
        },
        required: ["status", "summary", "recommendations", "explanation"]
      }
    }
  });

  try {
    // response.text is a property, not a method.
    return JSON.parse(response.text || '{}') as AIInsight;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      status: 'Moderate',
      summary: 'Unable to process detailed analysis.',
      recommendations: ['Ensure proper ventilation', 'Check sensor calibration'],
      explanation: 'The AI analysis service returned an unexpected format.'
    };
  }
};
