package com.myslp.customer.repository;

import com.myslp.customer.entity.Tariff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TariffRepository extends JpaRepository<Tariff, Long> {
    Optional<Tariff> findTopByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(LocalDate date);
    List<Tariff> findByEffectiveFromOrderByEffectiveFromAsc(LocalDate date);
}