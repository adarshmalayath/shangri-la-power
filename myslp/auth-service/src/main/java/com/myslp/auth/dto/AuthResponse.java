package com.myslp.auth.dto;

import com.myslp.auth.entity.User;
import lombok.Data;

@Data
public class AuthResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String email;
    private String fullName;
    private String address;
    private User.PropertyType propertyType;
    private User.Role role;
    private java.math.BigDecimal energyCredit;
    private String postcode;
    private String councilTaxBand;

    public AuthResponse(String token, User user) {
        this.token = token;
        this.id = user.getId();
        this.email = user.getEmail();
        this.fullName = user.getFullName();
        this.address = user.getAddress();
        this.propertyType = user.getPropertyType();
        this.role = user.getRole();
        this.energyCredit = user.getEnergyCredit();
        this.postcode = user.getPostcode();
        this.councilTaxBand = user.getCouncilTaxBand();
    }
}