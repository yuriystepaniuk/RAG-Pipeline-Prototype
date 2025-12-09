/**
 * Stats Controller
 */
import { asyncHandler } from "../middleware/errorHandler.js";
import documentRepository from "../repositories/documentRepository.js";
import { getCollectionStats } from "../services/vector/vectorStoreService.js";

export const getStats = asyncHandler(async (req, res) => {
  const [dbStats, vectorStats] = await Promise.all([
    documentRepository.getStats(),
    getCollectionStats(),
  ]);

  res.json({ ...dbStats, vectorStore: vectorStats });
});

export const healthCheck = (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
};
