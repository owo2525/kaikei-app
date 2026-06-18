import { Injectable } from '@angular/core';
import { Store, StoreConfig } from '@datorama/akita';

import { AttendanceRecord } from '../models/attendance.model';

export interface AttendanceState {
  records: AttendanceRecord[];
}

export function createInitialState(): AttendanceState {
  return {
    records: []
  };
}

@Injectable({ providedIn: 'root' })
@StoreConfig({ name: 'attendance' })
export class AttendanceStore extends Store<AttendanceState> {
  constructor() {
    super(createInitialState());
  }
}
