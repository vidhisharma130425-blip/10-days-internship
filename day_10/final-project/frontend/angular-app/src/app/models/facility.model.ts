export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface Facility {
  id: number;
  name: string;
  location: string;
  type: 'Hospital' | 'School' | 'Office' | 'Public Facility';
  cleanliness_score: number | null;
  cleanliness_status: 'Good' | 'Average' | 'Poor' | 'Pending';
  last_inspection_date: string | null;
}

export interface Inspection {
  id: number;
  facility_id: number;
  facility_name: string;
  facility_location: string;
  facility_type: string;
  inspector_name: string;
  inspection_date: string;
  cleanliness_score: number;
  status: 'Passed' | 'Needs Improvement' | 'Failed';
  remarks: string | null;
}

export interface CreateInspectionPayload {
  facility_id: number;
  inspector_name: string;
  inspection_date: string;
  cleanliness_score: number;
  remarks: string;
}
