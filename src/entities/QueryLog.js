/**
 * QueryLog Entity
 * TypeORM schema for query logs
 */
import { EntitySchema } from 'typeorm';

export const QueryLog = new EntitySchema({
  name: 'QueryLog',
  tableName: 'query_logs',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    queryText: {
      type: 'text',
      name: 'query_text',
    },
    responseText: {
      type: 'text',
      name: 'response_text',
    },
    sources: {
      type: 'jsonb',
    },
    executionTimeMs: {
      type: 'int',
      name: 'execution_time_ms',
    },
    createdAt: {
      type: 'timestamp',
      name: 'created_at',
      createDate: true,
    },
  },
});
