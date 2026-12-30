package com.myslp.admin.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class Statistics {
    private long customers;
    private long meterReadings;
    private long bills;
    private long unpaidBills;
    private BigDecimal totalBilled;
    private BigDecimal totalPaid;
    private BigDecimal outstanding;
    private long customersWithOutstanding;
    private BigDecimal totalCredit;
    private BigDecimal voucherCredit;
    private BigDecimal avgElectricityPerDay;
    private BigDecimal avgGasPerDay;
    private List<MonthStat> byMonth;
    private List<BandStat> byBand;
    private List<TypeStat> byPropertyType;
}