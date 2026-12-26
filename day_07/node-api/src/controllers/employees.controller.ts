import type { RequestHandler } from 'express';
import { employeeService } from '../services/employee.service.js';

export const listEmployees: RequestHandler = (request, response) => {
  const data = employeeService.list({ search: String(request.query.search ?? ''), department: String(request.query.department ?? ''), status: String(request.query.status ?? ''), sort: String(request.query.sort ?? 'name-asc') });
  response.json({ data });
};

export const getEmployee: RequestHandler = (request, response) => response.json({ data: employeeService.getById(String(request.params.id)) });

export const createEmployee: RequestHandler = (request, response) => response.status(201).json({ data: employeeService.create(request.body), message: 'Employee created.' });

export const updateEmployee: RequestHandler = (request, response) => response.json({ data: employeeService.update(String(request.params.id), request.body), message: 'Employee updated.' });

export const deleteEmployee: RequestHandler = (request, response) => response.json({ data: employeeService.remove(String(request.params.id)), message: 'Employee deleted.' });
