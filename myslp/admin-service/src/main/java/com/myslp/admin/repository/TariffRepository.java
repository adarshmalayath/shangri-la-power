package com.myslp.admin.repository;

import com.myslp.admin.entity.Tariff;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TariffRepository extends JpaRepository<Tariff, Long> {
    Optional<Tariff> findFirstByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(LocalDate date);
    List<Tariff> findAllByOrderByEffectiveFromDesc();
}