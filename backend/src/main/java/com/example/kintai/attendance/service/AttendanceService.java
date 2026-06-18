package com.example.kintai.attendance.service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.kintai.attendance.dto.AttendanceRecordResponse;
import com.example.kintai.attendance.dto.MonthlySummaryResponse;
import com.example.kintai.attendance.model.AttendanceRecord;
import com.example.kintai.attendance.model.AttendanceStatus;
import com.example.kintai.attendance.model.BreakPeriod;
import com.example.kintai.attendance.repository.AttendanceRepository;

@Service
public class AttendanceService {
    private final AttendanceRepository repository;

    public AttendanceService(AttendanceRepository repository) {
        this.repository = repository;
    }

    public List<AttendanceRecordResponse> findAll() {
        return repository.findAll().stream()
                .sorted(Comparator.comparing(AttendanceRecord::getWorkDate).reversed())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public AttendanceRecordResponse clockIn(LocalDate workDate) {
        repository.findByWorkDate(workDate.toString()).ifPresent(record -> {
            throw new IllegalStateException("指定日の勤怠はすでに登録されています。");
        });

        OffsetDateTime now = OffsetDateTime.now();
        AttendanceRecord record = new AttendanceRecord();
        record.setId(createId());
        record.setWorkDate(workDate);
        record.setClockInAt(now);
        record.setStatus(AttendanceStatus.WORKING);
        record.setCreatedAt(now);
        record.setUpdatedAt(now);

        return toResponse(repository.save(record));
    }

    public AttendanceRecordResponse clockOut(String recordId) {
        AttendanceRecord record = findRecord(recordId);

        if (record.getStatus() == AttendanceStatus.FINISHED) {
            return toResponse(record);
        }

        OffsetDateTime now = OffsetDateTime.now();
        record.getBreaks().forEach(breakPeriod -> {
            if (breakPeriod.getEndAt() == null) {
                breakPeriod.setEndAt(now);
            }
        });
        record.setClockOutAt(now);
        record.setStatus(AttendanceStatus.FINISHED);
        record.setUpdatedAt(now);

        return toResponse(repository.save(record));
    }

    public AttendanceRecordResponse startBreak(String recordId) {
        AttendanceRecord record = findRecord(recordId);

        if (record.getStatus() != AttendanceStatus.WORKING) {
            throw new IllegalStateException("勤務中の勤怠のみ休憩を開始できます。");
        }

        OffsetDateTime now = OffsetDateTime.now();
        record.getBreaks().add(new BreakPeriod(createId(), now));
        record.setStatus(AttendanceStatus.ON_BREAK);
        record.setUpdatedAt(now);

        return toResponse(repository.save(record));
    }

    public AttendanceRecordResponse endBreak(String recordId) {
        AttendanceRecord record = findRecord(recordId);

        if (record.getStatus() != AttendanceStatus.ON_BREAK) {
            throw new IllegalStateException("休憩中の勤怠のみ休憩を終了できます。");
        }

        OffsetDateTime now = OffsetDateTime.now();
        record.getBreaks().stream()
                .filter(breakPeriod -> breakPeriod.getEndAt() == null)
                .reduce((first, second) -> second)
                .ifPresent(breakPeriod -> breakPeriod.setEndAt(now));
        record.setStatus(AttendanceStatus.WORKING);
        record.setUpdatedAt(now);

        return toResponse(repository.save(record));
    }

    public void delete(String recordId) {
        repository.deleteById(recordId);
    }

    public MonthlySummaryResponse getMonthlySummary(String month) {
        YearMonth targetMonth = YearMonth.parse(month);
        List<AttendanceRecord> monthlyRecords = repository.findAll().stream()
                .filter(record -> YearMonth.from(record.getWorkDate()).equals(targetMonth))
                .collect(Collectors.toList());

        long totalWorkMinutes = monthlyRecords.stream()
                .mapToLong(this::calculateWorkMinutes)
                .sum();

        return new MonthlySummaryResponse(month, totalWorkMinutes, monthlyRecords.size());
    }

    private AttendanceRecord findRecord(String recordId) {
        return repository.findById(recordId)
                .orElseThrow(() -> new IllegalArgumentException("勤怠が見つかりません。"));
    }

    private long calculateWorkMinutes(AttendanceRecord record) {
        if (record.getClockInAt() == null || record.getClockOutAt() == null) {
            return 0;
        }

        long totalMinutes = Duration.between(record.getClockInAt(), record.getClockOutAt()).toMinutes();
        long breakMinutes = record.getBreaks().stream()
                .filter(breakPeriod -> breakPeriod.getEndAt() != null)
                .mapToLong(breakPeriod -> Duration.between(breakPeriod.getStartAt(), breakPeriod.getEndAt()).toMinutes())
                .sum();

        return Math.max(totalMinutes - breakMinutes, 0);
    }

    private AttendanceRecordResponse toResponse(AttendanceRecord record) {
        return new AttendanceRecordResponse(
                record.getId(),
                record.getWorkDate(),
                record.getClockInAt(),
                record.getClockOutAt(),
                record.getBreaks(),
                toClientStatus(record.getStatus()),
                record.getCreatedAt(),
                record.getUpdatedAt());
    }

    private String toClientStatus(AttendanceStatus status) {
        if (status == AttendanceStatus.WORKING) {
            return "working";
        }
        if (status == AttendanceStatus.ON_BREAK) {
            return "on_break";
        }
        if (status == AttendanceStatus.FINISHED) {
            return "finished";
        }
        return "not_started";
    }

    private String createId() {
        return UUID.randomUUID().toString();
    }
}
