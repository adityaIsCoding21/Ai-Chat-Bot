const { GoogleGenAI }  = require("@google/genai");

const ai = new GoogleGenAI({});

async function GenerateContent(chatHistory) {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: chatHistory,
  });
 return response.text;
 
}

module.exports = GenerateContent;
