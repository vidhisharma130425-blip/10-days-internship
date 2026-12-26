export function createEmployeeId(existingIds: string[]) {
  const numbers = existingIds.map((id) => Number(id.replace('EMP-', ''))).filter(Number.isFinite);
  const next = Math.max(1000, ...numbers) + 1;
  return `EMP-${next}`;
}
