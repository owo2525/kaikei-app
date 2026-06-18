export type AttendanceStatus = 'not_started' | 'working' | 'on_break' | 'finished';

export interface BreakPeriod {
  id: string;
  startAt: string;
  endAt?: string;
}

export interface AttendanceRecord {
  id: string;
  workDate: string;
  clockInAt?: string;
  clockOutAt?: string;
  breaks: BreakPeriod[];
  status: AttendanceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceSummary {
  month: string;
  totalWorkMinutes: number;
  workDays: number;
}
