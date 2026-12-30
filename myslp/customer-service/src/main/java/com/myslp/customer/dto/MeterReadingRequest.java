package com.myslp.customer.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class MeterReadingRequest {
    private LocalDate readingDate;

    @NotNull(message = "Daytime reading is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Daytime reading must be non-negative")
    private BigDecimal daytimeReading;

    @NotNull(message = "Nighttime reading is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Nighttime reading must be non-negative")
    private BigDecimal nighttimeReading;

    @NotNull(message = "Gas reading is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Gas reading must be non-negative")
    private BigDecimal gasReading;
}