package com.myslp.admin.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name="payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name="customer_id")
    private Long customerId;

    @Column(name="bill_id")
    private Long billId;

    @Column(name="amount")
    private BigDecimal amount;

    @Column(name="payment_type")
    private String paymentType;

    @Column(name="payment_method")
    private String paymentMethod;

    @Column(name="voucher_code")
    private String voucherCode;

    @Column(name="status")
    private String status;

    @Column(name="created_at")
    private LocalDateTime createdAt;
}
