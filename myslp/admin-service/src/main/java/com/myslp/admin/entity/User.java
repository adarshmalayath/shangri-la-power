package com.myslp.admin.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
public class User {
    @Id
    private Long id;
    private String email;
    @Column(name = "full_name")
    private String fullName;
    private String address;
    @Column(name = "property_type")
    private String propertyType;
    private String role;
    @Column(name = "energy_credit")
    private BigDecimal energyCredit;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @Column(name = "postcode")
    private String postcode;
    @Column(name = "council_tax_band")
    private String councilTaxBand;
}
