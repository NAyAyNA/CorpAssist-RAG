import crypto from "crypto";

import { readDocument } from "./documentService.js";
import { extractText } from "./textExtractionService.js";
import { splitTextIntoChunks } from "./chunkingService.js";

import {
  generateEmbeddingsInBatches,
} from "./embeddingService.js";

import {
  findDocumentByHash,
  createDocument,
  updateDocument,
  deleteDocumentChunks,
  insertDocumentChunks,
  deleteOlderVersions,
} from "./vectorService.js";


export async function ingestDocument(file) {
  let documentId = null;

  try {
    console.log(`\nProcessing: ${file.relativePath}`);

    // 1. Read file
    const buffer = await readDocument(file.absolutePath);

    // 2. Generate SHA-256 hash
    const fileHash = crypto
      .createHash("sha256")
      .update(buffer)
      .digest("hex");

    // 3. Check whether document already exists
    const existingDocument = await findDocumentByHash(fileHash);

    if (existingDocument?.status === "completed") {
      console.log(`Skipping: ${file.fileName}`);

      return {
        fileName: file.fileName,
        status: "skipped",
      };
    }

    // 4. Create or reuse document record
    if (existingDocument) {
      documentId = existingDocument.id;

      await updateDocument(documentId, {
        status: "processing",
      });
    } else {
      const document = await createDocument({
        file_name: file.fileName,
        file_type: file.extension,
        file_size: file.fileSize,
        file_hash: fileHash,
        category: file.category,
        storage_path: file.relativePath,
        status: "processing",
      });

      documentId = document.id;
    }

    // 5. Extract text
    const text = await extractText(buffer, file.extension);

    console.log(`Extracted ${text.length} characters`);

    // 6. Generate chunks
    const chunks = splitTextIntoChunks(text);

    console.log(`Generated ${chunks.length} chunks`);

    if (!chunks.length) {
      throw new Error("No chunks generated");
    }

    // 7. Generate embeddings
    const embeddings = await generateEmbeddingsInBatches(chunks);

    console.log(`Generated ${embeddings.length} embeddings`);

    // 8. Remove partial chunks from previous failed attempt
    await deleteDocumentChunks(documentId);

    // 9. Insert chunks and embeddings
    await insertDocumentChunks(
      documentId,
      chunks,
      embeddings,
      {
        source_path: file.relativePath,
        file_type: file.extension,
      }
    );

    // 10. Mark ingestion as completed
    await updateDocument(documentId, {
      status: "completed",
    });

    // 11. Delete older version only after successful ingestion
    await deleteOlderVersions(file.relativePath, documentId);

    console.log(`Successfully ingested: ${file.fileName}`);

    return {
      fileName: file.fileName,
      status: "completed",
      chunks: chunks.length,
    };

  } catch (error) {
    console.error(
      `Ingestion failed: ${file.fileName}`,
      error.message
    );

    if (documentId) {
      try {
        await updateDocument(documentId, {
          status: "failed",
        });
      } catch (updateError) {
        console.error(
          "Could not update document status:",
          updateError.message
        );
      }
    }

    return {
      fileName: file.fileName,
      status: "failed",
      error: error.message,
    };
  }
}


export async function ingestAllDocuments(directory) {
  const { getAllDocuments } = await import("./documentService.js");

  const files = await getAllDocuments(directory);

  console.log(`Found ${files.length} supported documents`);

  const results = [];

  // Process documents sequentially
  for (const file of files) {
    const result = await ingestDocument(file);

    results.push(result);
  }

  return results;
}