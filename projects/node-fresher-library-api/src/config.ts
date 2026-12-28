import { z } from 'zod';

const ConfigSchema = z.object({
  PORT: z.coerce.number().int().min(0).max(65535).default(8080),
  DATABASE_URL: z.url().default('postgres://library:library@localhost:5432/library'),
  LOAN_MAX_OPEN: z.coerce.number().int().positive().default(3),
  LOAN_PERIOD_DAYS: z.coerce.number().int().positive().default(14),
});

export interface LoanPolicy {
  maxOpenLoans: number;
  periodDays: number;
}

export interface Config {
  port: number;
  databaseUrl: string;
  loanPolicy: LoanPolicy;
}

export function readConfig(env: NodeJS.ProcessEnv): Config {
  const values = ConfigSchema.parse(env);
  return {
    port: values.PORT,
    databaseUrl: values.DATABASE_URL,
    loanPolicy: { maxOpenLoans: values.LOAN_MAX_OPEN, periodDays: values.LOAN_PERIOD_DAYS },
  };
}
