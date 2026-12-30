package com.myslp.admin.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class BillRow {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private LocalDate periodStartDate;
    private LocalDate periodEndDate;
    private Integer daysInPeriod;
    private BigDecimal daytimeUsage;
    private BigDecimal nighttimeUsage;
    private BigDecimal gasUsage;
    private BigDecimal totalAmount;
    private String status;
}
