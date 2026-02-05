# Lỗi Chữ Ký VNPay - Nguyên Nhân và Giải Pháp

## Vấn Đề Phát Hiện
- **Lỗi**: "Chữ ký xác thực không hợp lệ" (Invalid payment signature)
- **Triệu chứng**: Thanh toán VNPay bị từ chối, đơn hàng tạo nhưng không thể hoàn thành thanh toán
- **Thông báo**: "Resource was not cached"

## Nguyên Nhân Gốc Rễ

### 1. **Frontend Không Gửi Đầy Đủ Parameters**
**Lỗi cũ:**
```typescript
// ❌ Sai: Chỉ gửi orderId và transactionNo
const response = await apiService.post('/payments/vnpay-callback', {
  orderId: id,
  transactionNo: vnp_TransactionNo
});
```

**Vấn đề**: Backend cần TẤT CẢ các tham số `vnp_*` để xác thực chữ ký, nhưng frontend chỉ gửi 2 tham số.

### 2. **Backend Yêu Cầu Các Tham Số VNPay để Xác Thực**
Hàm `validateSignature()` cần:
- Tất cả các tham số bắt đầu với `vnp_`
- Tính toán lại HMAC-SHA512 dựa trên các tham số này
- So sánh với chữ ký nhận được

**Công thức xác thực chữ ký VNPay:**
```
Hash Data = vnp_Amount=1000000&vnp_Command=pay&vnp_CreateDate=20260202120000&...
Signature = HMAC-SHA512(HashSecret, HashData)
```

Nếu thiếu bất kỳ tham số nào, chữ ký sẽ không khớp.

### 3. **Endpoint Path Không Consistent**
- Frontend gửi đến: `/payments/vnpay-callback` (với "s" ở payments)
- Backend mapping: `/payment/vnpay-callback` (không có "s")

## Giải Pháp Áp Dụng

### 1. ✅ Sửa Frontend - Gửi Tất Cả VNPay Parameters

**File**: `frontend/src/pages/checkout/payment-callback.tsx`

```typescript
// ✅ Sửa: Collect ALL query parameters from VNPay
const allParams: { [key: string]: string } = {};
Object.keys(router.query).forEach(key => {
  if (router.query[key]) {
    allParams[key] = router.query[key] as string;
  }
});

// Gửi tất cả parameters
const response = await apiService.post('/payment/vnpay-callback', allParams);
```

**Lợi ích**:
- Gửi đầy đủ `vnp_Amount`, `vnp_CreateDate`, `vnp_IpAddr`, `vnp_SecureHash`, v.v.
- Backend có thể xác thực chữ ký chính xác
- Đơn hàng được lên đúng cách

### 2. ✅ Sửa Backend - Hỗ Trợ Cả 2 Endpoint

**File**: `src/main/java/com/feap/controller/PaymentController.java`

```java
@PostMapping({"/vnpay-callback", "/vnpay/callback"})
public ResponseEntity<ApiResponse<String>> verifyVNPayCallback(@RequestBody Map<String, String> params) {
    // Xác thực chữ ký với tất cả vnp_* parameters
    boolean isSignatureValid = vnPayService.validateSignature(params, vnpSecureHash);
    
    if (!isSignatureValid) {
        log.error("Invalid signature. Available params: {}", params.keySet());
        return ResponseEntity.badRequest()
            .body(ApiResponse.error("Chữ ký thanh toán không hợp lệ"));
    }
    // ... xử lý tiếp
}
```

### 3. ✅ Cải Thiện Logging - Dễ Debug

**File**: `src/main/java/com/feap/service/VNPayService.java`

```java
public boolean validateSignature(Map<String, String> params, String secureHash) {
    // ... extract vnp_* parameters
    
    if (vnpParams.isEmpty()) {
        log.error("No VNPay parameters found. Available: {}", params.keySet());
        return false;
    }
    
    // Log chi tiết để debug
    log.debug("VNPay parameters used: {}", vnpParams.keySet());
    log.debug("Generated Signature: {}", signValue);
    log.debug("Received Signature: {}", secureHash);
}
```

## Quy Trình Thanh Toán VNPay (Sửa Lại)

