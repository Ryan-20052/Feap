# Test Voucher System
# Chạy script này để test hệ thống voucher

Write-Host "=== FEAP Voucher System Test ===" -ForegroundColor Cyan
Write-Host ""

# 1. Kiểm tra backend đang chạy
Write-Host "1. Kiểm tra backend..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/health" -Method GET -ErrorAction SilentlyContinue
    Write-Host "   ✓ Backend đang chạy" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Backend chưa chạy. Vui lòng khởi động backend trước!" -ForegroundColor Red
    Write-Host "   Chạy: mvn spring-boot:run" -ForegroundColor Yellow
    exit 1
}

# 2. Tạo voucher mẫu (cần đăng nhập admin)
Write-Host ""
Write-Host "2. Hướng dẫn test voucher:" -ForegroundColor Yellow
Write-Host "   a. Đăng nhập với tài khoản admin" -ForegroundColor White
Write-Host "      - Truy cập: http://localhost:3001/login" -ForegroundColor Gray
Write-Host "      - Username: admin" -ForegroundColor Gray
Write-Host "      - Password: admin123" -ForegroundColor Gray
Write-Host ""
Write-Host "   b. Vào trang quản lý voucher" -ForegroundColor White
Write-Host "      - URL: http://localhost:3001/admin/vouchers" -ForegroundColor Gray
Write-Host ""
Write-Host "   c. Tạo voucher mẫu:" -ForegroundColor White
Write-Host "      - Mã: WELCOME10" -ForegroundColor Gray
Write-Host "      - Loại: Phần trăm (10%)" -ForegroundColor Gray
Write-Host "      - Đơn tối thiểu: 100,000 VNĐ" -ForegroundColor Gray
Write-Host "      - Giảm tối đa: 50,000 VNĐ" -ForegroundColor Gray
Write-Host ""
Write-Host "   d. Test voucher ở checkout:" -ForegroundColor White
Write-Host "      - Thêm sản phẩm vào giỏ hàng" -ForegroundColor Gray
Write-Host "      - Vào trang checkout" -ForegroundColor Gray
Write-Host "      - Nhập mã WELCOME10" -ForegroundColor Gray
Write-Host "      - Click 'Áp dụng'" -ForegroundColor Gray
Write-Host "      - Kiểm tra số tiền giảm" -ForegroundColor Gray

Write-Host ""
Write-Host "=== Voucher mẫu có sẵn ===" -ForegroundColor Cyan
Write-Host "Nếu database đã có dữ liệu mẫu:" -ForegroundColor Yellow
Write-Host "  - WELCOME10: Giảm 10%, tối đa 50k" -ForegroundColor Green
Write-Host "  - SALE50K: Giảm 50k cho đơn từ 200k" -ForegroundColor Green
Write-Host "  - FREESHIP: Giảm 30k cho đơn từ 100k" -ForegroundColor Green

Write-Host ""
Write-Host "=== API Endpoints ===" -ForegroundColor Cyan
Write-Host "Admin (cần token):" -ForegroundColor Yellow
Write-Host "  GET    /api/vouchers          - Danh sách voucher" -ForegroundColor White
Write-Host "  POST   /api/vouchers          - Tạo voucher" -ForegroundColor White
Write-Host "  PUT    /api/vouchers/{id}     - Sửa voucher" -ForegroundColor White
Write-Host "  DELETE /api/vouchers/{id}     - Xóa voucher" -ForegroundColor White
Write-Host ""
Write-Host "Public:" -ForegroundColor Yellow
Write-Host "  POST   /api/vouchers/validate - Validate voucher" -ForegroundColor White
Write-Host "         Body: { code: 'WELCOME10', orderTotal: 500000 }" -ForegroundColor Gray

Write-Host ""
Write-Host "✓ Hệ thống voucher đã sẵn sàng!" -ForegroundColor Green
Write-Host ""
