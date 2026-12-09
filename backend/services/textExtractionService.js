import { load } from "cheerio";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfParseModule = require("pdf-parse");

const pdfParse = pdfParseModule.default || pdfParseModule;


function cleanText(text) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractText(buffer, extension) {
  let text = "";

  switch (extension) {
    case ".pdf": {
      const pdfData = await pdfParse(buffer);
      text = pdfData.text;
      break;
    }

    case ".html": {
      const html = buffer.toString("utf-8");
      const $ = load(html);

      $("script, style, noscript, svg").remove();

      text = $("body").text() || $.root().text();
      break;
    }

    case ".md":
    case ".txt": {
      text = buffer.toString("utf-8");
      break;
    }

    default:
      throw new Error(`Unsupported file format: ${extension}`);
  }

  const cleanedText = cleanText(text);

  if (!cleanedText) {
    throw new Error("No text could be extracted from document");
  }

  return cleanedText;
}