import { Component } from '@angular/core';
import { Observable } from 'rxjs';

import { AttendanceRecord } from '../../models/attendance.model';
import { AttendanceQuery } from '../../state/attendance.query';
import { AttendanceService } from '../../state/attendance.service';

@Component({
  selector: 'app-attendance-list-page',
  templateUrl: './attendance-list-page.component.html'
})
export class AttendanceListPageComponent {
  records$: Observable<AttendanceRecord[]> = this.query.records$;
  calculateWorkMinutes = this.query.calculateWorkMinutes.bind(this.query);
  formatMinutes = this.query.formatMinutes.bind(this.query);

  constructor(
    private attendanceService: AttendanceService,
    private query: AttendanceQuery
  ) { }

  remove(recordId: string): void {
    this.attendanceService.remove(recordId);
  }
}
