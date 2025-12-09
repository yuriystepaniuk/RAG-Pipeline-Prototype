/**
 * Document Processing Service
 * Orchestrates document parsing and chunking
 */
import fs from 'fs/promises';
import { parseDocument } from '../parsers/index.js';
import { splitTextIntoChunks } from '../chunking/textChunker.js';

/**
 * Process a document: parse and split into chunks
 * @param {string} filePath - Path to document file
 * @param {string} filename - Original filename
 * @param {string} fileType - File extension
 */
export async function processDocument(filePath, filename, fileType) {
  const parsed = await parseDocument(filePath, fileType);
  
  if (!parsed.text?.trim()) {
    throw new Error('Document is empty or contains no text');
  }
  
  const chunks = await splitTextIntoChunks(parsed.text, {
    filename,
    source: filePath,
    fileType,
    numPages: parsed.numPages,
  });
  
  return {
    chunks,
    totalChunks: chunks.length,
    originalText: parsed.text,
    metadata: {
      filename,
      fileType,
      numPages: parsed.numPages,
      textLength: parsed.text.length,
    },
  };
}

/**
 * Clean up uploaded file
 * @param {string} filePath - Path to file
 */
export async function cleanupFile(filePath) {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    console.error(`Failed to cleanup file: ${filePath}`);
  }
}

/**
 * Ensure upload directory exists
 */
export async function ensureUploadDirectory() {
  const uploadDir = process.cwd() + '/uploads';
  
  try {
    await fs.access(uploadDir);
  } catch {
    await fs.mkdir(uploadDir, { recursive: true });
  }
  
  return uploadDir;
}
