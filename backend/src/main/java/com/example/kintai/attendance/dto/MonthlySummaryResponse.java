package com.example.kintai.attendance.dto;

public class MonthlySummaryResponse {
    private String month;
    private long totalWorkMinutes;
    private long workDays;

    public MonthlySummaryResponse(String month, long totalWorkMinutes, long workDays) {
        this.month = month;
        this.totalWorkMinutes = totalWorkMinutes;
        this.workDays = workDays;
    }

    public String getMonth() {
        return month;
    }

    public long getTotalWorkMinutes() {
        return totalWorkMinutes;
    }

    public long getWorkDays() {
        return workDays;
    }
}
