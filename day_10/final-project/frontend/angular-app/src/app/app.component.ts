import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Facility, Inspection } from './models/facility.model';
import { FacilityApiService } from './services/facility-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  private readonly api = inject(FacilityApiService);
  private readonly fb = inject(FormBuilder);

  readonly facilities = signal<Facility[]>([]);
  readonly inspections = signal<Inspection[]>([]);
  readonly loading = signal<boolean>(true);
  readonly submitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly scoreValue = signal<number>(8);

  readonly predictedStatus = computed(() => {
    const score = this.scoreValue();
    if (!Number.isInteger(score) || score < 1 || score > 10) return null;
    if (score >= 8) return 'Passed';
    if (score >= 5) return 'Needs Improvement';
    return 'Failed';
  });

  readonly inspectionForm = this.fb.nonNullable.group({
    facility_id: ['', [Validators.required]],
    inspector_name: ['', [Validators.required, Validators.maxLength(100)]],
    inspection_date: [this.getTodayDate(), [Validators.required]],
    cleanliness_score: [
      8,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(10),
        Validators.pattern(/^\d+$/),
      ],
    ],
    remarks: ['', [Validators.maxLength(1000)]],
  });

  ngOnInit(): void {
    this.inspectionForm.controls.cleanliness_score.valueChanges.subscribe((value) => {
      this.scoreValue.set(Number(value));
    });
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      facilities: this.api.getFacilities(),
      inspections: this.api.getInspections(),
    }).subscribe({
      next: ({ facilities, inspections }) => {
        this.facilities.set(facilities);
        this.inspections.set(inspections);
        const currentSelection = this.inspectionForm.controls.facility_id.value;
        if (
          facilities.length > 0 &&
          (!currentSelection || !facilities.some((f) => String(f.id) === currentSelection))
        ) {
          this.inspectionForm.controls.facility_id.setValue(String(facilities[0].id));
        }
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message);
        this.loading.set(false);
      },
    });
  }

  onSubmit(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (this.inspectionForm.invalid) {
      this.inspectionForm.markAllAsTouched();
      return;
    }

    const raw = this.inspectionForm.getRawValue();
    this.submitting.set(true);

    this.api
      .createInspection({
        facility_id: Number(raw.facility_id),
        inspector_name: raw.inspector_name.trim(),
        inspection_date: raw.inspection_date,
        cleanliness_score: Number(raw.cleanliness_score),
        remarks: raw.remarks.trim(),
      })
      .subscribe({
        next: (created) => {
          this.successMessage.set(
            `Inspection saved for "${created.facility_name}" — Status: ${created.status}. Facility cleanliness updated.`
          );
          this.inspectionForm.patchValue({
            inspector_name: '',
            inspection_date: this.getTodayDate(),
            cleanliness_score: 8,
            remarks: '',
          });
          this.scoreValue.set(8);
          this.inspectionForm.markAsUntouched();
          this.submitting.set(false);
          this.loadData();
        },
        error: (err: Error) => {
          this.errorMessage.set(err.message);
          this.submitting.set(false);
        },
      });
  }

  getBadgeClass(value: string): string {
    if (value === 'Good' || value === 'Passed') return 'badge badge--success';
    if (value === 'Average' || value === 'Needs Improvement') return 'badge badge--warning';
    if (value === 'Poor' || value === 'Failed') return 'badge badge--danger';
    return 'badge badge--neutral';
  }

  formatDate(value: string | null): string {
    if (!value) return 'Not inspected';
    const parts = value.slice(0, 10).split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return value;
    const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }

  private getTodayDate(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
