/**
 * Text Parser
 * Handles TXT and MD files
 */
import fs from 'fs/promises';

/**
 * Parse text document
 * @param {string} filePath - Path to text file
 */
export async function parseTextDocument(filePath) {
  const text = await fs.readFile(filePath, 'utf-8');

  return {
    text,
    numPages: 1,
    info: {},
    metadata: {},
  };
}
