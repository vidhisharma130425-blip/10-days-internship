import { Router } from 'express';
import { asyncHandler } from '../middleware/async-handler.js';
import { optionalApiKey } from '../middleware/auth.middleware.js';
import { createEmployee, deleteEmployee, getEmployee, listEmployees, updateEmployee } from '../controllers/employees.controller.js';
import { createEmployeeSchema, updateEmployeeSchema } from '../validation/employee.validation.js';
import { validate } from '../validation/validate.js';

export const employeeRouter = Router();
employeeRouter.get('/', asyncHandler(listEmployees));
employeeRouter.get('/:id', asyncHandler(getEmployee));
employeeRouter.post('/', optionalApiKey, validate(createEmployeeSchema), asyncHandler(createEmployee));
employeeRouter.put('/:id', optionalApiKey, validate(updateEmployeeSchema), asyncHandler(updateEmployee));
employeeRouter.delete('/:id', optionalApiKey, asyncHandler(deleteEmployee));
