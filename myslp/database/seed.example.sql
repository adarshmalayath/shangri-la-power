-- Copy to database/private/seed.sql and fill in real values
UPDATE users SET password_hash = 'YOUR_BCRYPT_HASH' WHERE email = 'admin@myslp.shangri-la';

INSERT INTO essv_vouchers (voucher_code, qr_code_data, amount) VALUES
('EXAMPLE001', 'ESSV:EXAMPLE001:200', 200.00)
ON DUPLICATE KEY UPDATE voucher_code=voucher_code;
