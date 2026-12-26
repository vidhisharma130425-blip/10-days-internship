import type { RequestHandler } from 'express';

export const requestLogger: RequestHandler = (request, _response, next) => {
  const startedAt = Date.now();
  _response.on('finish', () => console.log(`${request.method} ${request.originalUrl} ${_response.statusCode} ${Date.now() - startedAt}ms`));
  next();
};
