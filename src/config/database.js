/**
 * Database Configuration
 * TypeORM DataSource setup for PostgreSQL
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Document } from '../entities/Document.js';
import { DocumentChunk } from '../entities/DocumentChunk.js';
import { QueryLog } from '../entities/QueryLog.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT) || 5433,
  username: process.env.POSTGRES_USER || 'raguser',
  password: process.env.POSTGRES_PASSWORD || 'ragpassword',
  database: process.env.POSTGRES_DB || 'ragdb',
  synchronize: true,
  logging: false,
  entities: [Document, DocumentChunk, QueryLog],
});

/**
 * Initialize database connection
 */
export async function initializeDatabase() {
  try {
    await AppDataSource.initialize();
    console.log('✓ PostgreSQL connected');
    return AppDataSource;
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
    throw error;
  }
}
