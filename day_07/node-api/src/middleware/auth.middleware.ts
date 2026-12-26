import type { RequestHandler } from 'express';
import { ApiError } from '../utils/api-error.js';

export const optionalApiKey: RequestHandler = (request, _response, next) => {
  const configuredKey = process.env.API_KEY;
  if (!configuredKey || request.method === 'GET') return next();

  const suppliedKey = request.header('x-api-key') ?? request.header('authorization')?.replace(/^Bearer\s+/i, '');
  if (suppliedKey !== configuredKey) return next(new ApiError(401, 'A valid API key is required for write operations.'));
  next();
};
