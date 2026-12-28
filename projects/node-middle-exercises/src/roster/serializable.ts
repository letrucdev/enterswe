import { DataSource, type EntityManager, QueryFailedError } from 'typeorm';

const SERIALIZATION_FAILURE = '40001';
const MAX_ATTEMPTS = 5;

/** PostgreSQL stops one of two transactions that cannot both be right. Running it again from the start is the plan. */
export async function serializable<T>(dataSource: DataSource, work: (manager: EntityManager) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await dataSource.transaction('SERIALIZABLE', work);
    } catch (error) {
      if (attempt === MAX_ATTEMPTS || !isSerializationFailure(error)) {
        throw error;
      }
    }
  }
}

const isSerializationFailure = (error: unknown) =>
  error instanceof QueryFailedError && (error.driverError as { code?: string }).code === SERIALIZATION_FAILURE;
