import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { Employee } from '../types';
import { formatCurrency, formatDate } from '../utils';
import { Avatar } from './Avatar';

interface EmployeeTableProps {
  employees: Employee[];
  onView: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export function EmployeeTable({ employees, onView, onEdit, onDelete }: EmployeeTableProps) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr><th>Employee</th><th>Role</th><th>Department</th><th>Joined</th><th>Salary</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td><div className="employee-cell"><Avatar employee={employee} /><span><strong>{employee.name}</strong><small>{employee.email}</small></span></div></td>
              <td className="muted-cell">{employee.role}</td>
              <td><span className="department-pill">{employee.department}</span></td>
              <td className="muted-cell">{formatDate(employee.joined)}</td>
              <td className="salary-cell">{formatCurrency(employee.salary, true)}</td>
              <td><span className={`status status-${employee.status.toLowerCase().replace(' ', '-')}`}>{employee.status}</span></td>
              <td><div className="row-actions">
                <button className="row-action" onClick={() => onView(employee)} aria-label={`View ${employee.name}`}><Eye size={15} /></button>
                <button className="row-action" onClick={() => onEdit(employee)} aria-label={`Edit ${employee.name}`}><Pencil size={15} /></button>
                <button className="row-action danger-action" onClick={() => onDelete(employee)} aria-label={`Delete ${employee.name}`}><Trash2 size={15} /></button>
              </div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
