package com.myslp.auth.dto;

import com.myslp.auth.entity.User;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotBlank(message = "Full name is required")
    @Size(max = 255, message = "Full name too long")
    private String fullName;

    @NotBlank(message = "Address is required")
    private String address;

    @NotNull(message = "Property type is required")
    private User.PropertyType propertyType;

    @NotBlank(message = "Postcode is required")
    private String postcode;
}