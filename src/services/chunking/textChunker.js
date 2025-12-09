/**
 * Text Chunking Service
 * Splits text into semantic chunks using LangChain
 */
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

const CHUNK_SIZE = parseInt(process.env.CHUNK_SIZE || '1000');
const CHUNK_OVERLAP = parseInt(process.env.CHUNK_OVERLAP || '200');

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: CHUNK_SIZE,
  chunkOverlap: CHUNK_OVERLAP,
  separators: ['\n\n', '\n', '. ', ' ', ''],
});

/**
 * Split text into semantic chunks
 * @param {string} text - Text to split
 * @param {object} metadata - Metadata to attach to each chunk
 */
export async function splitTextIntoChunks(text, metadata = {}) {
  const chunks = await splitter.createDocuments([text], [metadata]);
  
  return chunks.map((chunk, index) => ({
    index,
    text: chunk.pageContent,
    metadata: {
      ...chunk.metadata,
      chunkIndex: index,
      chunkSize: chunk.pageContent.length,
    },
  }));
}
