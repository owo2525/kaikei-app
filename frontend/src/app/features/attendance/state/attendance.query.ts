import { Injectable } from '@angular/core';
import { Query } from '@datorama/akita';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { AttendanceRecord, AttendanceSummary } from '../models/attendance.model';
import { AttendanceState, AttendanceStore } from './attendance.store';

@Injectable({ providedIn: 'root' })
export class AttendanceQuery extends Query<AttendanceState> {
  records$: Observable<AttendanceRecord[]> = this.select(state => state.records).pipe(
    map(records => this.sortByWorkDateDesc(records))
  );

  todayRecord$: Observable<AttendanceRecord | undefined> = this.select(state => state.records).pipe(
    map(records => records.find(record => record.workDate === this.toDateKey(new Date())))
  );

  constructor(protected store: AttendanceStore) {
    super(store);
  }

  selectMonthlyRecords(month: string): Observable<AttendanceRecord[]> {
    return this.records$.pipe(
      map(records => records.filter(record => record.workDate.startsWith(month)))
    );
  }

  selectRecordByDate(workDate: string): Observable<AttendanceRecord | undefined> {
    return this.select(state => state.records).pipe(
      map(records => records.find(record => record.workDate === workDate))
    );
  }

  selectMonthlySummary(month: string): Observable<AttendanceSummary> {
    return this.selectMonthlyRecords(month).pipe(
      map(records => ({
        month,
        workDays: records.length,
        totalWorkMinutes: records.reduce((total, record) => total + this.calculateWorkMinutes(record), 0)
      }))
    );
  }

  getTodayRecord(): AttendanceRecord | undefined {
    return this.getValue().records.find(record => record.workDate === this.toDateKey(new Date()));
  }

  getRecordById(id: string): AttendanceRecord | undefined {
    return this.getValue().records.find(record => record.id === id);
  }

  calculateWorkMinutes(record: AttendanceRecord): number {
    if (!record.clockInAt || !record.clockOutAt) {
      return 0;
    }

    const totalMinutes = this.diffMinutes(record.clockInAt, record.clockOutAt);
    const breakMinutes = record.breaks.reduce((total, breakPeriod) => {
      if (!breakPeriod.endAt) {
        return total;
      }

      return total + this.diffMinutes(breakPeriod.startAt, breakPeriod.endAt);
    }, 0);

    return Math.max(totalMinutes - breakMinutes, 0);
  }

  formatMinutes(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const restMinutes = minutes % 60;

    return `${hours}時間${this.pad(restMinutes)}分`;
  }

  private diffMinutes(startAt: string, endAt: string): number {
    return Math.floor((new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000);
  }

  private sortByWorkDateDesc(records: AttendanceRecord[]): AttendanceRecord[] {
    return records.slice().sort((a, b) => b.workDate.localeCompare(a.workDate));
  }

  private toDateKey(date: Date): string {
    return `${date.getFullYear()}-${this.pad(date.getMonth() + 1)}-${this.pad(date.getDate())}`;
  }

  private pad(value: number): string {
    return value < 10 ? `0${value}` : `${value}`;
  }
}
