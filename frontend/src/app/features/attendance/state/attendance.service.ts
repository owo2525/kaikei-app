import { Injectable } from '@angular/core';
import { Subscription } from 'rxjs';
import { skip } from 'rxjs/operators';

import { AttendanceRecord } from '../models/attendance.model';
import { AttendanceApiService } from './attendance-api.service';
import { AttendanceQuery } from './attendance.query';
import { AttendanceState, AttendanceStore } from './attendance.store';

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private readonly storageKey = 'attendance-state';
  private readonly storageSubscription: Subscription;

  constructor(
    private store: AttendanceStore,
    private query: AttendanceQuery,
    private api: AttendanceApiService
  ) {
    this.restoreFromStorage();
    this.loadRecords();
    this.storageSubscription = this.query.select().pipe(skip(1)).subscribe(state => {
      localStorage.setItem(this.storageKey, JSON.stringify(state));
    });
  }

  clockIn(workDate: string = this.toDateKey(new Date())): void {
    this.api.clockIn(workDate).subscribe(record => this.upsertRecord(record));
  }

  clockOut(recordId: string): void {
    this.api.clockOut(recordId).subscribe(record => this.upsertRecord(record));
  }

  startBreak(recordId: string): void {
    this.api.startBreak(recordId).subscribe(record => this.upsertRecord(record));
  }

  endBreak(recordId: string): void {
    this.api.endBreak(recordId).subscribe(record => this.upsertRecord(record));
  }

  remove(recordId: string): void {
    this.api.remove(recordId).subscribe(() => {
      this.updateRecords(records => records.filter(record => record.id !== recordId));
    });
  }

  private loadRecords(): void {
    this.api.findAll().subscribe(records => {
      this.store.update({ records });
    });
  }

  private restoreFromStorage(): void {
    const rawState = localStorage.getItem(this.storageKey);

    if (!rawState) {
      return;
    }

    try {
      const state = JSON.parse(rawState) as AttendanceState;
      this.store.update({
        records: Array.isArray(state.records) ? state.records : []
      });
    } catch (error) {
      localStorage.removeItem(this.storageKey);
      console.error(error);
      
    }
  }

  private upsertRecord(nextRecord: AttendanceRecord): void {
    const exists = this.query.getValue().records.some(record => record.id === nextRecord.id);

    this.updateRecords(records => (
      exists
        ? records.map(record => record.id === nextRecord.id ? nextRecord : record)
        : records.concat(nextRecord)
    ));
  }

  private updateRecords(updater: (records: AttendanceRecord[]) => AttendanceRecord[]): void {
    const records = updater(this.query.getValue().records);
    this.store.update({ records });
  }

  private toDateKey(date: Date): string {
    return `${date.getFullYear()}-${this.pad(date.getMonth() + 1)}-${this.pad(date.getDate())}`;
  }

  private pad(value: number): string {
    return value < 10 ? `0${value}` : `${value}`;
  }
}
