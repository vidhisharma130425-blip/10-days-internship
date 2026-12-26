'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { deleteEmployee } from '@/lib/api';
import type { Employee, EmployeeFilters } from '@/lib/types';

const initialFilters: EmployeeFilters = { search: '', department: 'all', status: 'all', sort: 'name-asc' };

export function EmployeeDirectory({ initialEmployees }: { initialEmployees: Employee[] }) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [filters, setFilters] = useState(initialFilters);
  const [busyId, setBusyId] = useState<string | null>(null);
  const departments = useMemo(() => [...new Set(employees.map((employee) => employee.department))].sort(), [employees]);
  const visibleEmployees = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return [...employees.filter((employee) => {
      const searchable = [employee.name, employee.role, employee.department, employee.email, employee.location].join(' ').toLowerCase();
      return (!query || searchable.includes(query)) && (filters.department === 'all' || employee.department === filters.department) && (filters.status === 'all' || employee.status === filters.status);
    })].sort((a, b) => filters.sort === 'name-desc' ? b.name.localeCompare(a.name) : filters.sort === 'salary-desc' ? b.salary - a.salary : filters.sort === 'joined-desc' ? b.joined.localeCompare(a.joined) : filters.sort === 'joined-asc' ? a.joined.localeCompare(b.joined) : a.name.localeCompare(b.name));
  }, [employees, filters]);
  const active = employees.filter((employee) => employee.status === 'Active').length;
  const payroll = employees.reduce((total, employee) => total + employee.salary, 0);
  const handleDelete = async (employee: Employee) => { if (!window.confirm(`Delete ${employee.name} from the directory?`)) return; setBusyId(employee.id); try { await deleteEmployee(employee.id); setEmployees((current) => current.filter((item) => item.id !== employee.id)); } catch (error) { window.alert(error instanceof Error ? error.message : 'Could not delete employee.'); } finally { setBusyId(null); } };

  return <>
    <section className="stats-grid" aria-label="People metrics"><Stat label="Total employees" value={String(employees.length).padStart(2, '0')} footnote="Across the organisation" tone="purple" /><Stat label="Average salary" value={formatCurrency(employees.length ? payroll / employees.length : 0, true)} footnote="Annual compensation" tone="yellow" /><Stat label="Departments" value={String(departments.length).padStart(2, '0')} footnote="Teams represented" tone="pink" /><Stat label="Active now" value={String(active).padStart(2, '0')} footnote={`${employees.length ? Math.round(active / employees.length * 100) : 0}% of employees`} tone="blue" /></section>
    <section className="directory-section"><div className="section-heading"><div><p className="eyebrow">Your workspace</p><h2>People directory <span>{String(visibleEmployees.length).padStart(2, '0')}</span></h2></div><div className="section-note">Showing {visibleEmployees.length} of {employees.length}</div></div><div className="toolbar"><label className="search-box"><span>⌕</span><input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search people, roles, or teams..." /><kbd>⌘ K</kbd></label><select value={filters.department} onChange={(event) => setFilters({ ...filters, department: event.target.value })}><option value="all">All departments</option>{departments.map((department) => <option key={department}>{department}</option>)}</select><select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value as EmployeeFilters['status'] })}><option value="all">All status</option><option>Active</option><option>On leave</option><option>Inactive</option></select><select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value as EmployeeFilters['sort'] })}><option value="name-asc">Name A–Z</option><option value="name-desc">Name Z–A</option><option value="salary-desc">Highest salary</option><option value="joined-desc">Newest joined</option></select></div><div className="table-wrap"><table><thead><tr><th>Employee</th><th>Role</th><th>Department</th><th>Type</th><th>Status</th><th /></tr></thead><tbody>{visibleEmployees.map((employee) => <EmployeeRow key={employee.id} employee={employee} busy={busyId === employee.id} onDelete={handleDelete} />)}</tbody></table>{visibleEmployees.length === 0 && <div className="empty-state"><span>⌕</span><strong>No people found</strong><p>Try a different search or filter.</p></div>}</div></section>
  </>;
}

function EmployeeRow({ employee, busy, onDelete }: { employee: Employee; busy: boolean; onDelete: (employee: Employee) => void }) { return <tr><td><Link className="employee-cell" href={`/employees/${employee.id}`}><span className="avatar" style={{ backgroundColor: employee.color }}>{employee.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><span><strong>{employee.name}</strong><small>{employee.email}</small></span></Link></td><td className="role-cell">{employee.role}</td><td><span className="department-pill">{employee.department}</span></td><td className="role-cell">{employee.type}</td><td><span className={`status-badge ${employee.status.toLowerCase().replace(' ', '-')}`}>{employee.status}</span></td><td><div className="row-actions"><Link href={`/employees/${employee.id}`} aria-label={`View ${employee.name}`}>↗</Link><Link href={`/employees/${employee.id}/edit`} aria-label={`Edit ${employee.name}`}>✎</Link><button onClick={() => onDelete(employee)} disabled={busy} aria-label={`Delete ${employee.name}`}>×</button></div></td></tr>; }
function Stat({ label, value, footnote, tone }: { label: string; value: string; footnote: string; tone: string }) { return <div className={`stat-card stat-${tone}`}><div className="stat-top"><span>{label}</span><span className="stat-icon">✦</span></div><strong>{value}</strong><small>{footnote}</small></div>; }
function formatCurrency(value: number, compact = false) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: compact ? 'compact' : 'standard', maximumFractionDigits: compact ? 1 : 0 }).format(value); }
