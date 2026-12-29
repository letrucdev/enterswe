import { DataSource, type MigrationInterface, type QueryRunner } from 'typeorm';
import { url } from './url.ts';

// #region migration
class CreateBean1767225600000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query('CREATE TABLE tour.bean (name TEXT NOT NULL)');
  }
  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE tour.bean');
  }
}
// #endregion migration

const dataSource = new DataSource({ type: 'postgres', url, schema: 'tour', migrations: [CreateBean1767225600000] });
await dataSource.initialize();
await dataSource.query('DROP SCHEMA IF EXISTS tour CASCADE; CREATE SCHEMA tour');
// #region run
console.log((await dataSource.runMigrations()).length);
console.log((await dataSource.runMigrations()).length);
// #endregion run
await dataSource.destroy();
