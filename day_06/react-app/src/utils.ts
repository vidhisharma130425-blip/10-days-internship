import type { DashboardMetrics, Employee, EmployeeDraft, EmployeeFilters, FormErrors } from './types';

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function formatCurrency(value: number, compact = false): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`));
}

export function getMetrics(employees: Employee[]): DashboardMetrics {
  const salaryTotal = employees.reduce((total, employee) => total + employee.salary, 0);
  return {
    total: employees.length,
    averageSalary: employees.length > 0 ? salaryTotal / employees.length : 0,
    departments: new Set(employees.map((employee) => employee.department)).size,
    active: employees.filter((employee) => employee.status === 'Active').length,
  };
}

export function getVisibleEmployees(employees: Employee[], filters: EmployeeFilters): Employee[] {
  const query = filters.search.trim().toLowerCase();
  const visible = employees.filter((employee) => {
    const searchable = [employee.name, employee.role, employee.department, employee.email, employee.location]
      .join(' ')
      .toLowerCase();
    return (!query || searchable.includes(query))
      && (filters.department === 'all' || employee.department === filters.department)
      && (filters.status === 'all' || employee.status === filters.status)
      && (filters.type === 'all' || employee.type === filters.type);
  });

  return [...visible].sort((first, second) => {
    switch (filters.sort) {
      case 'name-desc': return second.name.localeCompare(first.name);
      case 'salary-desc': return second.salary - first.salary;
      case 'joined-desc': return second.joined.localeCompare(first.joined);
      case 'joined-asc': return first.joined.localeCompare(second.joined);
      case 'name-asc':
      default: return first.name.localeCompare(second.name);
    }
  });
}

export function validateEmployee(draft: EmployeeDraft): FormErrors {
  const errors: FormErrors = {};
  if (draft.name.trim().length < 2) errors.name = 'Enter a full name.';
  if (!draft.role.trim()) errors.role = 'Enter a role.';
  if (!draft.department.trim()) errors.department = 'Enter a department.';
  if (!/^\S+@\S+\.\S+$/.test(draft.email)) errors.email = 'Enter a valid email.';
  if (!draft.location.trim()) errors.location = 'Enter a location.';
  if (!Number.isFinite(draft.salary) || draft.salary <= 0) errors.salary = 'Salary must be greater than zero.';
  if (!draft.joined) errors.joined = 'Choose a joined date.';
  return errors;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
