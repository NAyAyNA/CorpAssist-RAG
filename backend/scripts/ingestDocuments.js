import "dotenv/config";

import path from "path";
import { fileURLToPath } from "url";

import { ingestAllDocuments } from "../services/ingestionService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  try {
    const documentsDirectory = path.resolve(
      __dirname,
      "../data"
    );

    console.log("Starting document ingestion...\n");

    const results = await ingestAllDocuments(documentsDirectory);

    const completed = results.filter(
      (item) => item.status === "completed"
    ).length;

    const skipped = results.filter(
      (item) => item.status === "skipped"
    ).length;

    const failed = results.filter(
      (item) => item.status === "failed"
    ).length;

    console.log("\n========== INGESTION SUMMARY ==========");

    console.log(`Total documents: ${results.length}`);
    console.log(`Completed: ${completed}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Failed: ${failed}`);

    console.log("=======================================\n");

    if (failed > 0) {
      process.exitCode = 1;
    }

  } catch (error) {
    console.error("Ingestion process failed:", error);

    process.exitCode = 1;
  }
}

main();