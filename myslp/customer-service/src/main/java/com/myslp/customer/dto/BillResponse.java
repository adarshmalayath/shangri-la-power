package com.myslp.customer.dto;

import com.myslp.customer.entity.Bill;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class BillResponse {
    private Long id;
    private Long customerId;
    private LocalDate billDate;
    private LocalDate periodStartDate;
    private LocalDate periodEndDate;
    private Integer daysInPeriod;
    private BigDecimal daytimeUsage;
    private BigDecimal nighttimeUsage;
    private BigDecimal gasUsage;
    private BigDecimal daytimeCharge;
    private BigDecimal nighttimeCharge;
    private BigDecimal gasCharge;
    private BigDecimal standingChargeTotal;
    private BigDecimal totalAmount;
    private Bill.BillStatus status;
    private Long tariffId;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;

    public BillResponse(Bill bill) {
        this.id = bill.getId();
        this.customerId = bill.getCustomerId();
        this.billDate = bill.getBillDate();
        this.periodStartDate = bill.getPeriodStartDate();
        this.periodEndDate = bill.getPeriodEndDate();
        this.daysInPeriod = bill.getDaysInPeriod();
        this.daytimeUsage = bill.getDaytimeUsage();
        this.nighttimeUsage = bill.getNighttimeUsage();
        this.gasUsage = bill.getGasUsage();
        this.daytimeCharge = bill.getDaytimeCharge();
        this.nighttimeCharge = bill.getNighttimeCharge();
        this.gasCharge = bill.getGasCharge();
        this.standingChargeTotal = bill.getStandingChargeTotal();
        this.totalAmount = bill.getTotalAmount();
        this.status = bill.getStatus();
        this.tariffId = bill.getTariffId();
        this.createdAt = bill.getCreatedAt();
        this.paidAt = bill.getPaidAt();
    }
}