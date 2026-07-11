import { GoogleGenerativeAI } from "@google/generative-ai";

const EXTRACTION_PROMPT = `Extract achievement details from this certificate/proof. Return ONLY this JSON shape:
{
  "person_name": string,
  "achievement_type": "publication"|"certification"|"internship"|"workshop"|"hackathon"|"patent"|"sports"|"cultural"|"other",
  "event_or_title": string,
  "issuing_organization": string,
  "date": string (YYYY-MM-DD, best guess if unclear),
  "confidence": number (0-1, how legible/genuine this looks),
  "flags": string[] (concerns like "date not visible", "low image quality", "no seal/signature")
}`;

export async function POST(request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set");
    }

    const { fileBase64, mimeType } = await request.json();

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { data: fileBase64, mimeType } },
            { text: EXTRACTION_PROMPT },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(result.response.text());

    return Response.json(parsed);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
