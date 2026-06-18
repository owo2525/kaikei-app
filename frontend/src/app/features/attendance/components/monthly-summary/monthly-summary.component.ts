import { Component, Input } from '@angular/core';

import { AttendanceSummary } from '../../models/attendance.model';

@Component({
  selector: 'app-monthly-summary',
  templateUrl: './monthly-summary.component.html',
  styleUrls: ['./monthly-summary.component.scss']
})
export class MonthlySummaryComponent {
  @Input() summary?: AttendanceSummary;
  @Input() formatMinutes: (minutes: number) => string = minutes => `${minutes}分`;
}
