package com.myslp.customer.repository;

import com.myslp.customer.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findByCustomerIdOrderByBillDateDesc(Long customerId);
    Optional<Bill> findByCustomerIdAndStatusOrderByBillDateDesc(Long customerId, Bill.BillStatus status);
    List<Bill> findByCustomerIdAndStatus(Long customerId, Bill.BillStatus status);
    List<Bill> findByCustomerIdAndBillDateBetween(Long customerId, LocalDate start, LocalDate end);
}