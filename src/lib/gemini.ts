import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);

export interface Place {
    name: string;
    lat: number;
    lng: number;
    description: string;
    category: string;
}

export async function getRecommendations(lat: number, lng: number): Promise<Place[]> {
    if (!API_KEY) {
        console.warn("Gemini API Key is missing. Returning mock data.");
        return [
            { name: "Malioboro", lat: -7.794, lng: 110.365, description: "Jantung kota Jogja yang ikonik.", category: "Shopping" },
            { name: "Kraton Yogyakarta", lat: -7.805, lng: 110.364, description: "Istana budaya yang megah.", category: "History" },
            { name: "Taman Sari", lat: -7.810, lng: 110.359, description: "Pemandian raja-raja zaman dahulu.", category: "History" }
        ];
    }

    try {
        console.log(`Fetching recommendations for lat: ${lat}, lng: ${lng} using gemini-1.5-flash`);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `I am a tourist at coordinates (${lat}, ${lng}) in Yogyakarta, Indonesia. 
      Recommend exactly 5 specific popular tourist places within a 5-10km radius. 
      Provide the response as a valid JSON array of objects: 
      Array<{ name: string, lat: number, lng: number, description: string, category: string }>
      Ensure latitudes are near ${lat} and longitudes are near ${lng}.
      Only return the JSON array, no markdown formatting.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Robust JSON parsing
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        const cleanedJson = jsonMatch ? jsonMatch[0] : text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleanedJson);

        if (!Array.isArray(parsed)) throw new Error("API returned invalid data format");

        return parsed;
    } catch (error: any) {
        console.error("Gemini API Error:", error);
        // Automatic fallback to mock data so the app doesn't break for the user
        return [
            { name: "Malioboro", lat: -7.7940, lng: 110.3650, description: "Pusat perbelanjaan dan ikon wisata Jogja.", category: "Shopping" },
            { name: "Kraton Yogyakarta", lat: -7.8053, lng: 110.3642, description: "Istana Kesultanan Yogyakarta yang bersejarah.", category: "History" },
            { name: "Taman Sari", lat: -7.8101, lng: 110.3592, description: "Situs bekas taman sari kerajaan dengan kolam pemandian unik.", category: "History" },
            { name: "Tugu Jogja", lat: -7.7829, lng: 110.3671, description: "Landmark paling terkenal di Yogyakarta.", category: "Landmark" },
            { name: "Alun-Alun Kidul", lat: -7.8118, lng: 110.3632, description: "Tempat nongkrong malam hari yang ramai dengan lampu hias.", category: "Leisure" }
        ];
    }
}
