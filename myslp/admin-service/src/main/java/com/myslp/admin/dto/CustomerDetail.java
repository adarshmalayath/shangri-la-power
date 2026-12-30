package com.myslp.admin.dto;

import com.myslp.admin.entity.Bill;
import com.myslp.admin.entity.MeterReading;
import com.myslp.admin.entity.Payment;
import com.myslp.admin.entity.User;
import lombok.Data;

import java.util.List;

@Data
public class CustomerDetail {
    private User customer;
    private List<MeterReading> readings;
    private List<Bill> bills;
    private List<Payment> payments;
}
