package com.myslp.customer.dto;

import com.myslp.customer.entity.MeterReading;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class MeterReadingResponse {
    private Long id;
    private Long customerId;
    private LocalDate readingDate;
    private BigDecimal daytimeReading;
    private BigDecimal nighttimeReading;
    private BigDecimal gasReading;
    private LocalDateTime createdAt;
    private BillResponse generatedBill;

    public MeterReadingResponse(MeterReading reading) {
        this.id = reading.getId();
        this.customerId = reading.getCustomerId();
        this.readingDate = reading.getReadingDate();
        this.daytimeReading = reading.getDaytimeReading();
        this.nighttimeReading = reading.getNighttimeReading();
        this.gasReading = reading.getGasReading();
        this.createdAt = reading.getCreatedAt();
    }

    public MeterReadingResponse(MeterReading reading, BillResponse bill) {
        this(reading);
        this.generatedBill = bill;
    }
}