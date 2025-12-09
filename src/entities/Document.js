/**
 * Document Entity
 * TypeORM schema for document metadata
 */
import { EntitySchema } from 'typeorm';

export const Document = new EntitySchema({
  name: 'Document',
  tableName: 'documents',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    filename: {
      type: 'varchar',
    },
    fileType: {
      type: 'varchar',
      name: 'file_type',
    },
    fileSize: {
      type: 'int',
      name: 'file_size',
    },
    totalChunks: {
      type: 'int',
      name: 'total_chunks',
      default: 0,
    },
    uploadDate: {
      type: 'timestamp',
      name: 'upload_date',
      createDate: true,
    },
    processed: {
      type: 'boolean',
      default: false,
    },
    metadata: {
      type: 'jsonb',
      nullable: true,
    },
  },
  relations: {
    chunks: {
      type: 'one-to-many',
      target: 'DocumentChunk',
      inverseSide: 'document',
      cascade: true,
    },
  },
});
