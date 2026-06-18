package com.example.kintai.attendance.controller;

import java.util.List;

import javax.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.kintai.attendance.dto.AttendanceRecordResponse;
import com.example.kintai.attendance.dto.ClockInRequest;
import com.example.kintai.attendance.dto.MonthlySummaryResponse;
import com.example.kintai.attendance.service.AttendanceService;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:4200")
public class AttendanceController {
    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @GetMapping
    public List<AttendanceRecordResponse> findAll() {
        return attendanceService.findAll();
    }

    @GetMapping("/monthly-summary")
    public MonthlySummaryResponse getMonthlySummary(@RequestParam String month) {
        return attendanceService.getMonthlySummary(month);
    }

    @PostMapping("/clock-in")
    @ResponseStatus(HttpStatus.CREATED)
    public AttendanceRecordResponse clockIn(@Valid @RequestBody ClockInRequest request) {
        return attendanceService.clockIn(request.getWorkDate());
    }

    @PostMapping("/{recordId}/clock-out")
    public AttendanceRecordResponse clockOut(@PathVariable String recordId) {
        return attendanceService.clockOut(recordId);
    }

    @PostMapping("/{recordId}/breaks/start")
    public AttendanceRecordResponse startBreak(@PathVariable String recordId) {
        return attendanceService.startBreak(recordId);
    }

    @PostMapping("/{recordId}/breaks/end")
    public AttendanceRecordResponse endBreak(@PathVariable String recordId) {
        return attendanceService.endBreak(recordId);
    }

    @DeleteMapping("/{recordId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String recordId) {
        attendanceService.delete(recordId);
    }
}
