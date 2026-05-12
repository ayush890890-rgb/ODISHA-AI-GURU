const { generateJSON, generateContent } = require('./geminiService');
const QuestionBank = require('../models/QuestionBank');
const mongoose = require('mongoose');

/**
 * Generate a set of quiz questions using Gemini API
 */
async function generateQuestionsFromAI({ board, className, subject, chapter, difficulty, totalQuestions = 5, previousTexts = [] }) {
  const isOdia = subject.toLowerCase() === 'odia';
  const odiaInstructions = isOdia 
    ? "CRITICAL: Since the subject is Odia, the 'questionText', 'options', 'correctAnswer', and 'explanation' MUST be written entirely in the Odia script (ଓଡ଼ିଆ)."
    : "";

  const uniquenessInstruction = previousTexts && previousTexts.length > 0 
    ? `\nCRITICAL UNIQUENESS RULE: DO NOT generate any questions that are similar to these:\n${previousTexts.slice(-20).map(t => `- ${t}`).join('\n')}\n`
    : "";

  const prompt = `
You are an expert AI teacher and curriculum designer for Indian educational boards.
Generate a JSON array of ${totalQuestions} Multiple Choice Questions (MCQs) for:
- Board: ${board}
- Class: ${className}
- Subject: ${subject}
- Chapter/Topic: ${chapter}
- Difficulty Level: ${difficulty} (Ensure the questions match this difficulty. Easy = direct conceptual, Medium = application based, Hard = HOTS/Analytical).

${odiaInstructions}
${uniquenessInstruction}

The output MUST be a strict JSON array of objects with the following schema:
[
  {
    "questionText": "The question string",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "The exact string from options that is correct",
    "explanation": "A short, engaging explanation of why this answer is correct",
    "topic": "The specific sub-topic within the chapter"
  }
]
No markdown wrapping, just the raw JSON array.
  `;

  try {
    const generatedData = await generateJSON(prompt, true); // Use flash for speed
    
    // Validate output
    if (!Array.isArray(generatedData) || generatedData.length === 0) {
      throw new Error("Invalid format received from Gemini API");
    }

    // Save generated questions to DB for future caching (if connected)
    const questionsToSave = generatedData.map((q, i) => ({
      _id: new mongoose.Types.ObjectId(), // mock ID so frontend doesn't crash on askedIds
      board,
      className,
      subject,
      chapter,
      topic: q.topic || chapter,
      difficulty,
      questionText: q.questionText,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      estimatedTime: difficulty === 'hard' ? 60 : difficulty === 'medium' ? 45 : 30
    }));

    if (mongoose.connection.readyState === 1) {
      try {
        // Strip _id to let MongoDB assign them, or just use the generated ones
        const toInsert = questionsToSave.map(q => { const { _id, ...rest } = q; return rest; });
        const inserted = await QuestionBank.insertMany(toInsert);
        return inserted; // Return the ones with real DB _ids
      } catch (e) {
        console.warn("Could not save AI generated questions to DB", e.message);
      }
    }

    return questionsToSave;

  } catch (error) {
    console.error("Error generating quiz questions (Gemini API limit):", error.message);
    
    // GUARANTEED FALLBACK FOR DEMO MODE
    // Randomization logic for offline fallbacks
    const fallbackQuestions = Array.from({ length: totalQuestions }).map((_, i) => {
      const isOdiaFb = subject.toLowerCase() === 'odia';
      const randomId = Math.floor(Math.random() * 10000);
      
      if (isOdiaFb) {
        const odiaTopics = ["ସନ୍ଧି ଓ ସମାସ", "କୃଦନ୍ତ ଓ ତଦ୍ଧିତ", "ରୂଢ଼ି ଓ ଲୋକବାଣୀ", "ପ୍ରତିଶବ୍ଦ", "ଓଡ଼ିଆ ସାହିତ୍ୟର ଇତିହାସ"];
        const topic = odiaTopics[Math.floor(Math.random() * odiaTopics.length)];
        return {
          _id: new mongoose.Types.ObjectId(),
          board, className, subject, chapter, difficulty, topic: chapter,
          questionText: `ନିମ୍ନଲିଖିତ ମଧ୍ୟରୁ କେଉଁଟି "${topic}" ର ଏକ ପ୍ରମୁଖ ଉଦାହରଣ ଅଟେ? (ପ୍ରଶ୍ନ ${randomId})`,
          options: ["ଏକ ସଠିକ୍ ଓ ବୈଧ ଉଦାହରଣ", "ଏକ ସାଧାରଣ ଭୁଲ୍ ଧାରଣା", "ଏକ ପ୍ରାଚୀନ କବିତା", "ଏମାନଙ୍କ ମଧ୍ୟରୁ କୌଣସିଟି ନୁହେଁ"],
          correctAnswer: "ଏକ ସଠିକ୍ ଓ ବୈଧ ଉଦାହରଣ",
          explanation: `ଏହା ହେଉଛି ${topic} ବିଷୟରେ ଏକ ସଠିକ୍ ତଥ୍ୟ। ଏହା ବ୍ୟାକରଣ ନିୟମ ଅନୁସାରେ ପ୍ରମାଣିତ ଅଟେ।`,
          estimatedTime: 30
        };
      }
      
      const mathTemplates = [
        `If the area of a shape related to ${chapter} is 45 sq units, what is its primary parameter? (ID: ${randomId})`,
        `Calculate the critical value for ${chapter} when x = ${Math.floor(Math.random() * 100)}.`,
        `Which of the following is an essential property of ${chapter}? (Variant ${randomId})`
      ];
      const sciTemplates = [
        `What happens when the core principle of ${chapter} is applied to a closed system? (ID: ${randomId})`,
        `Identify the main outcome of the ${chapter} reaction/process.`,
        `Which scientist is primarily associated with the foundational theory of ${chapter}? (Variant ${randomId})`
      ];
      const generalTemplates = [
        `What is the most accurate definition of ${chapter}? (ID: ${randomId})`,
        `Which scenario best illustrates the concept of ${chapter}? (Variant ${randomId})`,
        `Select the correct application for ${chapter} in real-world scenarios.`
      ];

      let templates = generalTemplates;
      if (subject.toLowerCase().includes('math')) templates = mathTemplates;
      if (subject.toLowerCase().includes('sci') || subject.toLowerCase().includes('phys')) templates = sciTemplates;
      
      const qText = templates[Math.floor(Math.random() * templates.length)];
      
      return {
        _id: new mongoose.Types.ObjectId(),
        board, className, subject, chapter, difficulty, topic: chapter,
        questionText: qText,
        options: [
          `The theoretically accurate interpretation (${randomId})`, 
          `A common misconception`, 
          `A tangentially related fact`, 
          `None of the above`
        ],
        correctAnswer: `The theoretically accurate interpretation (${randomId})`,
        explanation: `This is the correct answer because it strictly follows the principles of ${chapter}.`,
        estimatedTime: 30
      };
    });

    return fallbackQuestions;
  }
}

/**
 * Generate a customized hint for a specific question
 */
async function generateHint(questionText, options, studentLevel) {
  const prompt = `
You are an AI tutor helping a ${studentLevel} level student.
The student is stuck on this question:
Question: "${questionText}"
Options: ${JSON.stringify(options)}

Provide a very short, helpful hint that guides them towards the correct answer without directly revealing it. Keep it under 2 sentences.
  `;
  try {
    const hint = await generateContent(prompt, true); // Use flash for speed
    return hint;
  } catch (error) {
    return "Think carefully about the key terms in the question and eliminate obviously wrong options.";
  }
}

module.exports = {
  generateQuestionsFromAI,
  generateHint
};
