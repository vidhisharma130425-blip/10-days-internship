import seedEmployees from '../data/employees.json' with { type: 'json' };
import type { Employee, EmployeeInput } from '../models/employee.model.js';
import { ApiError } from '../utils/api-error.js';
import { createEmployeeId } from '../utils/id.js';

type ListOptions = { search?: string; department?: string; status?: string; sort?: string };

class EmployeeService {
  private employees: Employee[] = structuredClone(seedEmployees) as Employee[];

  list(options: ListOptions = {}) {
    const search = options.search?.trim().toLowerCase();
    const visible = this.employees.filter((employee) => {
      const searchable = [employee.name, employee.role, employee.department, employee.email, employee.location].join(' ').toLowerCase();
      return (!search || searchable.includes(search)) && (!options.department || employee.department === options.department) && (!options.status || employee.status === options.status);
    });

    return [...visible].sort((first, second) => {
      if (options.sort === 'name-desc') return second.name.localeCompare(first.name);
      if (options.sort === 'salary-desc') return second.salary - first.salary;
      if (options.sort === 'joined-desc') return second.joined.localeCompare(first.joined);
      if (options.sort === 'joined-asc') return first.joined.localeCompare(second.joined);
      return first.name.localeCompare(second.name);
    });
  }

  getById(id: string) {
    const employee = this.employees.find((item) => item.id === id);
    if (!employee) throw new ApiError(404, `Employee ${id} was not found.`);
    return employee;
  }

  create(input: EmployeeInput) {
    const employee: Employee = { ...input, id: createEmployeeId(this.employees.map(({ id }) => id)), color: input.color ?? '#d4c2fc' };
    this.employees.push(employee);
    return employee;
  }

  update(id: string, changes: Partial<EmployeeInput>) {
    const employee = this.getById(id);
    Object.assign(employee, changes);
    return employee;
  }

  remove(id: string) {
    const employee = this.getById(id);
    this.employees = this.employees.filter((item) => item.id !== id);
    return employee;
  }
}

export const employeeService = new EmployeeService();
