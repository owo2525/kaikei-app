import { Component } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { AttendanceRecord } from '../../models/attendance.model';
import { AttendanceQuery } from '../../state/attendance.query';
import { AttendanceService } from '../../state/attendance.service';

@Component({
  selector: 'app-attendance-input-page',
  templateUrl: './attendance-input-page.component.html'
})
export class AttendanceInputPageComponent {
  selectedDate = this.toDateKey(new Date());
  private selectedDateSubject = new BehaviorSubject<string>(this.selectedDate);
  selectedDateRecord$: Observable<AttendanceRecord | undefined> = this.selectedDateSubject.pipe(
    switchMap(workDate => this.query.selectRecordByDate(workDate))
  );

  constructor(
    private attendanceService: AttendanceService,
    private query: AttendanceQuery
  ) { }

  clockIn(): void {
    this.attendanceService.clockIn(this.selectedDate);
  }

  changeSelectedDate(workDate: string): void {
    this.selectedDate = workDate;
    this.selectedDateSubject.next(workDate);
  }

  clockOut(recordId: string): void {
    this.attendanceService.clockOut(recordId);
  }

  startBreak(recordId: string): void {
    this.attendanceService.startBreak(recordId);
  }

  endBreak(recordId: string): void {
    this.attendanceService.endBreak(recordId);
  }

  private toDateKey(date: Date): string {
    return `${date.getFullYear()}-${this.pad(date.getMonth() + 1)}-${this.pad(date.getDate())}`;
  }

  private pad(value: number): string {
    return value < 10 ? `0${value}` : `${value}`;
  }
}
