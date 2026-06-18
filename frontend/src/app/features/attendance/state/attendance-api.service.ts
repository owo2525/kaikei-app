import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AttendanceRecord, AttendanceSummary } from '../models/attendance.model';

@Injectable({ providedIn: 'root' })
export class AttendanceApiService {
  private readonly baseUrl = '/api/attendance';

  constructor(private http: HttpClient) { }

  findAll(): Observable<AttendanceRecord[]> {
    return this.http.get<AttendanceRecord[]>(this.baseUrl);
  }

  clockIn(workDate: string): Observable<AttendanceRecord> {
    return this.http.post<AttendanceRecord>(`${this.baseUrl}/clock-in`, { workDate });
  }

  clockOut(recordId: string): Observable<AttendanceRecord> {
    return this.http.post<AttendanceRecord>(`${this.baseUrl}/${recordId}/clock-out`, {});
  }

  startBreak(recordId: string): Observable<AttendanceRecord> {
    return this.http.post<AttendanceRecord>(`${this.baseUrl}/${recordId}/breaks/start`, {});
  }

  endBreak(recordId: string): Observable<AttendanceRecord> {
    return this.http.post<AttendanceRecord>(`${this.baseUrl}/${recordId}/breaks/end`, {});
  }

  remove(recordId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${recordId}`);
  }

  getMonthlySummary(month: string): Observable<AttendanceSummary> {
    return this.http.get<AttendanceSummary>(`${this.baseUrl}/monthly-summary`, {
      params: { month }
    });
  }
}
