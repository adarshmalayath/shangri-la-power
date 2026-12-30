package com.myslp.admin.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class PaymentRow {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private Long billId;
    private BigDecimal amount;
    private String paymentType;
    private String paymentMethod;
    private String voucherCode;
    private String status;
    private LocalDateTime createdAt;
}
