import { DataSource } from 'typeorm';
import { Category, Drink } from './entities.ts';

// #region data-source
export function createDataSource(url: string): DataSource {
  return new DataSource({
    type: 'postgres',
    url,
    entities: [Category, Drink],
    parseInt8: true,
    logging: false,
  });
}
// #endregion data-source
