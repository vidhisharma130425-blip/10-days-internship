import { notFound } from 'next/navigation';
import { getEmployee } from '@/lib/api';
import { EmployeeForm } from '@/components/employee-form';

export const dynamic = 'force-dynamic';

export default async function EditEmployeePage({ params }: { params: { id: string } }) {
  try { return <EmployeeForm employee={await getEmployee(params.id)} />; } catch { notFound(); }
}
