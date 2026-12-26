export enum EmployeeStatus {
  Active = 'Active',
  OnLeave = 'On leave',
  Inactive = 'Inactive',
}

export enum EmploymentType {
  FullTime = 'Full-time',
  PartTime = 'Part-time',
  Contract = 'Contract',
  Intern = 'Intern',
}

export type AvatarColor = 'coral' | 'sky' | 'lavender' | 'rose' | 'mint' | 'amber' | 'teal' | 'pink';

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
  color: AvatarColor;
  bio?: string;
}

export type EmployeeDraft = Omit<Employee, 'id' | 'color'> & { color?: AvatarColor };

export interface EmployeeFilters {
  search: string;
  department: string;
  status: EmployeeStatus | 'all';
  type: EmploymentType | 'all';
  sort: SortOption;
}

export type SortOption = 'name-asc' | 'name-desc' | 'salary-desc' | 'joined-desc' | 'joined-asc';

export interface DashboardMetrics {
  total: number;
  averageSalary: number;
  departments: number;
  active: number;
}

export interface FormErrors {
  name?: string;
  role?: string;
  department?: string;
  email?: string;
  location?: string;
  salary?: string;
  joined?: string;
  form?: string;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'error';
}
