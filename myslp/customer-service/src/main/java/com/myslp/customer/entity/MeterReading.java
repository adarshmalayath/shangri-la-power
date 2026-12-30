package com.myslp.customer.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "meter_readings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MeterReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "reading_date", nullable = false)
    private LocalDate readingDate;

    @Column(name = "daytime_reading", precision = 10, scale = 2, nullable = false)
    private BigDecimal daytimeReading;

    @Column(name = "nighttime_reading", precision = 10, scale = 2, nullable = false)
    private BigDecimal nighttimeReading;

    @Column(name = "gas_reading", precision = 10, scale = 2, nullable = false)
    private BigDecimal gasReading;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}