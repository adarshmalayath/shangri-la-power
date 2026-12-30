package com.myslp.auth.service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.assertEquals;

class JwtServiceTest {

    private static final String SECRET = "unit-test-signing-key-at-least-32-bytes-long";

    @Test
    void extractsClaimsFromSignedToken() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", SECRET);

        SecretKey key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
        Date now = new Date();
        String token = Jwts.builder()
            .claim("role", "CUSTOMER")
            .subject("customer@example.com")
            .issuedAt(now)
            .expiration(new Date(now.getTime() + 60_000))
            .signWith(key)
            .compact();

        assertEquals("customer@example.com", jwtService.extractUsername(token));
        assertEquals("CUSTOMER", jwtService.extractRole(token));
    }
}
