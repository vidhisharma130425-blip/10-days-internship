import { z } from 'zod';
import { employeeStatuses, employmentTypes } from '../models/employee.model.js';

const employeeFields = {
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().min(2).max(100),
  department: z.string().trim().min(2).max(60),
  email: z.string().trim().email(),
  location: z.string().trim().min(2).max(80),
  type: z.enum(employmentTypes),
  status: z.enum(employeeStatuses),
  joined: z.string().date(),
  salary: z.number().int().nonnegative(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  bio: z.string().trim().max(280).optional(),
};

export const createEmployeeSchema = z.object(employeeFields).strict();
export const updateEmployeeSchema = z.object(employeeFields).partial().strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required.');
