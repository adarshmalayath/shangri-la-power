package com.myslp.customer.service;

import com.myslp.customer.dto.*;
import com.myslp.customer.entity.*;
import com.myslp.customer.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
@Slf4j
@RequiredArgsConstructor
public class CustomerService {

    private final MeterReadingRepository meterReadingRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final EssvVoucherRepository essvVoucherRepository;
    private final TariffRepository tariffRepository;
    private final UserRepository userRepository;

    @Transactional
    public MeterReadingResponse submitMeterReading(Long customerId, MeterReadingRequest request) {
        LocalDate readingDate = request.getReadingDate() != null ? request.getReadingDate() : LocalDate.now();

        // Check if reading already exists for this date
        Optional<MeterReading> existing = meterReadingRepository.findByCustomerIdAndReadingDate(customerId, readingDate);
        if (existing.isPresent()) {
            throw new IllegalArgumentException("Meter reading for this date already exists");
        }

        // Get previous reading
        Optional<MeterReading> previousReading = meterReadingRepository
            .findTopByCustomerIdOrderByReadingDateDesc(customerId);

        // Validate readings are not lower than previous
        if (previousReading.isPresent()) {
            MeterReading prev = previousReading.get();
            if (request.getDaytimeReading().compareTo(prev.getDaytimeReading()) < 0) {
                throw new IllegalArgumentException("Daytime meter reading cannot be lower than previous reading");
            }
            if (request.getNighttimeReading().compareTo(prev.getNighttimeReading()) < 0) {
                throw new IllegalArgumentException("Nighttime meter reading cannot be lower than previous reading");
            }
            if (request.getGasReading().compareTo(prev.getGasReading()) < 0) {
                throw new IllegalArgumentException("Gas meter reading cannot be lower than previous reading");
            }
        }

        // Save new reading
        MeterReading newReading = MeterReading.builder()
            .customerId(customerId)
            .readingDate(readingDate)
            .daytimeReading(request.getDaytimeReading())
            .nighttimeReading(request.getNighttimeReading())
            .gasReading(request.getGasReading())
            .build();
        log.info("Meter reading submitted for customer {}", customerId);
        meterReadingRepository.save(newReading);

        // Generate bill if there's a previous reading
        Bill generatedBill = null;
        if (previousReading.isPresent()) {
            generatedBill = generateBill(customerId, previousReading.get(), newReading);
        }

        return new MeterReadingResponse(
            newReading,
            generatedBill == null ? null : new BillResponse(generatedBill)
        );
    }

    private Bill generateBill(Long customerId, MeterReading previous, MeterReading current) {
        // Calculate usage
        BigDecimal daytimeUsage = current.getDaytimeReading().subtract(previous.getDaytimeReading());
        BigDecimal nighttimeUsage = current.getNighttimeReading().subtract(previous.getNighttimeReading());
        BigDecimal gasUsage = current.getGasReading().subtract(previous.getGasReading());

        // Get tariff effective for the billing period
        Tariff tariff = tariffRepository
            .findTopByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(current.getReadingDate())
            .orElseThrow(() -> new IllegalStateException("No tariff found for billing period"));

        // Calculate days in period (from previous reading date up to but excluding current reading date)
        long daysInPeriod = ChronoUnit.DAYS.between(previous.getReadingDate(), current.getReadingDate());

        // Calculate charges
        BigDecimal daytimeCharge = daytimeUsage.multiply(tariff.getDaytimeElectricityPrice());
        BigDecimal nighttimeCharge = nighttimeUsage.multiply(tariff.getNighttimeElectricityPrice());
        BigDecimal gasCharge = gasUsage.multiply(tariff.getGasPrice());
        BigDecimal standingChargeTotal = tariff.getStandingCharge().multiply(BigDecimal.valueOf(daysInPeriod));

        BigDecimal totalAmount = daytimeCharge
            .add(nighttimeCharge)
            .add(gasCharge)
            .add(standingChargeTotal)
            .setScale(2, RoundingMode.HALF_UP);

        // Create bill
        Bill bill = Bill.builder()
            .customerId(customerId)
            .billDate(current.getReadingDate())
            .periodStartDate(previous.getReadingDate())
            .periodEndDate(current.getReadingDate())
            .daysInPeriod((int) daysInPeriod)
            .daytimeUsage(daytimeUsage)
            .nighttimeUsage(nighttimeUsage)
            .gasUsage(gasUsage)
            .daytimeCharge(daytimeCharge.setScale(2, RoundingMode.HALF_UP))
            .nighttimeCharge(nighttimeCharge.setScale(2, RoundingMode.HALF_UP))
            .gasCharge(gasCharge.setScale(2, RoundingMode.HALF_UP))
            .standingChargeTotal(standingChargeTotal.setScale(2, RoundingMode.HALF_UP))
            .totalAmount(totalAmount)
            .status(Bill.BillStatus.UNPAID)
            .tariffId(tariff.getId())
            .build();

        return billRepository.save(bill);
    }

