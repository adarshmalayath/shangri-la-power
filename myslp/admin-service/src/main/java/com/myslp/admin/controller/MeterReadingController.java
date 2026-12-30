package com.myslp.admin.controller;

import com.myslp.admin.dto.MeterReadingRow;
import com.myslp.admin.entity.MeterReading;
import com.myslp.admin.entity.User;
import com.myslp.admin.repository.MeterReadingRepository;
import com.myslp.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/meter-readings")
@RequiredArgsConstructor
public class MeterReadingController {
    private final UserRepository userRepository;
    private final MeterReadingRepository meterReadingRepository;

    @GetMapping
    public List<MeterReadingRow> getReadings() {
        return meterReadingRepository.findAllByOrderByReadingDateDesc().stream().map(m -> {
            User u = userRepository.findById(m.getCustomerId()).orElse(null);
            MeterReadingRow row = new MeterReadingRow();
            row.setId(m.getId());
            row.setCustomerId(m.getCustomerId());
            row.setCustomerName(u != null ? u.getFullName() : "Unknown");
            row.setCustomerEmail(u != null ? u.getEmail() : "");
            row.setReadingDate(m.getReadingDate());
            row.setDaytimeReading(m.getDaytimeReading());
            row.setNighttimeReading(m.getNighttimeReading());
            row.setGasReading(m.getGasReading());
            return row;
        }).toList();
    }
}