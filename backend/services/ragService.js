
import { retrieveRelevantChunks } from "./retrievalService.js";
import { generateAnswer } from "./geminiService.js";

export async function processQuestion(question) {
  if (!question || !question.trim()) {
    throw new Error("Question cannot be empty");
  }

  // Retrieve relevant policy chunks
  const chunks = await retrieveRelevantChunks(question);

  // Generate an answer using Gemini
  const result = await generateAnswer(question, chunks);

  return result;
}
