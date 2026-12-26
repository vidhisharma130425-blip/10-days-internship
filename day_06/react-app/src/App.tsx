import { useEffect, useMemo, useState } from 'react';
import { Activity, Building2, CircleDollarSign, Plus, UsersRound, Wifi } from 'lucide-react';
import { EmployeeDrawer } from './components/EmployeeDrawer';
import { EmployeeModal } from './components/EmployeeModal';
import { EmployeeTable } from './components/EmployeeTable';
import { Sidebar } from './components/Sidebar';
import { StatCard } from './components/StatCard';
import { Toolbar } from './components/Toolbar';
import { useEmployees } from './hooks/useEmployees';
import type { Employee, EmployeeDraft, EmployeeFilters, ToastMessage } from './types';
import { formatCurrency, getErrorMessage, getMetrics, getVisibleEmployees } from './utils';

const defaultFilters: EmployeeFilters = {
  search: '',
  department: 'all',
  status: 'all',
  type: 'all',
  sort: 'name-asc',
};

function App() {
  const { employees, loading, error, addEmployee, updateEmployee, deleteEmployee, resetEmployees, reload } = useEmployees();
  const [filters, setFilters] = useState<EmployeeFilters>(defaultFilters);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [busy, setBusy] = useState(false);

  const metrics = useMemo(() => getMetrics(employees), [employees]);
  const visibleEmployees = useMemo(() => getVisibleEmployees(employees, filters), [employees, filters]);
  const departments = useMemo(() => [...new Set(employees.map((employee) => employee.department))].sort(), [employees]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.querySelector<HTMLInputElement>('.search-box input')?.focus();
      }
      if (event.key === 'Escape') {
        setModalOpen(false);
        setSelectedEmployee(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (message: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: Date.now(), message, tone });
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleSave = async (draft: EmployeeDraft) => {
    setBusy(true);
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, draft);
        showToast('Employee updated.');
      } else {
        await addEmployee(draft);
        showToast('Employee added.');
      }
    } catch (caught: unknown) {
      showToast(getErrorMessage(caught), 'error');
      throw caught;
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (employee: Employee) => {
    setSelectedEmployee(null);
    setEditingEmployee(employee);
    setModalOpen(true);
  };

  const handleDelete = async (employee: Employee) => {
    if (!window.confirm(`Delete ${employee.name} from the directory?`)) return;
    setBusy(true);
    try {
      await deleteEmployee(employee.id);
      if (selectedEmployee?.id === employee.id) setSelectedEmployee(null);
      showToast('Employee deleted.');
    } catch (caught: unknown) {
      showToast(getErrorMessage(caught), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset the directory to the original seed data?')) return;
    setBusy(true);
    try {
      await resetEmployees();
      setFilters(defaultFilters);
      showToast('Original data restored.');
    } catch (caught: unknown) {
      showToast(getErrorMessage(caught), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(employees, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'peopleboard-employees.json';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Employee data exported.');
  };

  return (
    <div className="app-shell" id="top">
      <Sidebar employeeCount={employees.length} />
      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumb"><span>People ops</span><span>/</span><strong>Directory</strong></div><div className="topbar-actions"><span className="live-status"><Wifi size={13} /> Data synced</span><span className="avatar avatar-amber avatar-small">V</span></div></header>
        <section className="page-intro"><div><p className="eyebrow">Wednesday, 09 December 2026</p><h1>People at a glance<span className="orange-dot">.</span></h1><p className="intro-copy">The latest headcount and team details, in one place.</p></div><button className="button button-dark add-button" onClick={() => { setEditingEmployee(null); setModalOpen(true); }}><Plus size={18} />Add employee</button></section>

        <section className="stats-grid" aria-label="People metrics">
          <StatCard label="Total employees" value={String(metrics.total).padStart(2, '0')} footnote="Across the organisation" icon={UsersRound} tone="purple" />
          <StatCard label="Average salary" value={formatCurrency(metrics.averageSalary, true)} footnote="Annual compensation" icon={CircleDollarSign} tone="yellow" />
          <StatCard label="Departments" value={String(metrics.departments).padStart(2, '0')} footnote="Teams represented" icon={Building2} tone="pink" />
          <StatCard label="Active now" value={String(metrics.active).padStart(2, '0')} footnote={`${metrics.total ? Math.round((metrics.active / metrics.total) * 100) : 0}% of employees`} icon={Activity} tone="blue" />
        </section>

        <section className="directory-section" id="directory">
          <div className="section-heading"><div><p className="eyebrow">Your workspace</p><h2>People directory <span>{String(visibleEmployees.length).padStart(2, '0')}</span></h2></div><div className="section-note">Showing {visibleEmployees.length} of {employees.length}</div></div>
          <Toolbar filters={filters} departments={departments} onChange={setFilters} onExport={handleExport} onReset={() => void handleReset()} />
          <div className="table-wrap">
            {loading && <div className="state-card"><span className="spinner" /><strong>Loading employee data...</strong><p>Connecting to the local API.</p></div>}
            {!loading && error && <div className="state-card"><strong>Could not load data</strong><p>{error}</p><button className="button button-light" onClick={() => void reload()}>Try again</button></div>}
            {!loading && !error && visibleEmployees.length > 0 && <EmployeeTable employees={visibleEmployees} onView={setSelectedEmployee} onEdit={openEdit} onDelete={(employee) => void handleDelete(employee)} />}
            {!loading && !error && visibleEmployees.length === 0 && <div className="state-card"><span className="empty-symbol">⌕</span><strong>No people found</strong><p>Try a different search or filter.</p></div>}
          </div>
        </section>
        <footer className="page-footer"><span>Staffbook <i>•</i> Day 6 TypeScript + React build</span><span><b className="status-dot" /> Local API connected</span></footer>
      </main>
      <EmployeeDrawer employee={selectedEmployee} onClose={() => setSelectedEmployee(null)} onEdit={openEdit} />
      <EmployeeModal open={modalOpen} employee={editingEmployee} onClose={() => { if (!busy) { setModalOpen(false); setEditingEmployee(null); } }} onSave={handleSave} />
      {toast && <div className={`toast toast-${toast.tone}`} role="status">{toast.message}</div>}
    </div>
  );
}

export default App;
