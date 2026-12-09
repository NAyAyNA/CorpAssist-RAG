import fs from "fs/promises";
import path from "path";

const SUPPORTED_FORMATS = [".pdf", ".html", ".md", ".txt"];

export async function getAllDocuments(directory) {
  const documents = [];

  async function scanFolder(currentDirectory) {
    const entries = await fs.readdir(currentDirectory, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      const fullPath = path.join(currentDirectory, entry.name);

      if (entry.isDirectory()) {
        await scanFolder(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;

      const extension = path.extname(entry.name).toLowerCase();

      if (!SUPPORTED_FORMATS.includes(extension)) continue;

      const stats = await fs.stat(fullPath);

      const relativePath = path.relative(directory, fullPath);

      
      const category = relativePath.split(path.sep)[0];

      documents.push({
        absolutePath: fullPath,
        relativePath,
        fileName: entry.name,
        extension,
        fileSize: stats.size,
        category,
      });
    }
  }

  await scanFolder(directory);

  return documents;
}

export async function readDocument(filePath) {
  return fs.readFile(filePath);
}