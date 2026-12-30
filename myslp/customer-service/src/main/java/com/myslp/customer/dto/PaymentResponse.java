package com.myslp.customer.dto;

import com.myslp.customer.entity.Payment;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class PaymentResponse {
    private Long id;
    private Long customerId;
    private Long billId;
    private BigDecimal amount;
    private Payment.PaymentType paymentType;
    private Payment.PaymentMethod paymentMethod;
    private String voucherCode;
    private Payment.PaymentStatus status;
    private LocalDateTime createdAt;

    public PaymentResponse(Payment payment) {
        this.id = payment.getId();
        this.customerId = payment.getCustomerId();
        this.billId = payment.getBillId();
        this.amount = payment.getAmount();
        this.paymentType = payment.getPaymentType();
        this.paymentMethod = payment.getPaymentMethod();
        this.voucherCode = payment.getVoucherCode();
        this.status = payment.getStatus();
        this.createdAt = payment.getCreatedAt();
    }
}