```
Frontend (Checkout)
    ↓ [POST] /api/orders/checkout
    ↓
Backend (OrderController)
    ↓ Generate VNPay Payment URL + Signature
    ↓ (URL includes all vnp_* params)
    ↓
VNPay Payment Gateway
    ↓ [Return] /payment-callback?orderId=X&vnp_Amount=...&vnp_SecureHash=...
    ↓
Frontend (PaymentCallbackPage)
    ↓ Collect ALL query params ✅ (Fix: Thay vì chỉ lấy orderId, transactionNo)
    ↓ [POST] /api/payment/vnpay-callback (with all vnp_* params)
    ↓
Backend (PaymentController)
    ↓ Validate Signature ✅ (VNPayService recalculates hash)
    ↓ If valid, update order status to PAID
    ↓ [Response] {success: true}
    ↓
Frontend
    ↓ Show success message
    ↓ Redirect to /orders/{id}
```

## Kiểm Tra Cấu Hình VNPay

**File**: `src/main/resources/application.yml`

```yaml
vnpay:
  tmn-code: "KZQMRQ8N"              # Terminal Code
  hash-secret: "2IJC6NG82IYYVY5AZZUSZD95LQPRNT8W"  # Hash Secret (quan trọng!)
  url: "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
  return-url: "http://localhost:3001/payment-callback"  # Must include orderId param
  notify-url: "http://localhost:8080/api/payment/vnpay/notify"
```

**⚠️ Kiểm tra**:
- `tmn-code` và `hash-secret` phải khớp với tài khoản VNPay
- `return-url` phải trỏ đúng trang callback

## Test Thanh Toán

### Bước 1: Tạo Đơn Hàng
1. Chọn sản phẩm
2. Tiến hành thanh toán
3. Chọn VNPay

### Bước 2: Kiểm Tra URL
Backend sẽ redirect tới:
```
https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?
  vnp_Amount=1000000
  &vnp_Command=pay
  &vnp_CreateDate=20260202120000
  &vnp_SecureHash=abc123...
  ...
```

### Bước 3: Thanh Toán Trên VNPay
- Chọn ngân hàng test (VietcomBank)
- Nhập OTP: `123456`
- Xác nhận thanh toán

### Bước 4: Kiểm Tra Callback
Xem logs backend:
```
VNPay Signature Validation Result for order 123: true
VNPay Response Code for order 123: 00
VNPay parameters used for validation: [vnp_Amount, vnp_Command, vnp_CreateDate, ...]
```

## Khắc Phục Các Lỗi Khác

### Lỗi: "No VNPay parameters found"
- **Nguyên nhân**: Frontend không gửi `vnp_*` parameters
- **Giải pháp**: Kiểm tra `allParams` object có chứa các key như `vnp_Amount`, `vnp_SecureHash`

### Lỗi: "Signature mismatch"
- **Nguyên nhân**: `hash-secret` không khớp hoặc tham số bị thay đổi
- **Giải pháp**: 
  1. Xác nhận lại `vnpay.hash-secret` trong `application.yml`
  2. Kiểm tra không có tham số bị encode/decode sai
  3. Xem logs chi tiết: "Hash Data for signing: ..."

### Lỗi: "Invalid payment signature"
- **Nguyên nhân**: Nhiều nguyên nhân có thể
- **Giải pháp**: 
  1. Kiểm tra browser console (Frontend errors)
  2. Kiểm tra backend logs (Signature validation details)
  3. Rebuild và restart backend: `mvn clean install && java -jar target/feap-ecommerce-1.0.0.war`

## Các File Bị Sửa

| File | Thay Đổi |
|------|----------|
| `frontend/src/pages/checkout/payment-callback.tsx` | Gửi tất cả query params, không chỉ orderId |
| `src/main/java/com/feap/controller/PaymentController.java` | Hỗ trợ cả `/payment/vnpay-callback` và `/payment/vnpay/callback` |
| `src/main/java/com/feap/service/VNPayService.java` | Thêm detailed logging |

## Tài Liệu Tham Khảo
- VNPay Documentation: https://sandbox.vnpayment.vn/
- HMAC-SHA512 Signature: RFC 4868
- Test Cards: https://sandbox.vnpayment.vn/apis/vnpay-api-v2-document.html

---

✅ **Đã áp dụng các fix trên**. Hãy rebuild backend và test lại thanh toán VNPay.
