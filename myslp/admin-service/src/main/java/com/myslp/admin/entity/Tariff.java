package com.myslp.admin.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "tariffs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Tariff {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "daytime_electricity_price", precision = 10, scale = 4, nullable = false)
    private BigDecimal daytimeElectricityPrice;

    @Column(name = "nighttime_electricity_price", precision = 10, scale = 4, nullable = false)
    private BigDecimal nighttimeElectricityPrice;

    @Column(name = "gas_price", precision = 10, scale = 4, nullable = false)
    private BigDecimal gasPrice;

    @Builder.Default
    @Column(name = "standing_charge", precision = 10, scale = 4, nullable = false)
    private BigDecimal standingCharge = BigDecimal.ZERO;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "created_by", nullable = false)
    private Long createdBy;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}