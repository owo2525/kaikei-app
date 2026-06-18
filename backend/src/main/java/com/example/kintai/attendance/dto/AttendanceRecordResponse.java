package com.example.kintai.attendance.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import com.example.kintai.attendance.model.BreakPeriod;

public class AttendanceRecordResponse {
    private String id;
    private LocalDate workDate;
    private OffsetDateTime clockInAt;
    private OffsetDateTime clockOutAt;
    private List<BreakPeriod> breaks;
    private String status;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public AttendanceRecordResponse(
            String id,
            LocalDate workDate,
            OffsetDateTime clockInAt,
            OffsetDateTime clockOutAt,
            List<BreakPeriod> breaks,
            String status,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt) {
        this.id = id;
        this.workDate = workDate;
        this.clockInAt = clockInAt;
        this.clockOutAt = clockOutAt;
        this.breaks = breaks;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public String getId() {
        return id;
    }

    public LocalDate getWorkDate() {
        return workDate;
    }

    public OffsetDateTime getClockInAt() {
        return clockInAt;
    }

    public OffsetDateTime getClockOutAt() {
        return clockOutAt;
    }

    public List<BreakPeriod> getBreaks() {
        return breaks;
    }

    public String getStatus() {
        return status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }
}
