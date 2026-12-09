
import { generateEmbeddings } from "./embeddingService.js";
import supabase from "../config/supabase.js";

export async function retrieveRelevantChunks(question) {
  // 1. Generate embedding for the user's question
  const [queryEmbedding] = await generateEmbeddings(
    [question],
    "retrieval.query"
  );

  // 2. Search Supabase for similar chunks
  const { data, error } = await supabase.rpc("match_document_chunks", {
    query_embedding: queryEmbedding,
    match_threshold: 0.3,
    match_count: 5,
  });

  if (error) {
    throw new Error(`Supabase retrieval failed: ${error.message}`);
  }

  return data;
}
