package com.myslp.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class CustomerSummary {
    private Long id;
    private String fullName;
    private String email;
    private String postcode;
    private String councilTaxBand;
    private String propertyType;
    private BigDecimal energyCredit;
    private int billCount;
    private BigDecimal unpaidTotal;
}
