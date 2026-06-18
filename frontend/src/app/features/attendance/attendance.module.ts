import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AttendanceActionPanelComponent } from './components/attendance-action-panel/attendance-action-panel.component';
import { AttendanceTableComponent } from './components/attendance-table/attendance-table.component';
import { MonthlySummaryComponent } from './components/monthly-summary/monthly-summary.component';
import { AttendanceInputPageComponent } from './pages/attendance-input-page/attendance-input-page.component';
import { AttendanceListPageComponent } from './pages/attendance-list-page/attendance-list-page.component';
import { MonthlySummaryPageComponent } from './pages/monthly-summary-page/monthly-summary-page.component';

const routes: Routes = [
  { path: 'attendance/input', component: AttendanceInputPageComponent },
  { path: 'attendance/list', component: AttendanceListPageComponent },
  { path: 'attendance/monthly-summary', component: MonthlySummaryPageComponent }
];

@NgModule({
  declarations: [
    AttendanceInputPageComponent,
    AttendanceListPageComponent,
    MonthlySummaryPageComponent,
    AttendanceActionPanelComponent,
    AttendanceTableComponent,
    MonthlySummaryComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class AttendanceModule { }
