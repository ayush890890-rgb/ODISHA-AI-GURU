const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;

let genAI = null;
if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

/**
 * Basic wrapper to interact with Gemini API.
 * Uses gemini-2.5-pro or gemini-2.5-flash based on priority.
 */
async function generateContent(prompt, useFlash = false) {
  if (!genAI) {
    throw new Error("Gemini API key is missing. Please set GEMINI_API_KEY in .env");
  }
  
  // Use pro for complex tasks (like quiz generation with explanations), flash for fast tasks.
  const modelName = useFlash ? "gemini-flash-lite-latest" : "gemini-pro-latest";
  const model = genAI.getGenerativeModel({ model: modelName });
  
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

/**
 * Generate JSON output strictly.
 */
async function generateJSON(prompt, useFlash = false) {
  if (!genAI) {
    throw new Error("Gemini API key is missing. Please set GEMINI_API_KEY in .env");
  }

  const modelName = useFlash ? "gemini-flash-lite-latest" : "gemini-pro-latest";
  
  // As of newer Gemini SDKs, we can enforce JSON via generationConfig.
  // Assuming the user is on ^0.24.1, we can use responseMimeType
  const model = genAI.getGenerativeModel({ 
      model: modelName,
      generationConfig: {
          responseMimeType: "application/json",
      }
  });

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error (JSON):", error);
    throw error;
  }
}

module.exports = {
  generateContent,
  generateJSON
};
