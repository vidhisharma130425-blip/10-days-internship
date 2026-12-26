import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getEmployee } from '@/lib/api';
import { DeleteEmployeeButton } from '@/components/delete-employee-button';

export const dynamic = 'force-dynamic';

export default async function EmployeePage({ params }: { params: { id: string } }) {
  let employee;
  try { employee = await getEmployee(params.id); } catch { notFound(); }

  return <main className="detail-page"><div className="detail-topbar"><Link className="back-link" href="/employees">← Back to directory</Link><span className="live-status"><span className="status-dot" /> Employee profile</span></div><section className="profile-hero"><div className="profile-hero-heading"><span className="avatar avatar-large" style={{ backgroundColor: employee.color }}>{employee.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><div><p className="eyebrow">{employee.department} · {employee.type}</p><h1>{employee.name}</h1><p className="profile-role">{employee.role}</p></div></div><div className="profile-actions"><Link className="button button-light" href={`/employees/${employee.id}/edit`}>Edit profile</Link><DeleteEmployeeButton id={employee.id} /></div></section><section className="detail-layout"><div className="detail-card"><div className="detail-card-heading"><div><p className="eyebrow">About this person</p><h2>Employee details</h2></div><span className={`status-badge ${employee.status.toLowerCase().replace(' ', '-')}`}>{employee.status}</span></div><p className="detail-bio">{employee.bio ?? 'No bio has been added yet.'}</p><div className="detail-grid"><DetailItem label="Email" value={employee.email} /><DetailItem label="Location" value={employee.location} /><DetailItem label="Joined" value={new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${employee.joined}T00:00:00`))} /><DetailItem label="Annual salary" value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(employee.salary)} /><DetailItem label="Employment type" value={employee.type} /><DetailItem label="Employee ID" value={employee.id} /></div></div><aside className="tip-card"><span className="tip-icon">✦</span><p className="eyebrow">App Router note</p><h3>This page is a dynamic route.</h3><p>The employee ID is read from <code>app/employees/[id]/page.tsx</code>, then fetched on the server.</p></aside></section></main>;
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}
