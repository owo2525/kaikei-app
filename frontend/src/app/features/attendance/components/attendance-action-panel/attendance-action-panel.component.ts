import { Component, EventEmitter, Input, Output } from '@angular/core';

import { AttendanceRecord } from '../../models/attendance.model';

@Component({
  selector: 'app-attendance-action-panel',
  templateUrl: './attendance-action-panel.component.html',
  styleUrls: ['./attendance-action-panel.component.scss']
})
export class AttendanceActionPanelComponent {
  @Input() todayRecord?: AttendanceRecord;
  @Input() selectedDate = '';

  @Output() selectedDateChange = new EventEmitter<string>();
  @Output() clockIn = new EventEmitter<void>();
  @Output() clockOut = new EventEmitter<string>();
  @Output() startBreak = new EventEmitter<string>();
  @Output() endBreak = new EventEmitter<string>();

  emitClockOut(): void {
    if (this.todayRecord) {
      this.clockOut.emit(this.todayRecord.id);
    }
  }

  emitStartBreak(): void {
    if (this.todayRecord) {
      this.startBreak.emit(this.todayRecord.id);
    }
  }

  emitEndBreak(): void {
    if (this.todayRecord) {
      this.endBreak.emit(this.todayRecord.id);
    }
  }
}
