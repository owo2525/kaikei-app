package com.example.kintai.attendance.repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

import org.springframework.stereotype.Repository;

import com.example.kintai.attendance.model.AttendanceRecord;

@Repository
public class AttendanceRepository {
    private final ConcurrentMap<String, AttendanceRecord> records = new ConcurrentHashMap<>();

    public List<AttendanceRecord> findAll() {
        return new ArrayList<>(records.values());
    }

    public Optional<AttendanceRecord> findById(String id) {
        return Optional.ofNullable(records.get(id));
    }

    public Optional<AttendanceRecord> findByWorkDate(String workDate) {
        return records.values().stream()
                .filter(record -> record.getWorkDate().toString().equals(workDate))
                .findFirst();
    }

    public AttendanceRecord save(AttendanceRecord record) {
        records.put(record.getId(), record);
        return record;
    }

    public void deleteById(String id) {
        records.remove(id);
    }
}
