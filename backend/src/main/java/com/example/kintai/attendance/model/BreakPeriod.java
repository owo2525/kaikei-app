package com.example.kintai.attendance.model;

import java.time.OffsetDateTime;

public class BreakPeriod {
    private String id;
    private OffsetDateTime startAt;
    private OffsetDateTime endAt;

    public BreakPeriod() {
    }

    public BreakPeriod(String id, OffsetDateTime startAt) {
        this.id = id;
        this.startAt = startAt;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public OffsetDateTime getStartAt() {
        return startAt;
    }

    public void setStartAt(OffsetDateTime startAt) {
        this.startAt = startAt;
    }

    public OffsetDateTime getEndAt() {
        return endAt;
    }

    public void setEndAt(OffsetDateTime endAt) {
        this.endAt = endAt;
    }
}
