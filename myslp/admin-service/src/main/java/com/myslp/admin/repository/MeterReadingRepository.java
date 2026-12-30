package com.myslp.admin.repository;

import com.myslp.admin.entity.MeterReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MeterReadingRepository extends JpaRepository<MeterReading, Long> {
    List<MeterReading> findAllByOrderByReadingDateDesc();
    List<MeterReading> findByCustomerIdOrderByReadingDateDesc(Long customerId);
}
