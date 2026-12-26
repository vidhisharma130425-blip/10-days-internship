'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteEmployee } from '@/lib/api';

export function DeleteEmployeeButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const handleDelete = async () => { if (!window.confirm('Delete this employee from the directory?')) return; setBusy(true); try { await deleteEmployee(id); router.push('/employees'); router.refresh(); } catch (error) { window.alert(error instanceof Error ? error.message : 'Could not delete employee.'); setBusy(false); } };
  return <button className="button button-danger" onClick={handleDelete} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>;
}
