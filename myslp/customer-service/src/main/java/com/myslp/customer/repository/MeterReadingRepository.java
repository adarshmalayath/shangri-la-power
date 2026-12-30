package com.myslp.customer.repository;

import com.myslp.customer.entity.MeterReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MeterReadingRepository extends JpaRepository<MeterReading, Long> {
    List<MeterReading> findByCustomerIdOrderByReadingDateAsc(Long customerId);
    Optional<MeterReading> findByCustomerIdAndReadingDate(Long customerId, LocalDate readingDate);
    Optional<MeterReading> findTopByCustomerIdOrderByReadingDateDesc(Long customerId);
    List<MeterReading> findByCustomerIdAndReadingDateGreaterThanEqual(Long customerId, LocalDate date);
}