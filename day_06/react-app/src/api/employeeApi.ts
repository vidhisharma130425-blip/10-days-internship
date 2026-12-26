import type { Employee, EmployeeDraft } from '../types';
import { avatarColors } from '../data/constants';

const seedEndpoint = '/employees.json';
const storageKey = 'day-06.employee-dashboard.v1';

function isEmployee(value: unknown): value is Employee {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<Employee>;
  return typeof candidate.id === 'string'
    && typeof candidate.name === 'string'
    && typeof candidate.salary === 'number'
    && typeof candidate.email === 'string'
    && typeof candidate.department === 'string'
    && typeof candidate.status === 'string'
    && typeof candidate.type === 'string';
}

function isEmployeeList(value: unknown): value is Employee[] {
  return Array.isArray(value) && value.every(isEmployee);
}

function readStoredEmployees(): Employee[] | null {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return null;
  try {
    const parsed: unknown = JSON.parse(saved);
    return isEmployeeList(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function persist(employees: Employee[]): void {
  localStorage.setItem(storageKey, JSON.stringify(employees));
}

async function getSeedEmployees(): Promise<Employee[]> {
  const response = await fetch(seedEndpoint);
  if (!response.ok) throw new Error(`Could not load employees (${response.status}).`);
  const data: unknown = await response.json();
  if (!isEmployeeList(data)) throw new Error('The employee API returned invalid data.');
  persist(data);
  return data;
}

export const employeeApi = {
  async getAll(): Promise<Employee[]> {
    return readStoredEmployees() ?? getSeedEmployees();
  },

  async create(draft: EmployeeDraft): Promise<Employee> {
    const current = readStoredEmployees() ?? await getSeedEmployees();
    const employee: Employee = {
      ...draft,
      id: `EMP-${Date.now().toString().slice(-6)}`,
      color: draft.color ?? avatarColors[current.length % avatarColors.length] ?? 'lavender',
    };
    persist([...current, employee]);
    return employee;
  },

  async update(id: string, draft: EmployeeDraft): Promise<Employee> {
    const current = readStoredEmployees() ?? await getSeedEmployees();
    const existing = current.find((employee) => employee.id === id);
    if (!existing) throw new Error('Employee could not be found.');
    const updated: Employee = { ...existing, ...draft, id, color: draft.color ?? existing.color };
    persist(current.map((employee) => employee.id === id ? updated : employee));
    return updated;
  },

  async remove(id: string): Promise<void> {
    const current = readStoredEmployees() ?? await getSeedEmployees();
    persist(current.filter((employee) => employee.id !== id));
  },

  async reset(): Promise<Employee[]> {
    localStorage.removeItem(storageKey);
    return getSeedEmployees();
  },
};
