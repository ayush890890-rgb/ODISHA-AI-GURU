const { generateJSON } = require('./geminiService');
const Syllabus = require('../models/Syllabus');
const mongoose = require('mongoose');

async function getChaptersForSubject(board, className, subject) {
  // Try to get from DB first if connected
  if (mongoose.connection.readyState === 1) {
    try {
      const existing = await Syllabus.findOne({ board, className, subject });
      if (existing && existing.chapters.length > 0) {
        return existing.chapters;
      }
    } catch (e) {
      console.warn("Error reading syllabus from DB", e.message);
    }
  }

  const isOdia = subject.toLowerCase() === 'odia';
  const odiaInstructions = isOdia 
    ? "CRITICAL: Since the subject is Odia, the chapter names MUST be written in the Odia script (ଓଡ଼ିଆ). Please include both Odia Byakarana (Grammar) and Sahitya (Literature) chapters appropriate for this board and class."
    : "";

  // Generate via Gemini
  const prompt = `
You are an expert curriculum designer.
List all the official chapters for the following syllabus:
- Board: ${board}
- Class: ${className}
- Subject: ${subject}

${odiaInstructions}

Return ONLY a JSON array of strings containing the chapter names. No markdown formatting, just the raw JSON array.
Example: ["Number System", "Polynomials", "Coordinate Geometry"]
  `;

  try {
    const chapters = await generateJSON(prompt, true); // Use flash for speed
    
    if (!Array.isArray(chapters) || chapters.length === 0) {
      throw new Error("Invalid syllabus generated");
    }

    // Save to DB if connected
    if (mongoose.connection.readyState === 1) {
      try {
        await Syllabus.findOneAndUpdate(
          { board, className, subject },
          { chapters, lastUpdated: new Date() },
          { upsert: true, new: true }
        );
      } catch (e) {
        console.warn("Could not save syllabus to DB", e.message);
      }
    }
    
    return chapters;
  } catch (error) {
    console.error("Error generating syllabus (Gemini API limit):", error.message);
    // Rich fallbacks if Gemini is rate limited
    const s = subject.toLowerCase();
    if (s.includes('math')) return ["Number System", "Algebra", "Coordinate Geometry", "Geometry", "Trigonometry", "Mensuration", "Statistics & Probability"];
    if (s.includes('sci') || s.includes('phys') || s.includes('chem') || s.includes('bio')) return ["Matter", "Atoms & Molecules", "Motion", "Force & Laws of Motion", "Gravitation", "Work & Energy", "Sound", "Life Processes"];
    if (s.includes('odia')) return ["Bhasa o Byakarana (Language & Grammar)", "Sandhi (Joining of Words)", "Samasa (Compound Words)", "Krudanta o Taddhita", "Odia Sahitya (Literature)", "Prabandha (Essay)"];
    if (s.includes('eng')) return ["Reading Comprehension", "Writing Skills", "Grammar: Tenses", "Grammar: Modals", "Literature: Prose", "Literature: Poetry"];
    
    return ["Introduction to " + subject, "Core Concepts", "Advanced Topics", "Practical Applications", "Revision & Mock"];
  }
}

module.exports = {
  getChaptersForSubject
};
