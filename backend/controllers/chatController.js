import { processQuestion } from "../services/ragService.js";

export async function handleChat(req, res) {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        error: "Please provide a valid question.",
      });
    }

    const result = await processQuestion(question);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Chat error:", error);

    return res.status(500).json({
      error: "Something went wrong while processing your question.",
    });
  }
}
