package com.myslp.admin.controller;

import com.myslp.admin.dto.BillRow;
import com.myslp.admin.entity.Bill;
import com.myslp.admin.entity.User;
import com.myslp.admin.repository.BillRepository;
import com.myslp.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/bills")
@RequiredArgsConstructor
public class BillController {
    private final UserRepository userRepository;
    private final BillRepository billRepository;

    @GetMapping
    public List<BillRow> getBills() {
        return billRepository.findAllByOrderByBillDateDesc().stream().map(b -> {
            User u = userRepository.findById(b.getCustomerId()).orElse(null);
            BillRow row = new BillRow();
            row.setId(b.getId());
            row.setCustomerId(b.getCustomerId());
            row.setCustomerName(u != null ? u.getFullName() : "Unknown");
            row.setCustomerEmail(u != null ? u.getEmail() : "");
            row.setPeriodStartDate(b.getPeriodStartDate());
            row.setPeriodEndDate(b.getPeriodEndDate());
            row.setDaysInPeriod(b.getDaysInPeriod());
            row.setDaytimeUsage(b.getDaytimeUsage());
            row.setNighttimeUsage(b.getNighttimeUsage());
            row.setGasUsage(b.getGasUsage());
            row.setTotalAmount(b.getTotalAmount());
            row.setStatus(b.getStatus().name());
            return row;
        }).toList();
    }
}
