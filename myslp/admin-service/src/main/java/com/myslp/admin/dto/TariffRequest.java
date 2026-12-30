package com.myslp.admin.dto;

import lombok.Data;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TariffRequest {
    @NotNull
    private BigDecimal daytimeElectricityPrice;
    @NotNull private BigDecimal nighttimeElectricityPrice;
    @NotNull private BigDecimal gasPrice;
    private BigDecimal standingCharge;   // optional, defaults to 0
    @NotNull private LocalDate effectiveFrom;
}
