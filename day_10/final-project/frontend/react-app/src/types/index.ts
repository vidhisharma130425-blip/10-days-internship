export type FacilityType = 'Hospital' | 'School' | 'Office' | 'Public Facility';
export type CleanlinessStatus = 'Good' | 'Average' | 'Poor' | 'Pending';
export type InspectionStatus = 'Passed' | 'Needs Improvement' | 'Failed';
export type ComplaintPriority = 'Low' | 'Medium' | 'High';
export type ComplaintStatus = 'Open' | 'In Progress' | 'Resolved';

export interface Facility {
  id: number;
  name: string;
  location: string;
  type: FacilityType;
  cleanliness_score: number | null;
  cleanliness_status: CleanlinessStatus;
  last_inspection_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface FacilityPayload {
  name: string;
  location: string;
  type: FacilityType;
}

export interface Inspection {
  id: number;
  facility_id: number;
  facility_name: string;
  facility_location: string;
  facility_type: FacilityType;
  inspector_name: string;
  inspection_date: string;
  cleanliness_score: number;
  status: InspectionStatus;
  remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface InspectionPayload {
  facility_id: number;
  inspector_name: string;
  inspection_date: string;
  cleanliness_score: number;
  remarks: string;
}

export interface Complaint {
  id: number;
  facility_id: number;
  facility_name: string;
  facility_location: string;
  facility_type: FacilityType;
  title: string;
  description: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  complaint_date: string;
  created_at: string;
  updated_at: string;
}

export interface ComplaintCreatePayload {
  facility_id: number;
  title: string;
  description: string;
  priority: ComplaintPriority;
  complaint_date: string;
}

export interface ComplaintUpdatePayload {
  status?: ComplaintStatus;
  priority?: ComplaintPriority;
}

export interface DashboardStats {
  totalFacilities: number;
  totalInspections: number;
  totalComplaints: number;
  openComplaints: number;
  averageCleanlinessScore: number | null;
  facilitiesByCleanliness: {
    good: number;
    average: number;
    poor: number;
    pending: number;
  };
  complaintsByStatus: {
    open: number;
    inProgress: number;
    resolved: number;
  };
  recentInspections: Array<{
    id: number;
    facility_id: number;
    facility_name: string;
    facility_type: FacilityType;
    inspector_name: string;
    inspection_date: string;
    cleanliness_score: number;
    status: InspectionStatus;
    remarks: string | null;
  }>;
  recentComplaints: Array<{
    id: number;
    facility_id: number;
    facility_name: string;
    title: string;
    priority: ComplaintPriority;
    status: ComplaintStatus;
    complaint_date: string;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  details?: string[];
}
