/**
 * Chunk Repository
 * Data access layer for document chunks
 */
import { AppDataSource } from '../config/database.js';
import { DocumentChunk } from '../entities/DocumentChunk.js';

const getRepository = () => AppDataSource.getRepository(DocumentChunk);

class ChunkRepository {
  /**
   * Create multiple chunks in bulk
   * @param {Array} chunks - Array of chunk data
   */
  async createMany(chunks) {
    const entities = chunks.map((chunk) => getRepository().create(chunk));
    return await getRepository().save(entities);
  }

  /**
   * Find all chunks for a document
   * @param {string} documentId - Document UUID
   */
  async findByDocumentId(documentId) {
    return await getRepository().find({
      where: { documentId },
      order: { chunkIndex: 'ASC' },
    });
  }

  /**
   * Delete all chunks for a document
   * @param {string} documentId - Document UUID
   */
  async deleteByDocumentId(documentId) {
    const result = await getRepository().delete({ documentId });
    return result.affected || 0;
  }
}

export default new ChunkRepository();
