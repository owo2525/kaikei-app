package com.example.kintai.attendance.model;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

public class AttendanceRecord {
    private String id;
    private LocalDate workDate;
    private OffsetDateTime clockInAt;
    private OffsetDateTime clockOutAt;
    private List<BreakPeriod> breaks = new ArrayList<>();
    private AttendanceStatus status;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public LocalDate getWorkDate() {
        return workDate;
    }

    public void setWorkDate(LocalDate workDate) {
        this.workDate = workDate;
    }

    public OffsetDateTime getClockInAt() {
        return clockInAt;
    }

    public void setClockInAt(OffsetDateTime clockInAt) {
        this.clockInAt = clockInAt;
    }

    public OffsetDateTime getClockOutAt() {
        return clockOutAt;
    }

    public void setClockOutAt(OffsetDateTime clockOutAt) {
        this.clockOutAt = clockOutAt;
    }

    public List<BreakPeriod> getBreaks() {
        return breaks;
    }

    public void setBreaks(List<BreakPeriod> breaks) {
        this.breaks = breaks;
    }

    public AttendanceStatus getStatus() {
        return status;
    }

    public void setStatus(AttendanceStatus status) {
        this.status = status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
