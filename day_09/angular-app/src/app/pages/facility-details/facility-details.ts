import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ApiService } from '../../services/api';
import { Facility } from '../../models/facility.model';

@Component({
  selector: 'app-facility-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './facility-details.html',
  styleUrl: './facility-details.css'
})
export class FacilityDetails implements OnInit {

  facility: Facility | null = null;

  loading = true;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      this.errorMessage = 'Invalid facility ID.';
      this.loading = false;
      return;
    }

    this.apiService.getFacilityById(id).subscribe({
      next: (data) => {
        this.facility = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load facility details.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}