package com.myslp.admin.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name="meter_readings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MeterReading {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name="customer_id")
    private Long customerId;

    @Column(name = "reading_date")
    private LocalDate readingDate;

    @Column(name = "daytime_reading")
    private BigDecimal daytimeReading;

    @Column(name = "nighttime_reading")
    private BigDecimal nighttimeReading;

    @Column(name = "gas_reading")
    private BigDecimal gasReading;

    @Column(name = "created_at")
    private LocalDateTime createdAt;
}
