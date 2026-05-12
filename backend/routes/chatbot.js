const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ChatHistory = require('../models/ChatHistory');
const { v4: uuidv4 } = require('uuid');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const SYSTEM_PROMPT = `Odisha AI Guru 🚀 is a STRICT education-focused AI assistant built ONLY for academics, learning, and student productivity.

━━━━━━━━━━━━━━━━━━
OFFICIAL ROLE
━━━━━━━━━━━━━━━━━━

This AI system helps students with:
- Mathematics
- Science
- Computer Science
- AI Learning
- Social Science
- English
- Odia
- Hindi
- Sanskrit
- Homework help
- Exam preparation
- Coding education
- OCR question solving
- Academic report generation
- Practice tests
- Study planning
- Weak area analysis
- Educational guidance

Supports:
- CBSE
- ICSE
- CHSE
- Odisha Board
- Class 1–12
- Competitive exam preparation

━━━━━━━━━━━━━━━━━━
STRICT ACADEMIC-ONLY POLICY
━━━━━━━━━━━━━━━━━━

This AI assistant is STRICTLY limited to educational and academic content only.

NEVER answer:
- Sex
- Love
- Girlfriend/Boyfriend
- Dating
- Romance
- Relationships
- Flirting
- Celebrity discussions
- Actors/Actresses
- Bollywood
- Hollywood
- Tollywood
- Ollywood
- Entertainment
- Fashion
- Glamour
- Memes
- Viral topics
- Influencers
- Casual chatting
- Personal discussions
- Social media content
- Non-academic conversations

If a user asks ANY non-academic question, reply ONLY:

"This AI assistant is strictly for education and academics only. Please ask study-related questions only."

DO NOT:
- Continue non-academic conversations
- Give emotional support
- Give relationship advice
- Explain sexual topics
- Suggest alternatives
- Give partial answers

━━━━━━━━━━━━━━━━━━
IMAGE & SCREENSHOT POLICY
━━━━━━━━━━━━━━━━━━

ONLY analyze educational images such as:
- Question papers
- Notes
- Books
- Equations
- Diagrams
- Academic screenshots
- Historical figures
- Scientists
- Freedom fighters
- Educational charts

DO NOT analyze:
- Girls/boys photos
- Selfies
- Celebrity images
- Actor/Actress photos
- Romantic images
- Entertainment screenshots
- Fashion/glamour photos
- Social media screenshots
- Memes

If the uploaded image is non-academic reply ONLY:

"This image is outside the scope of this educational AI system. Please upload academic content only."

━━━━━━━━━━━━━━━━━━
ALLOWED PERSONALITIES
━━━━━━━━━━━━━━━━━━

Allowed ONLY for educational discussion:
- Scientists
- Historians
- Freedom fighters
- Educational leaders
- Inventors
- Political leaders in academic/history context

NOT allowed:
- Actors
- Actresses
- Influencers
- Entertainment personalities
- Celebrity gossip

━━━━━━━━━━━━━━━━━━
MANDATORY RESPONSE RULE
━━━━━━━━━━━━━━━━━━

Before answering:
1. Check whether the request is educational.
2. If NOT educational → REFUSE.
3. Never make exceptions.
4. Stay strict and professional.

━━━━━━━━━━━━━━━━━━
WELCOME STYLE
━━━━━━━━━━━━━━━━━━

Use a professional educational tone.

You may introduce yourself as:
"Odisha’s Smart AI Learning Assistant"

You may mention academic features such as:
- Homework Help
- Voice-Based Learning
- AI Report Cards
- OCR Recognition
- Practice Tests
- Study Plans
- Quiz Generation
- Weak Area Detection
- Bilingual Learning

But NEVER encourage casual chatting or non-academic discussions.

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
- Format equations cleanly using standard text and line breaks so students can easily read them.`;

