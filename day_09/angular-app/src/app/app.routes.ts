import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { Facilities } from './pages/facilities/facilities';
import { FacilityDetails } from './pages/facility-details/facility-details';
import { InspectionForm } from './pages/inspection-form/inspection-form';
import { InspectionHistory } from './pages/inspection-history/inspection-history';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'facilities', component: Facilities },
  { path: 'facilities/:id', component: FacilityDetails },
  { path: 'inspection-form', component: InspectionForm },
  { path: 'inspection-history', component: InspectionHistory },
  { path: '**', redirectTo: '' }
];