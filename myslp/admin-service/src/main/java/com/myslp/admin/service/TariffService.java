package com.myslp.admin.service;

import com.myslp.admin.dto.TariffRequest;
import com.myslp.admin.entity.Tariff;
import com.myslp.admin.repository.TariffRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TariffService {

    private final TariffRepository tariffRepository;

    public List<Tariff> getAllTariffs() {
        return tariffRepository.findAllByOrderByEffectiveFromDesc();
    }

    public Tariff getCurrentTariff() {
        return tariffRepository
                .findFirstByEffectiveFromLessThanEqualOrderByEffectiveFromDesc(LocalDate.now())
                .orElseThrow(() -> new IllegalArgumentException("No tariff found"));
    }

    public Tariff createTariff(TariffRequest request, Long adminId) {
        Tariff tariff = Tariff.builder()
                .daytimeElectricityPrice(request.getDaytimeElectricityPrice())
                .nighttimeElectricityPrice(request.getNighttimeElectricityPrice())
                .gasPrice(request.getGasPrice())
                .standingCharge(request.getStandingCharge() != null
                        ? request.getStandingCharge() : BigDecimal.ZERO)
                .effectiveFrom(request.getEffectiveFrom())
                .createdBy(adminId)
                .build();
        Tariff saved = tariffRepository.save(tariff);
        log.info("Tariff {} created by admin {}", saved.getId(), adminId);
        return saved;
    }
}