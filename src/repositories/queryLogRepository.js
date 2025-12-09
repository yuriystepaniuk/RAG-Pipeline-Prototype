/**
 * QueryLog Repository
 * Data access layer for query logs
 */
import { AppDataSource } from '../config/database.js';
import { QueryLog } from '../entities/QueryLog.js';

const getRepository = () => AppDataSource.getRepository(QueryLog);

class QueryLogRepository {
  /**
   * Create a new query log entry
   */
  async create({ queryText, responseText, sources, executionTimeMs }) {
    const log = getRepository().create({
      queryText,
      responseText,
      sources,
      executionTimeMs,
    });
    return await getRepository().save(log);
  }

  /**
   * Find recent queries
   * @param {number} limit - Max number of results
   */
  async findRecent(limit = 10) {
    return await getRepository().find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get query statistics
   */
  async getStats() {
    const [totalQueries, avgExecutionTime] = await Promise.all([
      getRepository().count(),
      getRepository()
        .createQueryBuilder('log')
        .select('AVG(log.execution_time_ms)', 'avg')
        .getRawOne()
        .then((result) => parseInt(result.avg) || 0),
    ]);

    return { totalQueries, avgExecutionTime };
  }
}

export default new QueryLogRepository();
