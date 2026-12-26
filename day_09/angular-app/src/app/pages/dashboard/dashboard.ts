import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ApiService } from '../../services/api';
import { Facility } from '../../models/facility.model';
import { Inspection } from '../../models/inspection.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  facilities: Facility[] = [];
  inspections: Inspection[] = [];

  totalFacilities = 0;
  goodFacilities = 0;
  averageFacilities = 0;
  poorFacilities = 0;

  loading = true;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.apiService.getFacilities().subscribe({
      next: (data) => {
        this.facilities = data;

        this.totalFacilities = data.length;
        this.goodFacilities = data.filter(f => f.status === 'Good').length;
        this.averageFacilities = data.filter(f => f.status === 'Average').length;
        this.poorFacilities = data.filter(f => f.status === 'Poor').length;

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load facility data. Please check the API server.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });

    this.apiService.getInspections().subscribe({
      next: (data) => {
        this.inspections = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load inspection history.';
        this.cdr.markForCheck();
      }
    });
  }
}