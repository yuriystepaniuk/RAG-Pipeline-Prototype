/**
 * Document Repository
 * Data access layer for documents using TypeORM
 */

import { AppDataSource } from "../config/database.js";
import { Document } from "../entities/Document.js";

const getRepository = () => AppDataSource.getRepository(Document);

export class DocumentRepository {
  /**
   * Create a new document record
   */
  async create({ filename, fileType, fileSize, metadata = {} }) {
    const document = getRepository().create({
      filename,
      fileType,
      fileSize,
      metadata,
      processed: false,
      totalChunks: 0,
    });
    return await getRepository().save(document);
  }

  /**
   * Find document by ID
   */
  async findById(id) {
    return await getRepository().findOne({ where: { id } });
  }

  /**
   * Find all documents
   */
  async findAll() {
    return await getRepository().find({
      order: { uploadDate: "DESC" },
    });
  }

  /**
   * Update document processed status and chunk count
   */
  async updateProcessed(id, totalChunks) {
    await getRepository().update(id, {
      processed: true,
      totalChunks,
    });
    return await this.findById(id);
  }

  /**
   * Delete document by ID
   */
  async delete(id) {
    const result = await getRepository().delete(id);
    return result.affected > 0;
  }

  /**
   * Get document statistics
   */
  async getStats() {
    const [totalDocuments, processedDocuments, totalSize] = await Promise.all([
      getRepository().count(),
      getRepository().count({ where: { processed: true } }),
      getRepository()
        .createQueryBuilder("document")
        .select("SUM(document.file_size)", "total")
        .getRawOne()
        .then((result) => parseInt(result.total) || 0),
    ]);

    return {
      totalDocuments,
      processedDocuments,
      totalSize,
    };
  }
}

export default new DocumentRepository();
