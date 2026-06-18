package com.example.kintai.attendance.dto;

import java.time.LocalDate;

import javax.validation.constraints.NotNull;

public class ClockInRequest {
    @NotNull
    private LocalDate workDate;

    public LocalDate getWorkDate() {
        return workDate;
    }

    public void setWorkDate(LocalDate workDate) {
        this.workDate = workDate;
    }
}
