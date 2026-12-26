import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ApiService } from '../../services/api';
import { Inspection } from '../../models/inspection.model';

@Component({
  selector: 'app-inspection-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inspection-history.html',
  styleUrl: './inspection-history.css'
})
export class InspectionHistory implements OnInit {

  inspections: Inspection[] = [];

  loading = true;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadInspections();
  }

  loadInspections(): void {
    this.apiService.getInspections().subscribe({
      next: (data) => {
        this.inspections = data.sort((a, b) =>
          b.inspectionDate.localeCompare(a.inspectionDate)
        );

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load inspection history.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}