package com.myslp.admin.controller;

import com.myslp.admin.dto.TariffRequest;
import com.myslp.admin.entity.Tariff;
import com.myslp.admin.service.TariffService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/tariffs")
@RequiredArgsConstructor
public class TariffController {

    private final TariffService tariffService;

    @GetMapping
    public List<Tariff> getAll() {
        return tariffService.getAllTariffs();
    }

    @GetMapping("/current")
    public Tariff getCurrent() {
        return tariffService.getCurrentTariff();
    }

    @PostMapping
    public Tariff create(@RequestBody TariffRequest request,
                         @RequestHeader("X-User-Id") Long adminId) {
        return tariffService.createTariff(request, adminId);
    }
}