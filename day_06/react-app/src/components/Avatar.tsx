import type { Employee } from '../types';
import { getInitials } from '../utils';

interface AvatarProps {
  employee: Pick<Employee, 'name' | 'color'>;
  size?: 'small' | 'large';
}

export function Avatar({ employee, size = 'small' }: AvatarProps) {
  return <span className={`avatar avatar-${employee.color} avatar-${size}`}>{getInitials(employee.name)}</span>;
}
