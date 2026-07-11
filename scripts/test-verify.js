require("dotenv").config({ path: ".env.local" });

const fs = require("fs");
const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");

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

const MIME_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error("Usage: node scripts/test-verify.js <path-to-image>");
    process.exit(1);
  }

  const ext = path.extname(filePath).toLowerCase();
  const mimeType = MIME_TYPES[ext];
  if (!mimeType) {
    console.error(`Unsupported file extension: ${ext} (expected .png, .jpg, or .jpeg)`);
    process.exit(1);
  }

  if (!process.env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY is not set");
    process.exit(1);
  }

  const fileBase64 = fs.readFileSync(filePath).toString("base64");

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
  console.log(parsed);
}

main().catch((error) => {
  console.error("ERROR:", error.message);
  process.exit(1);
});
