import { EmployeeStatus, EmploymentType, type AvatarColor, type EmployeeDraft } from '../types';

export const statusOptions: EmployeeStatus[] = [
  EmployeeStatus.Active,
  EmployeeStatus.OnLeave,
  EmployeeStatus.Inactive,
];

export const typeOptions: EmploymentType[] = [
  EmploymentType.FullTime,
  EmploymentType.PartTime,
  EmploymentType.Contract,
  EmploymentType.Intern,
];

export const avatarColors: AvatarColor[] = ['coral', 'sky', 'lavender', 'rose', 'mint', 'amber', 'teal', 'pink'];

export const emptyEmployee: EmployeeDraft = {
  name: '',
  role: '',
  department: '',
  email: '',
  location: '',
  type: EmploymentType.FullTime,
  status: EmployeeStatus.Active,
  joined: new Date().toISOString().slice(0, 10),
  salary: 0,
  bio: '',
};
