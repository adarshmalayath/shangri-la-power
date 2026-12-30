package com.myslp.admin.controller;

import com.myslp.admin.dto.BandStat;
import com.myslp.admin.dto.MonthStat;
import com.myslp.admin.dto.Statistics;
import com.myslp.admin.dto.TypeStat;
import com.myslp.admin.entity.Bill;
import com.myslp.admin.entity.Payment;
import com.myslp.admin.entity.User;
import com.myslp.admin.repository.BillRepository;
import com.myslp.admin.repository.MeterReadingRepository;
import com.myslp.admin.repository.PaymentRepository;
import com.myslp.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@RestController
@RequestMapping("/api/admin/statistics")
@RequiredArgsConstructor
public class StatisticsController {
    private final UserRepository userRepository;
    private final BillRepository billRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final PaymentRepository paymentRepository;

    @GetMapping
    public Statistics getStatistics() {
        Statistics s = new Statistics();
        List<User> customers = userRepository.findByRole("CUSTOMER");
        List<Bill> bills = billRepository.findAll();

        s.setCustomers(customers.size());
        s.setMeterReadings(meterReadingRepository.count());
        s.setBills(bills.size());
        s.setUnpaidBills(bills.stream().filter(b -> b.getStatus() == Bill.BillStatus.UNPAID).count());

        //Money details
        BigDecimal totalBilled = bills.stream().map(Bill::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal outstanding = bills.stream()
                .filter(b -> b.getStatus() == Bill.BillStatus.UNPAID)
                .map(Bill::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        s.setTotalBilled(totalBilled);
        s.setOutstanding(outstanding);
        s.setTotalPaid(totalBilled.subtract(outstanding));
        s.setCustomersWithOutstanding(bills.stream()
                .filter(b -> b.getStatus() == Bill.BillStatus.UNPAID)
                .map(Bill::getCustomerId).distinct().count());
        s.setTotalCredit(customers.stream().map(User::getEnergyCredit)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        //Voucher credit details
        s.setVoucherCredit(paymentRepository.findAll().stream()
                .filter(p -> "CREDIT_TOPUP".equals(p.getPaymentType()) && "SUCCESS".equals(p.getStatus()))
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        BigDecimal days = BigDecimal.valueOf(bills.stream().mapToInt(Bill::getDaysInPeriod).sum());
        BigDecimal elec = bills.stream()
                .map(b -> b.getDaytimeUsage().add(b.getNighttimeUsage()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal gas = bills.stream().map(Bill::getGasUsage)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (days.signum() > 0) {
            s.setAvgElectricityPerDay(elec.divide(days, 2, RoundingMode.HALF_UP));
            s.setAvgGasPerDay(gas.divide(days, 2, RoundingMode.HALF_UP));
        } else {
            s.setAvgElectricityPerDay(BigDecimal.ZERO);
            s.setAvgGasPerDay(BigDecimal.ZERO);
        }

        //by month
        Map<String, MonthStat> months = new TreeMap<>();
        for (Bill b : bills) {
            String key = b.getPeriodEndDate().toString().substring(0, 7);   // "2026-12"
            MonthStat m = months.computeIfAbsent(key,
                    k -> new MonthStat(k, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO));
            m.setDay(m.getDay().add(b.getDaytimeUsage()));
            m.setNight(m.getNight().add(b.getNighttimeUsage()));
            m.setGas(m.getGas().add(b.getGasUsage()));
        }
        s.setByMonth(new ArrayList<>(months.values()));

        //by band
        Map<String, TypeStat> types = new TreeMap<>();
        for (User u : customers) {
            String type = u.getPropertyType();
            TypeStat t = types.computeIfAbsent(type,
                    k -> new TypeStat(k, 0, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO));
            t.setCustomers(t.getCustomers() + 1);
            for (Bill b : bills) {
                if (b.getCustomerId().equals(u.getId())) {
                    t.setElectricity(t.getElectricity().add(b.getDaytimeUsage()).add(b.getNighttimeUsage()));
                    t.setGas(t.getGas().add(b.getGasUsage()));
                    t.setBilled(t.getBilled().add(b.getTotalAmount()));
                }
            }
        }
        s.setByPropertyType(new ArrayList<>(types.values()));

        //by type
        Map<String, BandStat> bands = new TreeMap<>();
        for (User u : customers) {
            if (u.getCouncilTaxBand() == null) continue;
            BandStat bs = bands.computeIfAbsent(u.getCouncilTaxBand(),
                    k -> new BandStat(k, BigDecimal.ZERO, BigDecimal.ZERO));
            for (Bill b : bills) {
                if (b.getCustomerId().equals(u.getId())) {
                    bs.setElectricity(bs.getElectricity().add(b.getDaytimeUsage()).add(b.getNighttimeUsage()));
                    bs.setGas(bs.getGas().add(b.getGasUsage()));
                }
            }
        }
        s.setByBand(new ArrayList<>(bands.values()));
        return s;
    }
}
