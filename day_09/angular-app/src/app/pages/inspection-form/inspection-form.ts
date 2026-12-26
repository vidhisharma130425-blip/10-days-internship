import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ApiService } from '../../services/api';
import { Facility } from '../../models/facility.model';
import { Inspection } from '../../models/inspection.model';

@Component({
  selector: 'app-inspection-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inspection-form.html',
  styleUrl: './inspection-form.css'
})
export class InspectionForm implements OnInit {

  facilities: Facility[] = [];

  facilityId = 0;
  inspectorName = '';
  inspectionDate = new Date().toISOString().split('T')[0];
  cleanlinessScore = 5;
  remarks = '';

  loading = true;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.apiService.getFacilities().subscribe({
      next: (data) => {
        this.facilities = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load facilities.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  submitInspection(): void {
    this.successMessage = '';
    this.errorMessage = '';

    const selectedFacility = this.facilities.find(
      facility => facility.id === Number(this.facilityId)
    );

    if (!selectedFacility) {
      this.errorMessage = 'Please select a facility.';
      return;
    }

    let status: Inspection['status'];

    if (this.cleanlinessScore >= 8) {
      status = 'Passed';
    } else if (this.cleanlinessScore >= 5) {
      status = 'Needs Improvement';
    } else {
      status = 'Failed';
    }

    const inspection: Omit<Inspection, 'id'> = {
      facilityId: selectedFacility.id,
      facilityName: selectedFacility.name,
      inspectorName: this.inspectorName,
      inspectionDate: this.inspectionDate,
      cleanlinessScore: Number(this.cleanlinessScore),
      remarks: this.remarks,
      status
    };

    this.submitting = true;

    this.apiService.addInspection(inspection).subscribe({
      next: (response) => {
        this.successMessage = response.message;

        this.facilityId = 0;
        this.inspectorName = '';
        this.inspectionDate = new Date().toISOString().split('T')[0];
        this.cleanlinessScore = 5;
        this.remarks = '';

        this.submitting = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to submit inspection. Please try again.';
        this.submitting = false;
        this.cdr.markForCheck();
      }
    });
  }
}