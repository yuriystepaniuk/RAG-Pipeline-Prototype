/**
 * Document Parser Factory
 */
import { parsePdfDocument } from './pdfParser.js';
import { parseTextDocument } from './textParser.js';

const PARSERS = {
  '.pdf': parsePdfDocument,
  '.txt': parseTextDocument,
  '.md': parseTextDocument,
};

/**
 * Parse document based on file type
 * @param {string} filePath - Path to document
 * @param {string} fileType - File extension
 */
export async function parseDocument(filePath, fileType) {
  const ext = fileType.toLowerCase().startsWith('.')
    ? fileType.toLowerCase()
    : `.${fileType.toLowerCase()}`;

  const parser = PARSERS[ext];
  
  if (!parser) {
    throw new Error(`Unsupported file type: ${ext}`);
  }

  return await parser(filePath);
}

/**
 * Check if file type is supported
 */
export function isSupportedFileType(fileType) {
  const ext = fileType.toLowerCase().startsWith('.')
    ? fileType.toLowerCase()
    : `.${fileType.toLowerCase()}`;
  
  return ext in PARSERS;
}

/**
 * Get list of supported file extensions
 */
export function getSupportedExtensions() {
  return Object.keys(PARSERS);
}
