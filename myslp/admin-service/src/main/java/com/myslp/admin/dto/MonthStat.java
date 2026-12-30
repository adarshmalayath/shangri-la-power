package com.myslp.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MonthStat {
    private String month;      // "2026-10"
    private BigDecimal day;
    private BigDecimal night;
    private BigDecimal gas;
}