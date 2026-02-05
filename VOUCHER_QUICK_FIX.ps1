# Quick Fix for Voucher System
# Run this script to create vouchers table and test

Write-Host "=== VOUCHER SYSTEM QUICK FIX ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "STEP 1: Create vouchers table" -ForegroundColor Yellow
Write-Host "Run this SQL in your MySQL database:" -ForegroundColor White
Write-Host ""
Write-Host "CREATE TABLE IF NOT EXISTS vouchers (" -ForegroundColor Gray
Write-Host "    id BIGINT AUTO_INCREMENT PRIMARY KEY," -ForegroundColor Gray
Write-Host "    code VARCHAR(255) UNIQUE NOT NULL," -ForegroundColor Gray
Write-Host "    discount_type VARCHAR(50) NOT NULL," -ForegroundColor Gray
Write-Host "    discount_value DECIMAL(10,2) NOT NULL," -ForegroundColor Gray
Write-Host "    min_order_amount DECIMAL(10,2)," -ForegroundColor Gray
Write-Host "    max_discount_amount DECIMAL(10,2)," -ForegroundColor Gray
Write-Host "    start_date DATETIME," -ForegroundColor Gray
Write-Host "    end_date DATETIME," -ForegroundColor Gray
Write-Host "    usage_limit INT," -ForegroundColor Gray
Write-Host "    used_count INT DEFAULT 0," -ForegroundColor Gray
Write-Host "    is_active BOOLEAN DEFAULT TRUE," -ForegroundColor Gray
Write-Host "    created_at DATETIME," -ForegroundColor Gray
Write-Host "    updated_at DATETIME" -ForegroundColor Gray
Write-Host ");" -ForegroundColor Gray
Write-Host ""

Write-Host "STEP 2: Restart backend" -ForegroundColor Yellow
Write-Host "Stop backend (Ctrl+C) and run: mvn spring-boot:run" -ForegroundColor White
Write-Host ""

Write-Host "STEP 3: Test voucher creation" -ForegroundColor Yellow
Write-Host "Go to: http://localhost:3001/admin/vouchers" -ForegroundColor White
Write-Host "Click 'Tao Voucher Moi' and create a test voucher" -ForegroundColor White
Write-Host ""

Write-Host "=== FILES CREATED ===" -ForegroundColor Cyan
Write-Host "- create-vouchers-table.sql (SQL script)" -ForegroundColor Green
Write-Host "- AdminLayout.tsx (New admin layout)" -ForegroundColor Green
Write-Host ""

Write-Host "=== FIXES APPLIED ===" -ForegroundColor Cyan
Write-Host "1. Created AdminLayout component" -ForegroundColor Green
Write-Host "2. Changed vouchers page from ManagerLayout to AdminLayout" -ForegroundColor Green
Write-Host "3. Fixed undefined voucher stats in dashboard" -ForegroundColor Green
Write-Host "4. Added voucher stats to admin dashboard" -ForegroundColor Green
Write-Host ""

Write-Host "Next: Create the vouchers table in MySQL!" -ForegroundColor Yellow
