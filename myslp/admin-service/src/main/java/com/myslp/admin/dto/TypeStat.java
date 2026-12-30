package com.myslp.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TypeStat {
    private String propertyType;
    private long customers;
    private BigDecimal electricity;
    private BigDecimal gas;
    private BigDecimal billed;
}