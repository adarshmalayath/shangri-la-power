package com.myslp.admin.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class MeterReadingRow {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private LocalDate readingDate;
    private BigDecimal daytimeReading;
    private BigDecimal nighttimeReading;
    private BigDecimal gasReading;
}
