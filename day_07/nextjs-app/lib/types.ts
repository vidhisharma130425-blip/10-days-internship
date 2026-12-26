export type EmployeeStatus = 'Active' | 'On leave' | 'Inactive';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Intern';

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

export type EmployeeDraft = Omit<Employee, 'id' | 'color'> & { color?: string };

export interface EmployeeFilters {
  search: string;
  department: string;
  status: EmployeeStatus | 'all';
  sort: 'name-asc' | 'name-desc' | 'salary-desc' | 'joined-desc' | 'joined-asc';
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}
