package com.myslp.admin.controller;

import com.myslp.admin.dto.PaymentRow;
import com.myslp.admin.entity.Payment;
import com.myslp.admin.entity.User;
import com.myslp.admin.repository.PaymentRepository;
import com.myslp.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;

    @GetMapping
    public List<PaymentRow> getPayments() {
        return paymentRepository.findAllByOrderByCreatedAtDesc().stream().map(p -> {
            User u = userRepository.findById(p.getCustomerId()).orElse(null);
            PaymentRow row = new PaymentRow();
            row.setId(p.getId());
            row.setCustomerId(p.getCustomerId());
            row.setCreatedAt(p.getCreatedAt());
            row.setCustomerName(u != null ? u.getFullName() : "Unknown");
            row.setCustomerEmail(u != null ? u.getEmail() : "");
            row.setBillId(p.getBillId());
            row.setAmount(p.getAmount());
            row.setPaymentType(p.getPaymentType());
            row.setPaymentMethod(p.getPaymentMethod());
            row.setVoucherCode(p.getVoucherCode());
            row.setStatus(p.getStatus());
            row.setCreatedAt(p.getCreatedAt());   // you already have this
            return row;
        }).toList();
    }

}
