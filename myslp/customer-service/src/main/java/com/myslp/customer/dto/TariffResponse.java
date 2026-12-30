package com.myslp.customer.dto;

import com.myslp.customer.entity.Tariff;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class TariffResponse {
    private Long id;
    private BigDecimal daytimeElectricityPrice;
    private BigDecimal nighttimeElectricityPrice;
    private BigDecimal gasPrice;
    private BigDecimal standingCharge;
    private LocalDate effectiveFrom;
    private Long createdBy;
    private LocalDateTime createdAt;

    public TariffResponse(Tariff tariff) {
        this.id = tariff.getId();
        this.daytimeElectricityPrice = tariff.getDaytimeElectricityPrice();
        this.nighttimeElectricityPrice = tariff.getNighttimeElectricityPrice();
        this.gasPrice = tariff.getGasPrice();
        this.standingCharge = tariff.getStandingCharge();
        this.effectiveFrom = tariff.getEffectiveFrom();
        this.createdBy = tariff.getCreatedBy();
        this.createdAt = tariff.getCreatedAt();
    }
}