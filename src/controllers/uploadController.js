/**
 * Upload Controller
 */
import path from "path";
import { asyncHandler, ApiError } from "../middleware/errorHandler.js";
import documentRepository from "../repositories/documentRepository.js";
import chunkRepository from "../repositories/chunkRepository.js";
import { processDocument, cleanupFile } from "../services/document/documentService.js";
import { addDocumentsToVectorStore } from "../services/vector/vectorStoreService.js";

export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest("No file provided");
  }

  const { filename, path: filePath, size, mimetype } = req.file;
  const fileType = path.extname(filename);

  // Create document record
  const document = await documentRepository.create({
    filename,
    fileType,
    fileSize: size,
    metadata: { mimetype },
  });

  // Process document (parse + chunk)
  const { chunks, totalChunks, metadata } = await processDocument(filePath, filename, fileType);

  // Save chunks to database
  await chunkRepository.createMany(
    chunks.map((chunk) => ({
      documentId: document.id,
      chunkIndex: chunk.index,
      chunkText: chunk.text,
      chunkMetadata: chunk.metadata,
    }))
  );

  // Add to vector store
  await addDocumentsToVectorStore(chunks, document.id);

  // Update document status
  await documentRepository.updateProcessed(document.id, totalChunks);

  // Cleanup uploaded file
  await cleanupFile(filePath);

  res.status(201).json({
    message: "Document uploaded successfully",
    document: { id: document.id, filename: document.filename, totalChunks, metadata },
  });
});
