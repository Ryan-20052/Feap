# Hệ Thống Voucher - Tài Liệu Triển Khai

## Tổng Quan
Hệ thống voucher/mã giảm giá đã được triển khai đầy đủ cho FEAP E-commerce, bao gồm backend API và frontend quản lý.

## Backend Implementation

### 1. Entity - `Voucher.java`
**Đường dẫn:** `src/main/java/com/feap/entity/Voucher.java`

**Các trường dữ liệu:**
- `code`: Mã voucher (unique, uppercase)
- `discountType`: Loại giảm giá (PERCENTAGE hoặc FIXED_AMOUNT)
- `discountValue`: Giá trị giảm
- `minOrderAmount`: Giá trị đơn hàng tối thiểu
- `maxDiscountAmount`: Số tiền giảm tối đa (cho loại %)
- `startDate`, `endDate`: Thời gian hiệu lực
- `usageLimit`: Giới hạn số lần sử dụng
- `usedCount`: Số lần đã sử dụng
- `isActive`: Trạng thái kích hoạt

### 2. Repository - `VoucherRepository.java`
**Các query methods:**
- `findByCode(String code)`: Tìm voucher theo mã
- `findByFilters()`: Lọc voucher theo keyword và trạng thái
- `findValidVoucher()`: Tìm voucher hợp lệ (kiểm tra ngày, số lần dùng)

### 3. Service - `VoucherService.java`
**Các phương thức chính:**
- `createVoucher()`: Tạo voucher mới
- `updateVoucher()`: Cập nhật voucher
- `deleteVoucher()`: Xóa voucher
- `calculateDiscount()`: Tính toán số tiền giảm
- `applyVoucher()`: Áp dụng voucher (tăng usedCount)

**Logic tính toán:**
- **PERCENTAGE**: `discount = orderTotal * (discountValue / 100)`
  - Giới hạn bởi `maxDiscountAmount` nếu có
- **FIXED_AMOUNT**: `discount = discountValue`
- Kiểm tra `minOrderAmount`
- Discount không vượt quá tổng đơn hàng

### 4. Controller - `VoucherController.java`
**Endpoint:** `/api/vouchers`

**Admin endpoints (yêu cầu ROLE_ADMIN):**
- `GET /api/vouchers` - Lấy danh sách voucher (có phân trang, lọc)
- `POST /api/vouchers` - Tạo voucher mới
- `PUT /api/vouchers/{id}` - Cập nhật voucher
- `DELETE /api/vouchers/{id}` - Xóa voucher

**Public endpoint:**
- `POST /api/vouchers/validate` - Validate và tính toán giảm giá
  ```json
  Request: { "code": "SALE50", "orderTotal": 500000 }
  Response: { "success": true, "data": 250000 }
  ```

### 5. Tích hợp vào Order
**Cập nhật `Order.java`:**
- Thêm trường `voucherCode`

**Cập nhật `CreateOrderRequest.java`:**
- Thêm trường `voucherCode`

**Cập nhật `OrderService.java`:**
- Inject `VoucherService`
- Trong `createOrder()`:
  1. Tính subtotal từ các items
  2. Nếu có voucherCode, gọi `calculateDiscount()`
  3. Set `discountAmount` và `voucherCode` vào Order
  4. Gọi `applyVoucher()` để tăng usedCount
  5. Tính `totalAmount` = subtotal - discount + shipping + tax

## Frontend Implementation

### 1. Service - `voucher.ts`
**Đường dẫn:** `frontend/src/services/voucher.ts`

**Interface:**
```typescript
interface Voucher {
  id: number;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  startDate?: string;
  endDate?: string;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
}
```

**Methods:**
- `getVouchers()`: Lấy danh sách
- `createVoucher()`: Tạo mới
- `updateVoucher()`: Cập nhật
- `deleteVoucher()`: Xóa
- `validateVoucher()`: Validate mã

### 2. Admin Page - `admin/vouchers.tsx`
**Đường dẫn:** `frontend/src/pages/admin/vouchers.tsx`

