import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ApiService } from '../../services/api';
import { Facility } from '../../models/facility.model';

@Component({
  selector: 'app-facilities',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './facilities.html',
  styleUrl: './facilities.css'
})
export class Facilities implements OnInit {

  facilities: Facility[] = [];
  filteredFacilities: Facility[] = [];

  searchText = '';
  selectedStatus = 'All';
  sortBy = 'name';

  loading = true;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadFacilities();
  }

  loadFacilities(): void {
    this.apiService.getFacilities().subscribe({
      next: (data) => {
        this.facilities = data;
        this.applyFilters();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load facilities. Please check the API server.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  applyFilters(): void {
    let result = [...this.facilities];

    const search = this.searchText.toLowerCase().trim();

    if (search) {
      result = result.filter(facility =>
        facility.name.toLowerCase().includes(search) ||
        facility.location.toLowerCase().includes(search) ||
        facility.type.toLowerCase().includes(search)
      );
    }

    if (this.selectedStatus !== 'All') {
      result = result.filter(
        facility => facility.status === this.selectedStatus
      );
    }

    if (this.sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (this.sortBy === 'score-high') {
      result.sort((a, b) => b.cleanlinessScore - a.cleanlinessScore);
    } else if (this.sortBy === 'score-low') {
      result.sort((a, b) => a.cleanlinessScore - b.cleanlinessScore);
    } else if (this.sortBy === 'recent') {
      result.sort((a, b) =>
        b.lastInspection.localeCompare(a.lastInspection)
      );
    }

    this.filteredFacilities = result;
  }
}