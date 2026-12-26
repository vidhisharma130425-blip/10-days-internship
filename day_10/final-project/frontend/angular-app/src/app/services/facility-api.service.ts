import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import {
  ApiResponse,
  CreateInspectionPayload,
  Facility,
  Inspection,
} from '../models/facility.model';

@Injectable({ providedIn: 'root' })
export class FacilityApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5001/api';

  getFacilities(): Observable<Facility[]> {
    return this.http.get<ApiResponse<Facility[]>>(`${this.baseUrl}/facilities`).pipe(
      map((res) => res.data),
      catchError(this.handleError)
    );
  }

  getInspections(): Observable<Inspection[]> {
    return this.http.get<ApiResponse<Inspection[]>>(`${this.baseUrl}/inspections`).pipe(
      map((res) => res.data),
      catchError(this.handleError)
    );
  }

  createInspection(payload: CreateInspectionPayload): Observable<Inspection> {
    return this.http
      .post<ApiResponse<Inspection>>(`${this.baseUrl}/inspections`, payload)
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message =
      error.error?.error ||
      (error.status === 0
        ? 'Unable to reach the Express API at http://localhost:5001. Confirm the backend server is running.'
        : `Request failed with status ${error.status}.`);
    return throwError(() => new Error(message));
  }
}
