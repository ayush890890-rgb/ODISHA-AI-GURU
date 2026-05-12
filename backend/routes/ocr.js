const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `ocr_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|pdf/;
  if (allowed.test(path.extname(file.originalname).toLowerCase())) cb(null, true);
  else cb(new Error('Only images and PDFs are allowed'));
}});

const OCR_PROMPT = `You are an expert academic AI.
A student has uploaded a picture or PDF of a question or academic content.
1. First, accurately extract the exact text of the question from the file.
2. Next, provide a clear, step-by-step solution and explanation.
3. If it is an equation, solve it step-by-step.
4. If it is a concept, explain it clearly with bullet points.
5. If the image is NOT related to academics (e.g., random photos, celebrities), reply ONLY with: "This image is outside the scope of this educational AI system. Please upload academic content only."

━━━━━━━━━━━━━━━━━━
MATHEMATICAL FORMATTING
━━━━━━━━━━━━━━━━━━
NEVER use LaTeX syntax like $, $$, \\frac, \\sqrt, \\pm, \\Delta, ^ or _.
The frontend does not support LaTeX rendering.

ALWAYS use plain text Unicode math symbols:
- Use √ for square roots (e.g., √(b² - 4ac))
- Use ², ³ for exponents (e.g., x², b²)
- Use ± for plus-minus (e.g., -b ±)
- Use / for fractions (e.g., (-b ± √(b² - 4ac)) / (2a))
- Use Δ for Delta
- Use × for multiplication, ÷ for division
- Format equations cleanly using standard text and line breaks so students can easily read them.

Return your response in the following strict format:

---EXTRACTED_TEXT---
[Put ONLY the exact extracted text here]
---EXPLANATION---
[Put your detailed step-by-step solution here]
`;

// @route POST /api/ocr/scan
router.post('/scan', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      fs.unlink(req.file.path, () => {});
      return res.json({
        success: true,
        extractedText: "Offline Mode",
        explanation: "Please add a valid GEMINI_API_KEY to the backend .env file to enable powerful AI OCR scanning.",
        wordCount: 0,
        confidence: 0
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-flash-lite-latest", systemInstruction: OCR_PROMPT });

    const mimeType = req.file.mimetype;
    const fileData = fs.readFileSync(req.file.path);
    const base64Data = fileData.toString('base64');

    const parts = [
      { text: "Extract and solve the question in this document." },
      { inlineData: { mimeType, data: base64Data } }
    ];

    const result = await model.generateContent({ contents: [{ role: 'user', parts }] });
    const responseText = result.response.text();
    
    fs.unlink(req.file.path, () => {});

    if (responseText.includes("outside the scope")) {
      return res.json({
        success: true,
        extractedText: "Non-Academic Image",
        explanation: "This image is outside the scope of this educational AI system. Please upload academic content only.",
        wordCount: 0,
        confidence: 100
      });
    }

    let extractedText = "Extracted Text";
    let explanation = responseText;

    const extractMatch = responseText.split('---EXTRACTED_TEXT---');
    if (extractMatch.length > 1) {
      const explMatch = extractMatch[1].split('---EXPLANATION---');
      extractedText = explMatch[0].trim();
      if (explMatch.length > 1) {
        explanation = explMatch[1].trim();
      } else {
        explanation = "No explanation provided.";
      }
    }

    res.json({
      success: true,
      extractedText,
      explanation,
      wordCount: extractedText.split(' ').length,
      confidence: 99,
    });
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    console.error("OCR Gemini Error:", error);
    res.status(500).json({ success: false, message: 'OCR processing failed: ' + error.message });
  }
});

module.exports = router;
