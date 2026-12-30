-- MySLP Database Initialization Script
-- Creates all tables for the energy management system

CREATE DATABASE IF NOT EXISTS myslp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE myslp;

-- Users table (both customers and admins)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    property_type ENUM('DETACHED', 'SEMI_DETACHED', 'TERRACED', 'FLAT', 'COTTAGE', 'BUNGALOW', 'MANSION') NOT NULL,
    postcode VARCHAR(10),
    council_tax_band VARCHAR(2),
    role ENUM('CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    energy_credit DECIMAL(10, 2) NOT NULL DEFAULT 500.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB;

-- Energy Tariffs table
CREATE TABLE IF NOT EXISTS tariffs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    daytime_electricity_price DECIMAL(10, 4) NOT NULL,
    nighttime_electricity_price DECIMAL(10, 4) NOT NULL,
    gas_price DECIMAL(10, 4) NOT NULL,
    standing_charge DECIMAL(10, 4) NOT NULL DEFAULT 0.00,
    effective_from DATE NOT NULL,
    created_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_effective_from (effective_from)
) ENGINE=InnoDB;

-- Meter Readings table
CREATE TABLE IF NOT EXISTS meter_readings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    reading_date DATE NOT NULL,
    daytime_reading DECIMAL(10, 2) NOT NULL,
    nighttime_reading DECIMAL(10, 2) NOT NULL,
    gas_reading DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_customer_reading_date (customer_id, reading_date),
    INDEX idx_customer_id (customer_id),
    INDEX idx_reading_date (reading_date)
) ENGINE=InnoDB;

-- Bills table
CREATE TABLE IF NOT EXISTS bills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    bill_date DATE NOT NULL,
    period_start_date DATE NOT NULL,
    period_end_date DATE NOT NULL,
    days_in_period INT NOT NULL,
    daytime_usage DECIMAL(10, 2) NOT NULL DEFAULT 0,
    nighttime_usage DECIMAL(10, 2) NOT NULL DEFAULT 0,
    gas_usage DECIMAL(10, 2) NOT NULL DEFAULT 0,
    daytime_charge DECIMAL(10, 2) NOT NULL DEFAULT 0,
    nighttime_charge DECIMAL(10, 2) NOT NULL DEFAULT 0,
    gas_charge DECIMAL(10, 2) NOT NULL DEFAULT 0,
    standing_charge_total DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    status ENUM('UNPAID', 'PAID', 'PARTIAL') NOT NULL DEFAULT 'UNPAID',
    tariff_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid_at TIMESTAMP NULL,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tariff_id) REFERENCES tariffs(id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_bill_date (bill_date),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    bill_id BIGINT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_type ENUM('BILL_PAYMENT', 'CREDIT_TOPUP') NOT NULL,
    payment_method ENUM('ENERGY_CREDIT', 'ESSV_VOUCHER') NOT NULL,
    voucher_code VARCHAR(50) NULL,
    status ENUM('SUCCESS', 'FAILED', 'PENDING') NOT NULL DEFAULT 'SUCCESS',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE SET NULL,
    INDEX idx_customer_id (customer_id),
    INDEX idx_bill_id (bill_id),
    INDEX idx_voucher_code (voucher_code)
) ENGINE=InnoDB;

-- ESSV Vouchers table
CREATE TABLE IF NOT EXISTS essv_vouchers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    voucher_code VARCHAR(50) NOT NULL UNIQUE,
    qr_code_data TEXT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL DEFAULT 200.00,
    is_redeemed BOOLEAN NOT NULL DEFAULT FALSE,
    redeemed_by BIGINT NULL,
    redeemed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (redeemed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_voucher_code (voucher_code),
    INDEX idx_is_redeemed (is_redeemed)
) ENGINE=InnoDB;

-- Council Tax Bands table
CREATE TABLE IF NOT EXISTS council_tax_bands (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    postcode VARCHAR(20) NOT NULL,
    full_address TEXT NOT NULL,
    council_tax_band CHAR(1) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_postcode_address (postcode, full_address(255)),
    INDEX idx_postcode (postcode),
    INDEX idx_council_tax_band (council_tax_band)
) ENGINE=InnoDB;

-- Default admin user (id = 1, referenced by tariffs.created_by)
-- NOT_SET means nobody can log in as admin until database/private/seed.sql sets a BCrypt hash
INSERT INTO users (id, email, password_hash, full_name, address, property_type, role, energy_credit)
VALUES (1, 'admin@myslp.shangri-la', 'NOT_SET', 'System Administrator', 'SLP Headquarters, Shangri-La', 'DETACHED', 'ADMIN', 0.00)
ON DUPLICATE KEY UPDATE id=id;

-- Insert default tariff (as per specification)
INSERT INTO tariffs (daytime_electricity_price, nighttime_electricity_price, gas_price, standing_charge, effective_from, created_by)
VALUES (0.34, 0.20, 0.10, 0.00, '2026-01-01', 1)
ON DUPLICATE KEY UPDATE id=id;

-- ESSV voucher codes are loaded from database/private/seed.sql (not in git)

-- Insert sample council tax band data (from Appendix 4)
INSERT INTO council_tax_bands (postcode, full_address, council_tax_band) VALUES
('SL2 7RH', '1 Queens Road, Shangri-La, SL2 7RH', 'A'),
('LE2 1WS', '10 St Leonards Road, Shangri-La, LE2 1WS', 'B'),
('LE1 7RH', '20 University Road, Shangri-La, LE1 7RH', 'C'),
('SL2 7RH', '32 Welford Road, Shangri-La, SL2 7RH', 'D'),
('SL1 7RH5', '45 Kunlun Square, Shangri-La, SL1 7RH5', 'E')
ON DUPLICATE KEY UPDATE council_tax_band=council_tax_band;
