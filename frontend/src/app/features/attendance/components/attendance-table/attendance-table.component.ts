import { Component, EventEmitter, Input, Output } from '@angular/core';

import { AttendanceRecord } from '../../models/attendance.model';

@Component({
  selector: 'app-attendance-table',
  templateUrl: './attendance-table.component.html',
  styleUrls: ['./attendance-table.component.scss']
})
export class AttendanceTableComponent {
  @Input() records: AttendanceRecord[] = [];
  @Input() formatMinutes: (minutes: number) => string = minutes => `${minutes}分`;
  @Input() calculateWorkMinutes: (record: AttendanceRecord) => number = () => 0;

  @Output() remove = new EventEmitter<string>();

  trackById(index: number, record: AttendanceRecord): string {
    return record.id;
  }
}
