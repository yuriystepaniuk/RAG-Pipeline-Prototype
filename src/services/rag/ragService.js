/**
 * RAG Pipeline Service
 * Orchestrates retrieval-augmented generation
 */
import { semanticSearch } from '../vector/vectorStoreService.js';
import { generateResponse } from '../llm/llmService.js';
import queryLogRepository from '../../repositories/queryLogRepository.js';

/**
 * Format context from retrieved documents
 */
function formatContext(docs) {
  return docs
    .map((doc, i) => `[Source ${i + 1}: ${doc.metadata?.filename || 'Unknown'}]\n${doc.text}\n---`)
    .join('\n\n');
}

/**
 * Extract unique sources from retrieved documents
 */
function extractSources(docs) {
  const sources = new Map();
  
  docs.forEach((doc) => {
    const { filename, chunkIndex } = doc.metadata || {};
    if (!filename) return;
    
    if (!sources.has(filename)) {
      sources.set(filename, { filename, chunks: [], relevanceScore: doc.score });
    }
    if (chunkIndex !== undefined) {
      sources.get(filename).chunks.push(chunkIndex);
    }
  });
  
  return Array.from(sources.values());
}

/**
 * Execute RAG pipeline
 * @param {string} question - User question
 * @param {number} topK - Number of documents to retrieve
 */
export async function ragQuery(question, topK = 5) {
  const startTime = Date.now();
  
  try {
    // Step 1: Retrieve relevant documents
    const docs = await semanticSearch(question, topK);
    
    if (!docs.length) {
      const response = {
        answer: "I couldn't find any relevant documents. Please upload documents or rephrase your question.",
        sources: [],
        retrievedChunks: 0,
        executionTime: Date.now() - startTime,
      };
      
      await queryLogRepository.create({
        queryText: question,
        responseText: response.answer,
        sources: [],
        executionTimeMs: response.executionTime,
      });
      
      return response;
    }
    
    // Step 2: Generate response
    const context = formatContext(docs);
    const answer = await generateResponse(question, context);
    const sources = extractSources(docs);
    const executionTime = Date.now() - startTime;
    
    // Log query
    await queryLogRepository.create({
      queryText: question,
      responseText: answer,
      sources,
      executionTimeMs: executionTime,
    });
    
    return {
      answer,
      sources,
      retrievedChunks: docs.length,
      executionTime,
    };
  } catch (error) {
    const executionTime = Date.now() - startTime;
    
    await queryLogRepository.create({
      queryText: question,
      responseText: `Error: ${error.message}`,
      sources: [],
      executionTimeMs: executionTime,
    });
    
    return {
      answer: `An error occurred: ${error.message}`,
      sources: [],
      retrievedChunks: 0,
      executionTime,
      error: error.message,
    };
  }
}

/**
 * Simple search without LLM generation
 * @param {string} query - Search query
 * @param {number} topK - Number of results
 */
export async function simpleSearch(query, topK = 5) {
  const docs = await semanticSearch(query, topK);
  
  return {
    query,
    results: docs.map((doc) => ({
      text: doc.text,
      score: doc.score,
      metadata: doc.metadata,
    })),
    totalResults: docs.length,
  };
}
