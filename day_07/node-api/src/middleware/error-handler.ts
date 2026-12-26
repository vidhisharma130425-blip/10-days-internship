import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/api-error.js';

export const notFound: RequestHandler = (request, _response, next) => {
  next(new ApiError(404, `Route not found: ${request.method} ${request.originalUrl}`));
};

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof ZodError) {
    response.status(400).json({ error: 'Validation failed.', details: error.flatten().fieldErrors });
    return;
  }

  const apiError = error instanceof ApiError ? error : new ApiError(500, 'Unexpected server error.');
  if (apiError.statusCode >= 500) console.error(error);
  response.status(apiError.statusCode).json({ error: apiError.message, ...(apiError.details ? { details: apiError.details } : {}) });
};
