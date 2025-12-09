/**
 * Vector Store Service
 * ChromaDB operations for document embeddings
 */
import { ChromaClient } from "chromadb";
import { OpenAIEmbeddings } from "@langchain/openai";

const chromaClient = new ChromaClient({
  path: `http://${process.env.CHROMA_HOST || "localhost"}:${process.env.CHROMA_PORT || "8000"}`,
});

const embeddings = new OpenAIEmbeddings({
  openAIApiKey: process.env.OPENAI_API_KEY,
  modelName: "text-embedding-3-small",
});

let collection = null;

/**
 * Initialize or get ChromaDB collection
 */
export async function initializeCollection() {
  const name = process.env.CHROMA_COLLECTION_NAME || "rag_documents";

  try {
    collection = await chromaClient.getCollection({ name });
  } catch {
    collection = await chromaClient.createCollection({
      name,
      metadata: { description: "RAG document embeddings" },
    });
  }

  return collection;
}

/**
 * Add document chunks to vector store
 */
export async function addDocumentsToVectorStore(chunks, documentId) {
  if (!collection) await initializeCollection();

  const texts = chunks.map((c) => c.text);
  const vectors = await embeddings.embedDocuments(texts);

  await collection.add({
    ids: chunks.map((c) => `${documentId}_chunk_${c.index}`),
    embeddings: vectors,
    documents: texts,
    metadatas: chunks.map((c) => ({
      documentId,
      chunkIndex: c.index,
      filename: c.metadata.filename,
      source: c.metadata.source || "uploaded",
    })),
  });

  return { success: true, count: chunks.length };
}

/**
 * Perform semantic search
 */
export async function semanticSearch(query, topK = 5) {
  if (!collection) await initializeCollection();

  const queryVector = await embeddings.embedQuery(query);
  const results = await collection.query({
    queryEmbeddings: [queryVector],
    nResults: topK,
  });

  if (!results.ids?.[0]) return [];

  return results.ids[0].map((id, i) => ({
    id,
    text: results.documents[0][i],
    metadata: results.metadatas[0][i],
    distance: results.distances[0][i],
    score: 1 - results.distances[0][i],
  }));
}

/**
 * Delete document from vector store
 */
export async function deleteDocumentFromVectorStore(documentId) {
  if (!collection) await initializeCollection();

  const results = await collection.get({ where: { documentId } });

  if (results.ids?.length > 0) {
    await collection.delete({ ids: results.ids });
  }

  return { success: true, deletedCount: results.ids?.length || 0 };
}

/**
 * Get collection statistics
 */
export async function getCollectionStats() {
  if (!collection) await initializeCollection();

  return {
    totalDocuments: await collection.count(),
    collectionName: collection.name,
  };
}

export { embeddings, chromaClient };
