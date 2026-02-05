# VNPay Quick Fix - Lỗi Chữ Ký

## 🔴 Triệu Chứng
VNPay báo: **"Sai chữ ký"** hoặc **"Invalid signature"**

## ⚡ Giải Pháp Nhanh (5 phút)

### 1. Kiểm Tra Hash Secret

```bash
# Xem hash secret hiện tại
type src\main\resources\application.yml | findstr hash-secret
```

**Kết quả:**
```yaml
hash-secret: "2IJC6NG82IYYVY5AZZUSZD95LQPRNT8W"
```

### 2. Đăng Nhập VNPay Sandbox

1. Vào: https://sandbox.vnpayment.vn/merchantv2/
2. Đăng nhập với tài khoản của bạn
3. Vào: **Cấu hình** → **Thông tin tích hợp**
4. Copy **Hash Secret** (Secret Key)

### 3. So Sánh

- Hash secret trong code: `2IJC6NG82IYYVY5AZZUSZD95LQPRNT8W`
- Hash secret trên VNPay: `???`

**Nếu khác nhau** → Đây là nguyên nhân!

### 4. Update Code

Sửa file `src/main/resources/application.yml`:

```yaml
vnpay:
  tmn-code: "YOUR_TMN_CODE"
  hash-secret: "YOUR_CORRECT_HASH_SECRET"
```

### 5. Rebuild & Restart

```bash
# Rebuild
mvn clean package -DskipTests

# Restart backend
java -jar target/feap-ecommerce-1.0.0.war
```

### 6. Test Lại

1. Tạo đơn hàng mới
2. Chọn VNPay
3. Xác nhận thanh toán

**Nếu vẫn lỗi** → Xem logs backend:

```bash
# Tìm dòng này trong logs:
=== VNPay Payment URL Debug ===
Hash Secret (first 5 chars): 2IJC6...
```

So sánh 5 ký tự đầu với hash secret trên VNPay.

## 🎯 Các Lỗi Khác

### Lỗi: "No VNPay parameters found"

**Nguyên nhân:** Frontend không gửi đủ parameters

**Đã fix:** Code hiện tại đã gửi tất cả parameters

**Kiểm tra:** Xem file `frontend/src/pages/payment-callback.tsx` dòng 18:
```typescript
await paymentService.verifyVNPayCallback(router.query);
```

### Lỗi: "Signature mismatch" ở Backend

**Nguyên nhân:** Hash secret không khớp

**Giải pháp:** Làm theo 6 bước ở trên

### Lỗi: VNPay không redirect về

**Nguyên nhân:** Return URL sai

**Kiểm tra:**
```yaml
vnpay:
  return-url: "http://localhost:3001/payment-callback"
```

Port phải khớp với frontend (thường là 3001 hoặc 3000).

## 📋 Checklist 30 Giây

- [ ] Hash secret đúng?
- [ ] TMN code đúng?
- [ ] Backend đã rebuild?
- [ ] Backend đang chạy?
- [ ] Frontend đang chạy?

## 🆘 Vẫn Không Được?

Gửi cho mình:

1. Logs backend (phần "VNPay Payment URL Debug")
2. Screenshot lỗi trên VNPay
3. Hash secret (5 ký tự đầu) trong code vs trên VNPay

---

**Thời gian fix:** 5-10 phút  
**Độ khó:** ⭐⭐☆☆☆
