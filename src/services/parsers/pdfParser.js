/**
 * PDF Parser
 */
import fs from 'fs/promises';
import pdfParse from 'pdf-parse';

/**
 * Parse PDF document and extract text
 * @param {string} filePath - Path to PDF file
 */
export async function parsePdfDocument(filePath) {
  const buffer = await fs.readFile(filePath);
  const data = await pdfParse(buffer);

  return {
    text: data.text,
    numPages: data.numpages,
    info: data.info,
    metadata: data.metadata,
  };
}
