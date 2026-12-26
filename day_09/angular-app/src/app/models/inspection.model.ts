export interface Inspection {
  id: number;
  facilityId: number;
  facilityName: string;
  inspectorName: string;
  inspectionDate: string;
  cleanlinessScore: number;
  remarks: string;
  status: 'Passed' | 'Needs Improvement' | 'Failed';
}