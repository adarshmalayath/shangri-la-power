package com.myslp.auth.controller;

import com.myslp.auth.service.CouncilTaxService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/rest")
@RequiredArgsConstructor
public class CouncilTaxController {

    private final CouncilTaxService councilTaxService;

    @GetMapping("/council_tax_check")
    public Map<String, String> check(@RequestParam String postcode,
                                     @RequestParam String fulladdress) {
        String band = councilTaxService.findBand(postcode, fulladdress)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Address not found"));
        return Map.of("address", fulladdress, "council_tax_band", band);
    }
}