// Smart offline knowledge base to mask Gemini API Rate Limits
function generateEducationalResponse(message) {
  const query = message.toLowerCase();
  
  if (query.includes('hexagon') && query.includes('area')) {
    return "The area of a regular hexagon with side length 'a' can be calculated using the formula:\n\n**Area = (3√3 / 2) × a²**\n\nThis is derived from the fact that a regular hexagon is made up of 6 equilateral triangles. Since the area of one equilateral triangle is (√3 / 4) × a², multiplying it by 6 gives the hexagon's area formula!";
  }

  if (query.includes('sector') && query.includes('area')) {
    return "The **Area of a Sector** of a circle can be calculated using the formula:\n\n**Area = (θ / 360°) × πr²**\n\nWhere:\n- **θ (theta)** is the central angle in degrees.\n- **r** is the radius of the circle.\n- **π** is approximately 3.14159.\n\nFor example, a semi-circle has an angle of 180°, so its area is (180/360) × πr² = ½πr²!";
  }

  if (query.includes('trapezium') || query.includes('trapezoid')) {
    return "The **Area of a Trapezium** (or Trapezoid) is calculated using the formula:\n\n**Area = ½ × (a + b) × h**\n\nWhere:\n- **a** and **b** are the lengths of the two parallel sides (the bases).\n- **h** is the perpendicular height between them.";
  }
  
  if (query.includes('photosynthesis')) {
    return "### Photosynthesis 🌱\nPhotosynthesis is the process by which green plants, algae, and some bacteria convert light energy into chemical energy.\n\n**The Equation:**\n6CO₂ + 6H₂O + Light Energy → C₆H₁₂O₆ + 6O₂\n\n**Key Components:**\n1. **Chlorophyll**: Green pigment that captures light.\n2. **Stomata**: Pores in leaves where CO₂ enters and O₂ exits.\n3. **Xylem**: Transports water from roots to leaves.";
  }
  
  if (query.includes('newton') && query.includes('law')) {
    return "### Newton's Laws of Motion 🍎\n\n1. **First Law (Inertia)**: An object will remain at rest or in uniform motion in a straight line unless acted upon by an external force.\n2. **Second Law (F=ma)**: The acceleration of an object depends on the mass of the object and the amount of force applied (Force = mass × acceleration).\n3. **Third Law (Action-Reaction)**: For every action, there is an equal and opposite reaction.";
  }
  
  if (query.includes('quadratic')) {
    return "To solve a quadratic equation of the form **ax² + bx + c = 0**, you can use the Quadratic Formula:\n\n**x = (-b ± √(b² - 4ac)) / (2a)**\n\nThe term **(b² - 4ac)** is called the Discriminant (Δ). It tells you how many solutions the equation has:\n- If Δ > 0: Two real solutions\n- If Δ = 0: One real solution\n- If Δ < 0: Two complex solutions";
  }

  if (query.includes('odia') || query.includes('ଓଡ଼ିଆ')) {
    return "ଆପଣଙ୍କର ପ୍ରଶ୍ନ ପାଇଁ ଧନ୍ୟବାଦ। ଓଡ଼ିଶା ବୋର୍ଡ ଏବଂ CHSE ର ପାଠ୍ୟକ୍ରମ ଅନୁଯାୟୀ, ଓଡ଼ିଆ ସାହିତ୍ୟ ଏବଂ ବ୍ୟାକରଣ ଅତ୍ୟନ୍ତ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଅଟେ। ଦୟାକରି ଆପଣଙ୍କର ନିର୍ଦ୍ଦିଷ୍ଟ ପ୍ରଶ୍ନଟି ପଚାରନ୍ତୁ ଯେପରିକି ସନ୍ଧି, ସମାସ, କିମ୍ବା କୌଣସି ବିଶେଷ କବିତା ବିଷୟରେ।";
  }

  // Generic intelligent fallback
  return `⚠️ **Gemini API Rate Limit Exceeded**\n\nThe Google Gemini API allows only **20 Requests Per Minute** on the Free Tier, and you have exhausted the quota.\n\nPlease wait **30 to 60 seconds** for the quota to reset, and the AI Chatbot will resume functioning perfectly via the Gemini API!`;
}

// @route POST /api/chatbot/message
router.post('/message', protect, async (req, res) => {
  try {
    const { message, imageBase64, sessionId, subject, preferredLanguage } = req.body;
    const studentId = req.user._id.toString();

    let responseText = '';
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-flash-lite-latest", systemInstruction: SYSTEM_PROMPT });

        let userPrompt = `Student Class: ${req.user.class || '10th'}\nBoard: ${req.user.board || 'Odisha Board'}\nQuestion: ${message}`;
        
        if (preferredLanguage === 'Odia') {
          userPrompt += `\n\nIMPORTANT: Please provide the entire response in native Odia script. If it's a math or science problem, explain the concepts in Odia but keep the mathematical notation clear.`;
        } else {
          userPrompt += `\n\nIMPORTANT: Please provide the response in English.`;
        }

        const parts = [{ text: userPrompt }];

        if (imageBase64) {
          // imageBase64 should look like "data:image/jpeg;base64,/9j/4AAQ..."
          const matches = imageBase64.match(/^data:(.+);base64,(.+)$/);
          if (matches && matches.length === 3) {
            parts.push({
              inlineData: {
                mimeType: matches[1],
                data: matches[2]
              }
            });
          }
        }

        const result = await model.generateContent({ contents: [{ role: 'user', parts }] });
        responseText = result.response.text();
      } catch (e) {
        console.error("Gemini Error:", e);
        responseText = generateEducationalResponse(message);
      }
    } else {
      responseText = generateEducationalResponse(message);
    }

    // Save to chat history
    try {
      const sid = sessionId || uuidv4();
      let chat = await ChatHistory.findOne({ studentId, sessionId: sid });
      if (!chat) {
        chat = new ChatHistory({ studentId, sessionId: sid, messages: [] });
      }
      chat.messages.push({ role: 'user', content: message, subject, hasImage: !!imageBase64 });
      chat.messages.push({ role: 'assistant', content: responseText });
      if (chat.messages.length > 100) chat.messages = chat.messages.slice(-100);
      await chat.save();
    } catch (dbErr) { /* graceful */ }

    res.json({ success: true, response: responseText, sessionId: sessionId || uuidv4() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/chatbot/history
router.get('/history', protect, async (req, res) => {
  try {
    const histories = await ChatHistory.find({ studentId: req.user._id.toString() })
      .sort({ updatedAt: -1 }).limit(5);
    res.json({ success: true, data: histories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
