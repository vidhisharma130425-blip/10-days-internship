import Link from 'next/link';
import { getEmployees } from '@/lib/api';
import { EmployeeDirectory } from '@/components/employee-directory';

export const dynamic = 'force-dynamic';

export default async function EmployeesPage() {
  const employees = await getEmployees();
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="topbar"><div className="breadcrumb"><span>People ops</span><span>/</span><strong>Directory</strong></div><div className="topbar-actions"><span className="live-status"><span className="status-dot" /> API connected</span><span className="avatar avatar-small avatar-amber">V</span></div></header>
        <section className="page-intro"><div><p className="eyebrow">Wednesday, 09 December 2026</p><h1>People at a glance<span className="orange-dot">.</span></h1><p className="intro-copy">The latest headcount and team details, in one place.</p></div><Link className="button button-dark" href="/employees/create"><span className="button-plus">+</span>Add employee</Link></section>
        <EmployeeDirectory initialEmployees={employees} />
        <footer className="page-footer"><span>Staffbook <i>•</i> Day 7 Next.js + Node.js build</span><span><b className="status-dot" /> Server-rendered directory</span></footer>
      </main>
    </div>
  );
}

function Sidebar() {
  return <aside className="sidebar"><div className="brand"><span className="brand-mark">S</span><span>staffbook</span></div><nav><p className="nav-label">Workspace</p><Link className="nav-link active" href="/employees"><span>▦</span>Directory</Link><Link className="nav-link" href="/employees/create"><span>＋</span>Add employee</Link><p className="nav-label nav-label-spaced">Resources</p><span className="nav-link nav-link-muted"><span>◌</span>API reference</span><span className="nav-link nav-link-muted"><span>↗</span>Reports</span></nav><div className="sidebar-card"><span className="sidebar-card-icon">✦</span><strong>Day 7 stack</strong><p>Next.js App Router + Express API</p></div><div className="profile"><span className="avatar avatar-small avatar-purple">V</span><span><strong>Vidhi</strong><small>Learning workspace</small></span><span className="profile-more">•••</span></div></aside>;
}
