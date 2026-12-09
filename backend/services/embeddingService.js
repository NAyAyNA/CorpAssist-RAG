const JINA_API_URL = "https://api.jina.ai/v1/embeddings";

const JINA_MODEL = "jina-embeddings-v5-text-small";
const EMBEDDING_DIMENSIONS = 1024;

export async function generateEmbeddings(texts, task = "retrieval.passage") {
  if (!process.env.JINA_API_KEY) {
    throw new Error("Missing JINA_API_KEY");
  }

  if (!texts.length) return [];

  const response = await fetch(JINA_API_URL, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${process.env.JINA_API_KEY}`,
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      model: JINA_MODEL,
      task,
      dimensions: EMBEDDING_DIMENSIONS,
      normalized: true,
      input: texts,
    }),
  });

  if (!response.ok) {
    const error = await response.text();

    throw new Error(`Jina API error: ${error}`);
  }

  const result = await response.json();

  if (!Array.isArray(result.data)) {
    throw new Error("Invalid embedding response from Jina");
  }

  const embeddings = result.data
    .sort((a, b) => a.index - b.index)
    .map((item) => item.embedding);

  if (embeddings.length !== texts.length) {
    throw new Error("Embedding count does not match input count");
  }

  for (const embedding of embeddings) {
    if (
      !Array.isArray(embedding) ||
      embedding.length !== EMBEDDING_DIMENSIONS
    ) {
      throw new Error("Unexpected embedding dimensions");
    }
  }

  return embeddings;
}

export async function generateEmbeddingsInBatches(
  texts,
  batchSize = 32
) {
  const allEmbeddings = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);

    console.log(
      `Generating embeddings: ${Math.min(i + batchSize, texts.length)}/${texts.length}`
    );

    const embeddings = await generateEmbeddings(batch);

    allEmbeddings.push(...embeddings);
  }

  return allEmbeddings;
}