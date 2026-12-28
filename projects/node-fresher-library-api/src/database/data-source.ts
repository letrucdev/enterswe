import { DataSource } from 'typeorm';
import { Book } from '../domain/book.ts';
import { Loan } from '../domain/loan.ts';
import { Member } from '../domain/member.ts';
import { CreateLibraryTables1767225600000 } from './migrations/1767225600000-create-library-tables.ts';

export function createDataSource(url: string): DataSource {
  return new DataSource({
    type: 'postgres',
    url,
    entities: [Book, Member, Loan],
    migrations: [CreateLibraryTables1767225600000],
    migrationsRun: true,
    // The schema changes only through migrations.
    synchronize: false,
    // BIGINT arrives as a string by default; these ids stay far below 2^53.
    parseInt8: true,
  });
}
