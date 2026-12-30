package com.myslp.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BandStat {
    private String band;
    private BigDecimal electricity;
    private BigDecimal gas;
}