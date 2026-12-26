export interface Facility {
  id: number;
  name: string;
  location: string;
  type: string;
  cleanlinessScore: number;
  status: 'Good' | 'Average' | 'Poor';
  lastInspection: string;
}