**Tính năng:**
- ✅ Danh sách voucher với phân trang
- ✅ Tìm kiếm theo mã
- ✅ Lọc theo trạng thái (Active/Inactive)
- ✅ Modal tạo/sửa voucher
- ✅ Xóa voucher
- ✅ Hiển thị thông tin: mã, loại giảm, đơn tối thiểu, số lần dùng, ngày hết hạn

**Form fields:**
- Mã voucher (uppercase tự động)
- Loại giảm giá (% hoặc VNĐ)
- Giá trị giảm
- Đơn hàng tối thiểu
- Giảm tối đa
- Ngày bắt đầu/kết thúc
- Giới hạn sử dụng
- Trạng thái kích hoạt

## Cách Sử Dụng

### 1. Tạo Voucher (Admin)
1. Truy cập `/admin/vouchers`
2. Click "Tạo Voucher Mới"
3. Nhập thông tin:
   - Mã: `SALE50`
   - Loại: Phần trăm
   - Giá trị: 50
   - Đơn tối thiểu: 100000
   - Giảm tối đa: 500000
   - Giới hạn: 100 lần
4. Click "Tạo mới"

### 2. Áp Dụng Voucher (User - Checkout)
**Cần implement trong trang Checkout:**
```typescript
// 1. User nhập mã voucher
const [voucherCode, setVoucherCode] = useState('');
const [discount, setDiscount] = useState(0);

// 2. Validate voucher
const handleApplyVoucher = async () => {
  const result = await voucherService.validateVoucher(voucherCode, cartTotal);
  if (result.success) {
    setDiscount(result.data);
    toast.success('Áp dụng voucher thành công!');
  }
};

// 3. Gửi voucherCode khi tạo order
const orderData = {
  items: [...],
  voucherCode: voucherCode, // <-- Thêm vào request
  // ... other fields
};
```

### 3. Database Migration
**Cần chạy để tạo bảng `vouchers`:**
```sql
CREATE TABLE vouchers (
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
    updated_at DATETIME
);

-- Thêm cột voucherCode vào bảng orders
ALTER TABLE orders ADD COLUMN voucher_code VARCHAR(255);
```

## Ví Dụ Sử Dụng

### Voucher giảm 20%
```json
{
  "code": "SALE20",
  "discountType": "PERCENTAGE",
  "discountValue": 20,
  "minOrderAmount": 200000,
  "maxDiscountAmount": 100000,
  "usageLimit": 50
}
```
- Đơn 300k → Giảm 60k (20%)
- Đơn 1 triệu → Giảm 100k (max)

### Voucher giảm cố định 50k
```json
{
  "code": "FREESHIP50",
  "discountType": "FIXED_AMOUNT",
  "discountValue": 50000,
  "minOrderAmount": 0
}
```
- Mọi đơn hàng → Giảm 50k

## Các Bước Tiếp Theo (TODO)

1. **Tích hợp vào Checkout Page:**
   - Thêm input nhập mã voucher
   - Button "Áp dụng"
   - Hiển thị số tiền giảm
   - Gửi voucherCode khi tạo order

2. **Hiển thị voucher cho User:**
   - Trang danh sách voucher khả dụng
   - Copy mã voucher dễ dàng

3. **Nâng cao:**
   - Voucher cho sản phẩm cụ thể
   - Voucher cho user cụ thể (loyalty program)
   - Email marketing với voucher

## Testing

### Test Case 1: Tạo Voucher
```bash
POST /api/vouchers
{
  "code": "TEST50",
  "discountType": "PERCENTAGE",
  "discountValue": 50,
  "isActive": true
}
```

### Test Case 2: Validate Voucher
```bash
POST /api/vouchers/validate
{
  "code": "TEST50",
  "orderTotal": 100000
}
# Expected: 50000 (50% of 100k)
```

### Test Case 3: Apply trong Order
```bash
POST /api/orders
{
  "items": [...],
  "voucherCode": "TEST50",
  ...
}
# Order.discountAmount should be calculated
# Voucher.usedCount should increase
```

## Kết Luận
Hệ thống voucher đã được triển khai đầy đủ backend và admin frontend. Cần tích hợp thêm vào trang Checkout để user có thể sử dụng.
