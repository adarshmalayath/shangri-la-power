package com.myslp.customer.repository;

import com.myslp.customer.entity.EssvVoucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EssvVoucherRepository extends JpaRepository<EssvVoucher, Long> {
    Optional<EssvVoucher> findByVoucherCode(String voucherCode);
}