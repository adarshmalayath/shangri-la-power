package com.myslp.admin.repository;

import com.myslp.admin.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findAllByOrderByBillDateDesc();
    List<Bill> findByCustomerIdOrderByBillDateDesc(Long customerId);
    List<Bill> findByStatus(Bill.BillStatus status);
}