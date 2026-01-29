import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || "");

export async function generateProductDescription(base64Image: string) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `Analise esta imagem de uma peça de roupa e gere:
1. Um título atraente e curto.
2. Uma descrição detalhada (materiais, estilo, estado de conservação sugerido).
3. Uma lista de 5 tags relevantes.
4. Sugestão de cor predominante.

Responda em JSON no formato:
{
  "title": "...",
  "description": "...",
  "tags": ["...", "..."],
  "suggested_price": 0,
  "color": "..."
}`;

  try {
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image.split(",")[1], // Remove the data:image/... prefix
          mimeType: "image/jpeg",
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();
    
    // Clean potential markdown code blocks
    const jsonString = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Erro ao gerar descrição via Gemini:", error);
    throw error;
  }
}
