import type {
  ApiResponse,
  Complaint,
  ComplaintCreatePayload,
  ComplaintUpdatePayload,
  DashboardStats,
  Facility,
  FacilityPayload,
  Inspection,
  InspectionPayload,
} from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api').replace(
  /\/+$/,
  ''
);

export class ApiError extends Error {
  statusCode: number;
  details?: string[];

  constructor(message: string, statusCode: number, details?: string[]) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      'Unable to reach the backend API. Confirm the Express server is running on port 5001.',
      0
    );
  }

  let body: ApiResponse<T> | null = null;
  try {
    body = (await response.json()) as ApiResponse<T>;
  } catch {
    body = null;
  }

  if (!response.ok || !body || !body.success) {
    throw new ApiError(
      body?.error || `Request failed with status ${response.status}.`,
      response.status,
      body?.details
    );
  }

  return body.data;
}

export interface FacilityFilters {
  search?: string;
  type?: string;
  status?: string;
}

export interface ComplaintFilters {
  facility_id?: string;
  status?: string;
  priority?: string;
}

export const api = {
  getDashboardStats(): Promise<DashboardStats> {
    return request<DashboardStats>('/dashboard/stats');
  },

  getFacilities(filters: FacilityFilters = {}): Promise<Facility[]> {
    const params = new URLSearchParams();
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.type) params.set('type', filters.type);
    if (filters.status) params.set('status', filters.status);
    const query = params.toString();
    return request<Facility[]>(`/facilities${query ? `?${query}` : ''}`);
  },

  createFacility(payload: FacilityPayload): Promise<Facility> {
    return request<Facility>('/facilities', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateFacility(id: number, payload: Partial<FacilityPayload>): Promise<Facility> {
    return request<Facility>(`/facilities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteFacility(id: number): Promise<Facility> {
    return request<Facility>(`/facilities/${id}`, {
      method: 'DELETE',
    });
  },

  getInspections(facilityId?: string): Promise<Inspection[]> {
    const query = facilityId ? `?facility_id=${encodeURIComponent(facilityId)}` : '';
    return request<Inspection[]>(`/inspections${query}`);
  },

  createInspection(payload: InspectionPayload): Promise<Inspection> {
    return request<Inspection>('/inspections', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getComplaints(filters: ComplaintFilters = {}): Promise<Complaint[]> {
    const params = new URLSearchParams();
    if (filters.facility_id) params.set('facility_id', filters.facility_id);
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    const query = params.toString();
    return request<Complaint[]>(`/complaints${query ? `?${query}` : ''}`);
  },

  createComplaint(payload: ComplaintCreatePayload): Promise<Complaint> {
    return request<Complaint>('/complaints', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateComplaint(id: number, payload: ComplaintUpdatePayload): Promise<Complaint> {
    return request<Complaint>(`/complaints/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
};
