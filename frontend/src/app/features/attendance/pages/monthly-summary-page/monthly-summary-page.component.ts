import { Component } from '@angular/core';
import { Observable } from 'rxjs';

import { AttendanceRecord, AttendanceSummary } from '../../models/attendance.model';
import { AttendanceQuery } from '../../state/attendance.query';
import { AttendanceService } from '../../state/attendance.service';

@Component({
  selector: 'app-monthly-summary-page',
  templateUrl: './monthly-summary-page.component.html',
  styleUrls: ['./monthly-summary-page.component.scss']
})
export class MonthlySummaryPageComponent {
  selectedMonth = this.toMonthKey(new Date());
  summary$: Observable<AttendanceSummary> = this.query.selectMonthlySummary(this.selectedMonth);
  monthlyRecords$: Observable<AttendanceRecord[]> = this.query.selectMonthlyRecords(this.selectedMonth);
  calculateWorkMinutes = this.query.calculateWorkMinutes.bind(this.query);
  formatMinutes = this.query.formatMinutes.bind(this.query);

  constructor(
    private attendanceService: AttendanceService,
    private query: AttendanceQuery
  ) { }

  changeMonth(month: string): void {
    this.selectedMonth = month;
    this.summary$ = this.query.selectMonthlySummary(month);
    this.monthlyRecords$ = this.query.selectMonthlyRecords(month);
  }

  remove(recordId: string): void {
    this.attendanceService.remove(recordId);
  }

  private toMonthKey(date: Date): string {
    return `${date.getFullYear()}-${this.pad(date.getMonth() + 1)}`;
  }

  private pad(value: number): string {
    return value < 10 ? `0${value}` : `${value}`;
  }
}
