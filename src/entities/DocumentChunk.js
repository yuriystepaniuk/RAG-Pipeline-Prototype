/**
 * DocumentChunk Entity
 * TypeORM schema for document chunks
 */
import { EntitySchema } from 'typeorm';

export const DocumentChunk = new EntitySchema({
  name: 'DocumentChunk',
  tableName: 'document_chunks',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    documentId: {
      type: 'uuid',
      name: 'document_id',
    },
    chunkIndex: {
      type: 'int',
      name: 'chunk_index',
    },
    chunkText: {
      type: 'text',
      name: 'chunk_text',
    },
    chunkMetadata: {
      type: 'jsonb',
      name: 'chunk_metadata',
      nullable: true,
    },
    createdAt: {
      type: 'timestamp',
      name: 'created_at',
      createDate: true,
    },
  },
  relations: {
    document: {
      type: 'many-to-one',
      target: 'Document',
      joinColumn: { name: 'document_id' },
      onDelete: 'CASCADE',
    },
  },
});
