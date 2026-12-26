import { Mail, MapPin, Pencil, X } from 'lucide-react';
import type { Employee } from '../types';
import { formatCurrency, formatDate } from '../utils';
import { Avatar } from './Avatar';

interface EmployeeDrawerProps {
  employee: Employee | null;
  onClose: () => void;
  onEdit: (employee: Employee) => void;
}

export function EmployeeDrawer({ employee, onClose, onEdit }: EmployeeDrawerProps) {
  return (
    <>
      <div className={`drawer-overlay ${employee ? 'visible' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`detail-drawer ${employee ? 'open' : ''}`} aria-hidden={!employee} aria-label="Employee details">
        <div className="drawer-header"><span className="eyebrow">Employee profile</span><button className="close-button" onClick={onClose} aria-label="Close details"><X size={18} /></button></div>
        {employee && <div className="drawer-content">
          <div className="profile-heading"><Avatar employee={employee} size="large" /><h2>{employee.name}</h2><p>{employee.role} <span>·</span> {employee.department}</p><span className={`status status-${employee.status.toLowerCase().replace(' ', '-')}`}>{employee.status}</span></div>
          <div className="drawer-contact"><a href={`mailto:${employee.email}`}><Mail size={15} />{employee.email}</a><span><MapPin size={15} />{employee.location}</span></div>
          <div className="detail-grid"><div><span>Joined</span><strong>{formatDate(employee.joined)}</strong></div><div><span>Annual salary</span><strong>{formatCurrency(employee.salary)}</strong></div><div><span>Employment</span><strong>{employee.type}</strong></div><div><span>Employee ID</span><strong>{employee.id}</strong></div></div>
          <div className="bio-block"><span>About</span><p>{employee.bio || 'No bio added yet.'}</p></div>
          <button className="button button-dark drawer-edit" onClick={() => onEdit(employee)}><Pencil size={15} />Edit profile</button>
        </div>}
      </aside>
    </>
  );
}
