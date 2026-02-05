-- Voucher System Migration Script
-- Created: 2026-02-03

-- Create vouchers table
CREATE TABLE IF NOT EXISTS vouchers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(255) UNIQUE NOT NULL,
    discount_type VARCHAR(50) NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    min_order_amount DECIMAL(10,2),
    max_discount_amount DECIMAL(10,2),
    start_date DATETIME,
    end_date DATETIME,
    usage_limit INT,
    used_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME,
    updated_at DATETIME,
    INDEX idx_code (code),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add voucher_code column to orders table if not exists
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS voucher_code VARCHAR(255);

-- Add index for better performance
ALTER TABLE orders
ADD INDEX IF NOT EXISTS idx_voucher_code (voucher_code);

-- Insert sample vouchers for testing
INSERT INTO vouchers (code, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, used_count, is_active, created_at, updated_at)
VALUES 
('WELCOME10', 'PERCENTAGE', 10.00, 0, 50000, 1000, 0, TRUE, NOW(), NOW()),
('SALE50K', 'FIXED_AMOUNT', 50000.00, 200000, NULL, 500, 0, TRUE, NOW(), NOW()),
('FREESHIP', 'FIXED_AMOUNT', 30000.00, 100000, NULL, NULL, 0, TRUE, NOW(), NOW()),
('VIP20', 'PERCENTAGE', 20.00, 500000, 200000, 100, 0, TRUE, NOW(), NOW())
ON DUPLICATE KEY UPDATE updated_at = NOW();