    public BillResponse getLatestUnpaidBill(Long customerId) {
        Optional<Bill> bill = billRepository.findByCustomerIdAndStatusOrderByBillDateDesc(
            customerId, Bill.BillStatus.UNPAID);
        return bill.map(BillResponse::new).orElse(null);
    }

    public List<BillResponse> getAllBills(Long customerId) {
        return billRepository.findByCustomerIdOrderByBillDateDesc(customerId)
            .stream()
            .map(BillResponse::new)
            .toList();
    }

    @Transactional
    public PaymentResponse payBill(Long customerId, Long billId) {
        Bill bill = billRepository.findById(billId)
            .orElseThrow(() -> new IllegalArgumentException("Bill not found"));

        if (!bill.getCustomerId().equals(customerId)) {
            throw new IllegalArgumentException("Bill does not belong to this customer");
        }

        if (bill.getStatus() == Bill.BillStatus.PAID) {
            throw new IllegalArgumentException("Bill is already paid");
        }

        User user = userRepository.findById(customerId).orElseThrow(() -> new IllegalArgumentException("Customer not found"));

        if(user.getEnergyCredit().compareTo(bill.getTotalAmount()) < 0) {
            log.warn("Insufficient credit for customer {}", customerId);
            log.warn("Reading rejected: unpaid bill for customer {}", customerId);
            throw new IllegalArgumentException("Insufficient Energy Credit");
        }
        user.setEnergyCredit(user.getEnergyCredit().subtract(bill.getTotalAmount()));
        userRepository.save(user);

        Payment payment = Payment.builder()
            .customerId(customerId)
            .billId(billId)
            .amount(bill.getTotalAmount())
            .paymentType(Payment.PaymentType.BILL_PAYMENT)
            .paymentMethod(Payment.PaymentMethod.ENERGY_CREDIT)
            .status(Payment.PaymentStatus.SUCCESS)
            .build();
        log.info("Bill {} paid by customer {}", billId, customerId);
        paymentRepository.save(payment);

        bill.setStatus(Bill.BillStatus.PAID);
        bill.setPaidAt(java.time.LocalDateTime.now());
        billRepository.save(bill);

        return new PaymentResponse(payment);
    }

    @Transactional
    public PaymentResponse redeemVoucher(Long customerId, String voucherCode) {
        EssvVoucher voucher = essvVoucherRepository.findByVoucherCode(voucherCode)
            .orElseThrow(() -> new IllegalArgumentException("Voucher code does not match any record in the database"));

        if (voucher.getIsRedeemed()) {
            throw new IllegalArgumentException("The voucher has already been redeemed");
        }

        // Mark voucher as redeemed
        voucher.setIsRedeemed(true);
        voucher.setRedeemedBy(customerId);
        voucher.setRedeemedAt(java.time.LocalDateTime.now());
        essvVoucherRepository.save(voucher);

        User user = userRepository.findById(customerId).orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        user.setEnergyCredit(user.getEnergyCredit().add(voucher.getAmount()));
        userRepository.save(user);

        Payment payment = Payment.builder()
            .customerId(customerId)
            .amount(voucher.getAmount())
            .paymentType(Payment.PaymentType.CREDIT_TOPUP)
            .paymentMethod(Payment.PaymentMethod.ESSV_VOUCHER)
            .voucherCode(voucherCode)
            .status(Payment.PaymentStatus.SUCCESS)
            .build();
        log.info("Voucher redeemed by customer {}", customerId);
        paymentRepository.save(payment);

        return new PaymentResponse(payment);
    }

    public List<MeterReadingResponse> getMeterReadings(Long customerId) {
        return meterReadingRepository.findByCustomerIdOrderByReadingDateAsc(customerId)
            .stream()
            .map(MeterReadingResponse::new)
            .toList();
    }

    public List<PaymentResponse> getPaymentHistory(Long customerId) {
        return paymentRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
            .stream()
            .map(PaymentResponse::new)
            .toList();
    }

    public TariffResponse getCurrentTariff() {
        Tariff tariff = tariffRepository
            .findTopByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(LocalDate.now())
            .orElseThrow(() -> new IllegalStateException("No current tariff found"));
        return new TariffResponse(tariff);
    }
}