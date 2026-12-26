export const employeeStatuses = ['Active', 'On leave', 'Inactive'] as const;
export const employmentTypes = ['Full-time', 'Part-time', 'Contract', 'Intern'] as const;

export type EmployeeStatus = (typeof employeeStatuses)[number];
export type EmploymentType = (typeof employmentTypes)[number];

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  location: string;
  type: EmploymentType;
  status: EmployeeStatus;
  joined: string;
  salary: number;
  color: string;
  bio?: string;
}

export type EmployeeInput = Omit<Employee, 'id' | 'color'> & { color?: string };
