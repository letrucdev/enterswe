import { NestFactory } from '@nestjs/core';
import { HttpClient, HttpClientModule, type HttpClientOptions } from '@nestjs/http-client';

// #region create
/** Outside a real application: starts only the HTTP client module and takes the client out of it. */
export async function createHttp(options: HttpClientOptions): Promise<HttpClient> {
  const module = HttpClientModule.register(options);
  const app = await NestFactory.createApplicationContext(module, { logger: false });
  return app.get(HttpClient);
}
// #endregion create
