import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Facility } from '../models/facility.model';
import { Inspection } from '../models/inspection.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // Get all facilities
  getFacilities(): Observable<Facility[]> {
    return this.http.get<Facility[]>(`${this.baseUrl}/facilities`);
  }

  // Get facility by ID
  getFacilityById(id: number): Observable<Facility> {
    return this.http.get<Facility>(`${this.baseUrl}/facilities/${id}`);
  }

  // Get inspection history
  getInspections(): Observable<Inspection[]> {
    return this.http.get<Inspection[]>(`${this.baseUrl}/inspections`);
  }

  // Add a new inspection
  addInspection(
    inspection: Omit<Inspection, 'id'>
  ): Observable<{ message: string; inspection: Inspection }> {
    return this.http.post<{ message: string; inspection: Inspection }>(
      `${this.baseUrl}/inspections`,
      inspection
    );
  }
}