import type { ApiResponse, Employee, EmployeeDraft } from './types';

export const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
const apiKey = process.env.NEXT_PUBLIC_API_KEY;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(apiKey ? { 'x-api-key': apiKey } : {}), ...options?.headers },
  });

  const payload = (await response.json().catch(() => ({}))) as ApiResponse<T> & { error?: string };
  if (!response.ok) throw new Error(payload.error ?? payload.message ?? 'The API request failed.');
  return payload.data;
}

export function getEmployees() {
  return request<Employee[]>('/employees', { cache: 'no-store' });
}

export function getEmployee(id: string) {
  return request<Employee>(`/employees/${encodeURIComponent(id)}`, { cache: 'no-store' });
}

export function createEmployee(employee: EmployeeDraft) {
  return request<Employee>('/employees', { method: 'POST', body: JSON.stringify(employee) });
}

export function updateEmployee(id: string, employee: Partial<EmployeeDraft>) {
  return request<Employee>(`/employees/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(employee) });
}

export function deleteEmployee(id: string) {
  return request<Employee>(`/employees/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
