import { useCallback, useEffect, useState } from 'react';
import { employeeApi } from '../api/employeeApi';
import type { Employee, EmployeeDraft } from '../types';
import { getErrorMessage } from '../utils';

interface UseEmployeesResult {
  employees: Employee[];
  loading: boolean;
  error: string | null;
  addEmployee: (draft: EmployeeDraft) => Promise<void>;
  updateEmployee: (id: string, draft: EmployeeDraft) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  resetEmployees: () => Promise<void>;
  reload: () => Promise<void>;
}

export function useEmployees(): UseEmployeesResult {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEmployees(await employeeApi.getAll());
    } catch (caught: unknown) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const addEmployee = useCallback(async (draft: EmployeeDraft) => {
    setError(null);
    const created = await employeeApi.create(draft);
    setEmployees((current) => [...current, created]);
  }, []);

  const updateEmployee = useCallback(async (id: string, draft: EmployeeDraft) => {
    setError(null);
    const updated = await employeeApi.update(id, draft);
    setEmployees((current) => current.map((employee) => employee.id === id ? updated : employee));
  }, []);

  const deleteEmployee = useCallback(async (id: string) => {
    setError(null);
    await employeeApi.remove(id);
    setEmployees((current) => current.filter((employee) => employee.id !== id));
  }, []);

  const resetEmployees = useCallback(async () => {
    setError(null);
    setEmployees(await employeeApi.reset());
  }, []);

  return { employees, loading, error, addEmployee, updateEmployee, deleteEmployee, resetEmployees, reload };
}
