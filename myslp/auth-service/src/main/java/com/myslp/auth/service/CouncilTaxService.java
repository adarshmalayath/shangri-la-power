package com.myslp.auth.service;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class CouncilTaxService {

    private final Map<String, String> bands = new HashMap<>();

    public CouncilTaxService() {
        bands.put(key("SL2 7RH", "1 Queens Road, Shangri-La"), "A");
        bands.put(key("LE2 1WS", "10 St Leonards Road, Shangri-La"), "B");
        bands.put(key("LE1 7RH", "20 University Road, Shangri-La"), "C");
        bands.put(key("SL2 7RH", "32 Welford Road, Shangri-La"), "D");
        bands.put(key("SL1 7RH", "45 Kunlun Square, Shangri-La"), "E");
    }

    private String key(String postcode, String address) {
        return postcode.replace(" ", "").toUpperCase() + "|" + address.trim().toLowerCase();
    }

    public Optional<String> findBand(String postcode, String fullAddress) {
        return Optional.ofNullable(bands.get(key(postcode, fullAddress)));
    }
}
