package com.myslp.customer.controller;

import com.myslp.customer.dto.*;
import com.myslp.customer.service.CustomerService;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping("/meter-readings")
    public ResponseEntity<?> submitMeterReading(
            @RequestHeader("X-User-Id") Long customerId,
            @Valid @RequestBody MeterReadingRequest request) {
        try {
            MeterReadingResponse response = customerService.submitMeterReading(customerId, request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/meter-readings")
    public ResponseEntity<List<MeterReadingResponse>> getMeterReadings(
            @RequestHeader("X-User-Id") Long customerId) {
        List<MeterReadingResponse> readings = customerService.getMeterReadings(customerId);
        return ResponseEntity.ok(readings);
    }

    @GetMapping("/bills/latest-unpaid")
    public ResponseEntity<?> getLatestUnpaidBill(
            @RequestHeader("X-User-Id") Long customerId) {
        BillResponse bill = customerService.getLatestUnpaidBill(customerId);
        if (bill == null) {
            return ResponseEntity.ok().body(new MessageResponse("No unpaid bills"));
        }
        return ResponseEntity.ok(bill);
    }

    @GetMapping("/bills")
    public ResponseEntity<List<BillResponse>> getAllBills(
            @RequestHeader("X-User-Id") Long customerId) {
        List<BillResponse> bills = customerService.getAllBills(customerId);
        return ResponseEntity.ok(bills);
    }

    @PostMapping("/bills/{billId}/pay")
    public ResponseEntity<?> payBill(
            @RequestHeader("X-User-Id") Long customerId,
            @PathVariable Long billId) {
        try {
            PaymentResponse response = customerService.payBill(customerId, billId);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @PostMapping("/vouchers/redeem")
    public ResponseEntity<?> redeemVoucher(
            @RequestHeader("X-User-Id") Long customerId,
            @RequestBody VoucherRedemptionRequest request) {
        try {
            PaymentResponse response = customerService.redeemVoucher(customerId, request.getVoucherCode());
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentResponse>> getPaymentHistory(
            @RequestHeader("X-User-Id") Long customerId) {
        List<PaymentResponse> payments = customerService.getPaymentHistory(customerId);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/tariff/current")
    public ResponseEntity<TariffResponse> getCurrentTariff() {
        TariffResponse tariff = customerService.getCurrentTariff();
        return ResponseEntity.ok(tariff);
    }

    public static class ErrorResponse {
        private String error;
        public ErrorResponse(String error) { this.error = error; }
        public String getError() { return error; }
        public void setError(String error) { this.error = error; }
    }

    public static class MessageResponse {
        private String message;
        public MessageResponse(String message) { this.message = message; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class VoucherRedemptionRequest {
        private String voucherCode;
        public String getVoucherCode() { return voucherCode; }
        public void setVoucherCode(String voucherCode) { this.voucherCode = voucherCode; }
    }
}