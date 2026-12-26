import cors from 'cors';
import express from 'express';
import { employeeRouter } from './routes/employees.routes.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { requestLogger } from './middleware/request-logger.js';

export const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') ?? 'http://localhost:3000' }));
app.use(express.json());
app.use(requestLogger);
app.get('/health', (_request, response) => response.json({ status: 'ok', service: 'employee-api' }));
app.use('/api/employees', employeeRouter);
app.use(notFound);
app.use(errorHandler);
