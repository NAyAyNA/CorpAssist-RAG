import supabase from "../config/supabase.js";

export async function findDocumentByHash(fileHash) {
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("file_hash", fileHash)
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function createDocument(document) {
  const { data, error } = await supabase
    .from("documents")
    .insert(document)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function updateDocument(documentId, updates) {
  const { error } = await supabase
    .from("documents")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", documentId);

  if (error) throw error;
}

export async function deleteDocumentChunks(documentId) {
  const { error } = await supabase
    .from("document_chunks")
    .delete()
    .eq("document_id", documentId);

  if (error) throw error;
}

export async function insertDocumentChunks(
  documentId,
  chunks,
  embeddings,
  metadata
) {
  if (chunks.length !== embeddings.length) {
    throw new Error("Chunks and embeddings count mismatch");
  }

  const batchSize = 100;

  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize).map((content, index) => ({
      document_id: documentId,
      chunk_index: i + index,
      content,
      embedding: embeddings[i + index],
      metadata,
    }));

    const { error } = await supabase
      .from("document_chunks")
      .insert(batch);

    if (error) throw error;
  }
}

export async function deleteOlderVersions(
  storagePath,
  currentDocumentId
) {
  const { data, error } = await supabase
    .from("documents")
    .select("id")
    .eq("storage_path", storagePath)
    .neq("id", currentDocumentId);

  if (error) throw error;

  if (!data?.length) return;

  const oldIds = data.map((doc) => doc.id);

  const { error: deleteError } = await supabase
    .from("documents")
    .delete()
    .in("id", oldIds);

  if (deleteError) throw deleteError;
}