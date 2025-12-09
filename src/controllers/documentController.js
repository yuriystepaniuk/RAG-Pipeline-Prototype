/**
 * Document Controller
 */
import { asyncHandler, ApiError } from "../middleware/errorHandler.js";
import documentRepository from "../repositories/documentRepository.js";
import { deleteDocumentFromVectorStore } from "../services/vector/vectorStoreService.js";

export const getDocuments = asyncHandler(async (req, res) => {
  const documents = await documentRepository.findAll();
  res.json({ documents });
});

export const getDocument = asyncHandler(async (req, res) => {
  const document = await documentRepository.findById(req.params.id);

  if (!document) {
    throw ApiError.notFound("Document not found");
  }

  res.json({ document });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  await deleteDocumentFromVectorStore(req.params.id);
  await documentRepository.delete(req.params.id);

  res.json({ message: "Document deleted successfully" });
});
