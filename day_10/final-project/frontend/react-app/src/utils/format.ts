import type {
  CleanlinessStatus,
  ComplaintPriority,
  ComplaintStatus,
  FacilityType,
  InspectionStatus,
} from '../types';

export const FACILITY_TYPES: FacilityType[] = ['Hospital', 'School', 'Office', 'Public Facility'];
export const CLEANLINESS_STATUSES: CleanlinessStatus[] = ['Good', 'Average', 'Poor', 'Pending'];
export const COMPLAINT_PRIORITIES: ComplaintPriority[] = ['Low', 'Medium', 'High'];
export const COMPLAINT_STATUSES: ComplaintStatus[] = ['Open', 'In Progress', 'Resolved'];

export function deriveInspectionStatus(score: number): InspectionStatus {
  if (score >= 8) return 'Passed';
  if (score >= 5) return 'Needs Improvement';
  return 'Failed';
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateString: string | null): string {
  if (!dateString) return 'Not inspected';
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return dateString;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getErrorMessage(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
