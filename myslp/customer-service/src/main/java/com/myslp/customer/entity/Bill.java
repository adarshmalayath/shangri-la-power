package com.myslp.customer.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bills")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "bill_date", nullable = false)
    private LocalDate billDate;

    @Column(name = "period_start_date", nullable = false)
    private LocalDate periodStartDate;

    @Column(name = "period_end_date", nullable = false)
    private LocalDate periodEndDate;

    @Column(name = "days_in_period", nullable = false)
    private Integer daysInPeriod;

    @Column(name = "daytime_usage", precision = 10, scale = 2, nullable = false)
    private BigDecimal daytimeUsage = BigDecimal.ZERO;

    @Column(name = "nighttime_usage", precision = 10, scale = 2, nullable = false)
    private BigDecimal nighttimeUsage = BigDecimal.ZERO;

    @Column(name = "gas_usage", precision = 10, scale = 2, nullable = false)
    private BigDecimal gasUsage = BigDecimal.ZERO;

    @Column(name = "daytime_charge", precision = 10, scale = 2, nullable = false)
    private BigDecimal daytimeCharge = BigDecimal.ZERO;

    @Column(name = "nighttime_charge", precision = 10, scale = 2, nullable = false)
    private BigDecimal nighttimeCharge = BigDecimal.ZERO;

    @Column(name = "gas_charge", precision = 10, scale = 2, nullable = false)
    private BigDecimal gasCharge = BigDecimal.ZERO;

    @Column(name = "standing_charge_total", precision = 10, scale = 2, nullable = false)
    private BigDecimal standingChargeTotal = BigDecimal.ZERO;

    @Column(name = "total_amount", precision = 10, scale = 2, nullable = false)
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BillStatus status = BillStatus.UNPAID;

    @Column(name = "tariff_id", nullable = false)
    private Long tariffId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    public enum BillStatus {
        UNPAID, PAID, PARTIAL
    }
}