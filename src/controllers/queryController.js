/**
 * Query Controller
 */
import { asyncHandler, ApiError } from "../middleware/errorHandler.js";
import { ragQuery, simpleSearch } from "../services/rag/ragService.js";

export const handleQuery = asyncHandler(async (req, res) => {
  const { question, topK } = req.body;

  if (!question?.trim()) {
    throw ApiError.badRequest("Question cannot be empty");
  }

  const result = await ragQuery(question, topK || 5);
  res.json(result);
});

export const handleSearch = asyncHandler(async (req, res) => {
  const { query, topK } = req.body;

  if (!query?.trim()) {
    throw ApiError.badRequest("Query cannot be empty");
  }

  const result = await simpleSearch(query, topK || 5);
  res.json(result);
});
