package com.myslp.customer.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "essv_vouchers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EssvVoucher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "voucher_code", length = 50, unique = true, nullable = false)
    private String voucherCode;

    @Column(name = "qr_code_data", columnDefinition = "TEXT", nullable = false)
    private String qrCodeData;

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal amount = BigDecimal.valueOf(200.00);

    @Column(name = "is_redeemed", nullable = false)
    private Boolean isRedeemed = false;

    @Column(name = "redeemed_by")
    private Long redeemedBy;

    @Column(name = "redeemed_at")
    private LocalDateTime redeemedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}