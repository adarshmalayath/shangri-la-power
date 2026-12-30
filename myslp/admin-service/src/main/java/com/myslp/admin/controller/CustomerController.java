package com.myslp.admin.controller;

import com.myslp.admin.dto.CustomerDetail;
import com.myslp.admin.dto.CustomerSummary;
import com.myslp.admin.entity.Bill;
import com.myslp.admin.entity.User;
import com.myslp.admin.repository.BillRepository;
import com.myslp.admin.repository.MeterReadingRepository;
import com.myslp.admin.repository.PaymentRepository;
import com.myslp.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/admin/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final UserRepository userRepository;
    private final BillRepository billRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final PaymentRepository paymentRepository;

    @GetMapping
    public List<CustomerSummary> getCustomers() {
        return userRepository.findByRole("CUSTOMER").stream().map(u -> {
            List<Bill> bills = billRepository.findByCustomerIdOrderByBillDateDesc(u.getId());
            BigDecimal unpaid = bills.stream()
                    .filter(b -> b.getStatus() == Bill.BillStatus.UNPAID)
                    .map(Bill::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            return new CustomerSummary(u.getId(), u.getFullName(), u.getEmail(),
                    u.getPostcode(), u.getCouncilTaxBand(), u.getPropertyType(),
                    u.getEnergyCredit(), bills.size(), unpaid);
        }).toList();
    }

    @GetMapping("/{id}")
    public CustomerDetail getCustomer(@PathVariable Long id) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
        CustomerDetail d = new CustomerDetail();
        d.setCustomer(u);
        d.setReadings(meterReadingRepository.findByCustomerIdOrderByReadingDateDesc(id));
        d.setBills(billRepository.findByCustomerIdOrderByBillDateDesc(id));
        d.setPayments(paymentRepository.findByCustomerIdOrderByCreatedAtDesc(id));
        return d;
    }
}
