# Test Voucher Creation API
# Run this to test voucher creation directly

Write-Host "=== Testing Voucher Creation ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Login as admin
Write-Host "1. Logging in as admin..." -ForegroundColor Yellow
$loginBody = @{
    username = "admin"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.data.token
    Write-Host "   Login successful! Token: $($token.Substring(0, 20))..." -ForegroundColor Green
} catch {
    Write-Host "   Login failed: $_" -ForegroundColor Red
    exit 1
}

# Step 2: Create a test voucher
Write-Host ""
Write-Host "2. Creating test voucher..." -ForegroundColor Yellow
$voucherBody = @{
    code = "TEST10"
    discountType = "PERCENTAGE"
    discountValue = 10
    minOrderAmount = 100000
    maxDiscountAmount = 50000
    isActive = $true
} | ConvertTo-Json

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $voucherResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/vouchers" -Method POST -Body $voucherBody -Headers $headers
    Write-Host "   Voucher created successfully!" -ForegroundColor Green
    Write-Host "   Response:" -ForegroundColor White
    $voucherResponse | ConvertTo-Json -Depth 3
} catch {
    Write-Host "   Voucher creation failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) {
        Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Cyan
