# LUỒNG BÁN HÀNG E-COMMERCE - FEAP

## 📋 Tổng quan

Tài liệu này mô tả chi tiết luồng bán hàng từ khi khách hàng chọn sản phẩm đến khi hoàn tất đơn hàng, bao gồm 2 phương thức thanh toán: **COD** (Cash on Delivery) và **VNPay**.

---

## 🔄 LUỒNG BÁN HÀNG HOÀN CHỈNH

### **1. Duyệt sản phẩm và Thêm vào giỏ hàng**

#### Frontend:
- **Trang**: `/products` hoặc `/products/[id]`
- **Component**: `ProductCard`, `ProductDetail`
- **Store**: `cartStore.ts` (Zustand + localStorage)

#### Quy trình:
1. Khách hàng xem danh sách sản phẩm
2. Chọn biến thể (màu sắc, dung lượng, kích thước)
3. Nhấn "Thêm vào giỏ hàng"
4. Dữ liệu được lưu vào:
   - Zustand store (state management)
   - localStorage (persist data)

```typescript
// cartStore.ts
addItem: (variant: ProductVariant, quantity: number) => {
  // Kiểm tra tồn kho
  if (quantity > variant.stockQuantity) {
    toast.error('Không đủ hàng trong kho');
    return;
  }
  
  // Thêm vào giỏ hoặc cập nhật số lượng
  // Lưu vào localStorage tự động
}
```

---

### **2. Xem và Quản lý Giỏ hàng**

#### Frontend:
- **Trang**: `/cart`
- **Component**: `CartPage`

#### Chức năng:
- Xem danh sách sản phẩm trong giỏ
- Cập nhật số lượng
- Xóa sản phẩm
- Xem tổng tiền tạm tính
- Nhấn "Thanh toán" → chuyển đến `/checkout`

---

### **3. Nhập thông tin giao hàng (Checkout)**

#### Frontend:
- **Trang**: `/checkout`
- **Component**: `CheckoutPage`

#### Quy trình:
1. **Kiểm tra đăng nhập**:
   ```typescript
   const token = localStorage.getItem('token');
   if (!token) {
     toast.error('Vui lòng đăng nhập để đặt hàng');
     router.push('/login?redirect=/checkout');
     return;
   }
   ```

2. **Nhập thông tin giao hàng**:
   - Họ tên (*bắt buộc*)
   - Số điện thoại (*bắt buộc*, validate 10-11 số)
   - Địa chỉ chi tiết (*bắt buộc*)
   - Tỉnh/Thành phố (tùy chọn)
   - Quận/Huyện (tùy chọn)
   - Phường/Xã (tùy chọn)
   - Ghi chú (tùy chọn)

3. **Chọn phương thức thanh toán**:
   - ☑️ COD (Thanh toán khi nhận hàng)
   - ☑️ VNPay (Thanh toán online)

4. **Xác nhận đơn hàng**:
   - Xem lại sản phẩm
   - Xem phí vận chuyển (miễn phí nếu > 500,000đ)
   - Xem tổng tiền

---

### **4. Tạo đơn hàng (Submit Order)**

#### Frontend Request:
```typescript
const orderRequest: CreateOrderRequest = {
  items: [
    {
      productVariantId: 1,
      quantity: 2
    }
  ],
  shippingName: "Nguyễn Văn A",
  shippingPhone: "0912345678",
  shippingAddress: "123 Đường ABC",
  shippingCity: "Hà Nội",
  shippingDistrict: "Cầu Giấy",
  shippingWard: "Dịch Vọng",
  notes: "Giao giờ hành chính",
  paymentMethod: "COD" // hoặc "VNPAY"
};

const response = await apiService.post('/orders', orderRequest);
```

#### Backend Processing:

**Controller**: `OrderController.java`
```java
@PostMapping
@PreAuthorize("hasRole('USER') or hasRole('MANAGER') or hasRole('ADMIN')")
public ResponseEntity<ApiResponse<Map<String, Object>>> createOrder(
    @Valid @RequestBody CreateOrderRequest request,
    HttpServletRequest httpRequest) {
    
    Long userId = authService.getCurrentUserId();
    Order order = orderService.createOrder(request, userId);
    
    Map<String, Object> response = new HashMap<>();
    response.put("order", order);
    
    // Nếu chọn VNPay, tạo payment URL
    if ("VNPAY".equals(request.getPaymentMethod())) {
        String paymentUrl = orderService.createVNPayPaymentUrl(order.getId(), ipAddress);
        response.put("paymentUrl", paymentUrl);
    }
    
    return ResponseEntity.ok(ApiResponse.success("Order created successfully", response));
}
```

**Service**: `OrderService.java`
```java
@Transactional
public Order createOrder(CreateOrderRequest request, Long userId) {
    // 1. Tạo đơn hàng
    Order order = Order.builder()
        .orderNumber(generateOrderNumber())
        .user(user)
        .status(Order.OrderStatus.PENDING_CONFIRM)
        .paymentStatus(Order.PaymentStatus.PENDING)
        .paymentMethod(request.getPaymentMethod())
        .shippingName(request.getShippingName())
        // ... các thông tin khác
        .build();
    
    // 2. Xử lý từng sản phẩm
    for (OrderItemRequest itemRequest : request.getItems()) {
        ProductVariant variant = productVariantRepository
            .findByIdWithLock(itemRequest.getProductVariantId())
            .orElseThrow();
        
        // 3. Kiểm tra tồn kho
        if (variant.getAvailableQuantity() < itemRequest.getQuantity()) {
            throw new RuntimeException("Insufficient stock");
        }
        
        // 4. Giữ hàng (reserve stock)
        variant.reserveStock(itemRequest.getQuantity());
        productVariantRepository.save(variant);
        
        // 5. Tạo order item
        OrderItem orderItem = OrderItem.builder()
            .order(order)
            .productVariant(variant)
            .quantity(itemRequest.getQuantity())
            .unitPrice(variant.getPrice())
            .build();
        
        orderItems.add(orderItem);
    }
    
    // 6. Tính tổng tiền và lưu đơn hàng
    order.setOrderItems(orderItems);
    order.calculateTotalAmount();
    
    return orderRepository.save(order);
}
```

---

### **5A. Luồng COD (Thanh toán khi nhận hàng)**

#### Frontend:
```typescript
if (response.success && response.data) {
  clearCart(); // Xóa giỏ hàng
  toast.success('Đặt hàng thành công!');
  router.push(`/orders/${response.data.order.id}?success=true`);
}
```

#### Backend:
- Đơn hàng được tạo với:
  - `status`: `PENDING_CONFIRM` (Chờ xác nhận)
  - `paymentStatus`: `PENDING` (Chưa thanh toán)
  - `paymentMethod`: `COD`

#### Quy trình tiếp theo:
1. **Admin xác nhận đơn** → `status`: `PACKING` (Đang đóng gói)
2. **Admin giao hàng** → `status`: `SHIPPING` (Đang giao)
3. **Khách nhận hàng và thanh toán** → `status`: `SUCCESS`, `paymentStatus`: `PAID`

---

### **5B. Luồng VNPay (Thanh toán online)**

#### Frontend:
```typescript
if (formData.paymentMethod === 'VNPAY' && response.data.paymentUrl) {
  toast.success('Đang chuyển đến trang thanh toán VNPay...');
  window.location.href = response.data.paymentUrl; // Redirect đến VNPay
}
```

#### Backend - Tạo Payment URL:

**Service**: `VNPayService.java`
```java
public String createPaymentUrl(Order order, String ipAddress) {
    Map<String, String> vnpParams = new HashMap<>();
    
    vnpParams.put("vnp_Version", "2.1.0");
    vnpParams.put("vnp_Command", "pay");
    vnpParams.put("vnp_TmnCode", vnpTmnCode);
    vnpParams.put("vnp_Amount", String.valueOf(order.getTotalAmount().longValue() * 100));
    vnpParams.put("vnp_CurrCode", "VND");
    vnpParams.put("vnp_TxnRef", order.getOrderNumber());
    vnpParams.put("vnp_OrderInfo", "Thanh toan don hang " + order.getOrderNumber());
    vnpParams.put("vnp_OrderType", "other");
    vnpParams.put("vnp_Locale", "vn");
    vnpParams.put("vnp_ReturnUrl", vnpReturnUrl);
    vnpParams.put("vnp_IpAddr", ipAddress);
    
    // Tạo secure hash và build URL
    String queryUrl = buildQueryUrl(vnpParams);
    String secureHash = hmacSHA512(vnpHashSecret, queryUrl);
    
    return vnpUrl + "?" + queryUrl + "&vnp_SecureHash=" + secureHash;
}
```

#### Quy trình VNPay:
1. **Khách hàng được redirect đến VNPay**
2. **Khách hàng chọn phương thức thanh toán** (ATM, Visa, MasterCard, QR Code)
3. **Nhập thông tin thanh toán**
4. **VNPay xử lý giao dịch**
5. **VNPay redirect về `vnp_ReturnUrl`** với kết quả

#### Backend - Xử lý kết quả VNPay:

**Controller**: `PaymentController.java`
```java
@GetMapping("/vnpay-return")
public String vnpayReturn(@RequestParam Map<String, String> params) {
    // 1. Validate secure hash
    if (!vnPayService.validateSignature(params)) {
        return "redirect:/payment/failed?message=Invalid signature";
    }
    
    // 2. Lấy thông tin
    String responseCode = params.get("vnp_ResponseCode");
    String orderNumber = params.get("vnp_TxnRef");
    String transactionId = params.get("vnp_TransactionNo");
    
    // 3. Cập nhật đơn hàng
    Order order = orderRepository.findByOrderNumber(orderNumber);
    orderService.handleVNPayReturn(transactionId, responseCode, order.getId());
    
    // 4. Redirect
    if ("00".equals(responseCode)) {
        return "redirect:/orders/" + order.getId() + "?success=true";
    } else {
        return "redirect:/payment/failed?orderId=" + order.getId();
    }
}
```

**Service**: `OrderService.java`
```java
@Transactional
public void handleVNPayReturn(String vnpayTransactionId, String responseCode, Long orderId) {
    Order order = orderRepository.findById(orderId).orElseThrow();
    
    order.setVnpayTransactionId(vnpayTransactionId);
    order.setVnpayResponseCode(responseCode);
    
    if ("00".equals(responseCode)) {
        // Thanh toán thành công
        order.setPaymentStatus(Order.PaymentStatus.PAID);
        confirmOrder(order); // Xác nhận đơn hàng và trừ kho
    } else {
        // Thanh toán thất bại
        order.setPaymentStatus(Order.PaymentStatus.FAILED);
        rollbackInventory(order); // Hoàn lại hàng đã giữ
    }
    
    orderRepository.save(order);
}
```

---

### **6. Quản lý Tồn kho (Inventory Management)**

#### Các trạng thái tồn kho:

**Entity**: `ProductVariant.java`
```java
@Column(nullable = false)
private Integer stockQuantity = 0; // Tổng số hàng trong kho

@Column(nullable = false)
private Integer reservedQuantity = 0; // Số hàng đang giữ (chưa xác nhận)

// Số hàng có thể bán
public Integer getAvailableQuantity() {
    return stockQuantity - reservedQuantity;
}
```

#### Các thao tác:

1. **Giữ hàng** (khi tạo đơn):
```java
public void reserveStock(int quantity) {
    if (getAvailableQuantity() < quantity) {
        throw new RuntimeException("Insufficient stock");
    }
    this.reservedQuantity += quantity;
}
```

2. **Xác nhận bán** (khi thanh toán thành công hoặc admin xác nhận):
```java
public void confirmSale(int quantity) {
    this.stockQuantity -= quantity;
    this.reservedQuantity -= quantity;
}
```

3. **Hoàn lại hàng** (khi hủy đơn hoặc thanh toán thất bại):
```java
public void releaseReservedStock(int quantity) {
    this.reservedQuantity -= quantity;
}
```

---

### **7. Trạng thái Đơn hàng**

#### Order Status Flow:
```
PENDING_CONFIRM (Chờ xác nhận)
    ↓
PACKING (Đang đóng gói)
    ↓
SHIPPING (Đang giao hàng)
    ↓
SUCCESS (Hoàn thành)

Hoặc:
CANCELLED (Đã hủy) - có thể hủy từ PENDING_CONFIRM hoặc PACKING
```

#### Payment Status:
- `PENDING`: Chưa thanh toán
- `PAID`: Đã thanh toán
- `FAILED`: Thanh toán thất bại

---

### **8. Xem Chi tiết Đơn hàng**

#### Frontend:
- **Trang**: `/orders/[id]`
- **Component**: `OrderDetailPage`

#### Hiển thị:
- Thông tin đơn hàng (mã đơn, ngày đặt, trạng thái)
- Thông tin giao hàng
- Danh sách sản phẩm
- Tổng tiền
- Lịch sử trạng thái
- Nút hủy đơn (nếu có thể)

---

### **9. Quản lý Đơn hàng (Admin)**

#### Frontend:
- **Trang**: `/admin/orders`
- **Component**: `AdminOrdersPage`

#### Chức năng:
- Xem danh sách đơn hàng
- Lọc theo trạng thái, phương thức thanh toán
- Tìm kiếm theo mã đơn
- Cập nhật trạng thái đơn hàng
- Xem chi tiết đơn hàng

---

## 🔐 BẢO MẬT VÀ XÁC THỰC

### Authentication Flow:

1. **Kiểm tra token trước khi checkout**:
```typescript
const token = localStorage.getItem('token');
if (!token) {
  router.push('/login?redirect=/checkout');
  return;
}
```

2. **Gửi token trong mỗi request**:
```typescript
// api.ts - Request Interceptor
config.headers.Authorization = `Bearer ${token}`;
```

3. **Xử lý lỗi 401**:
```typescript
// api.ts - Response Interceptor
if (error.response?.status === 401) {
  localStorage.removeItem('token');
  if (!window.location.pathname.includes('/checkout')) {
    window.location.href = '/login';
  }
}
```

4. **Backend validation**:
```java
@PreAuthorize("hasRole('USER') or hasRole('MANAGER') or hasRole('ADMIN')")
public ResponseEntity<...> createOrder(...) {
    Long userId = authService.getCurrentUserId();
    // Chỉ user đã đăng nhập mới tạo được đơn
}
```

---

## ⚠️ XỬ LÝ LỖI

### Frontend Error Handling:

```typescript
try {
  const response = await apiService.post('/orders', orderRequest);
  // Success handling
} catch (error: any) {
  if (error.response?.status === 401) {
    toast.error('Phiên đăng nhập đã hết hạn');
    router.push('/login?redirect=/checkout');
  } else if (error.response?.status === 400) {
    toast.error('Thông tin đơn hàng không hợp lệ');
  } else if (error.response?.data?.message) {
    toast.error(error.response.data.message);
  } else {
    toast.error('Có lỗi xảy ra. Vui lòng thử lại');
  }
}
```

### Backend Error Handling:

```java
try {
    Order order = orderService.createOrder(request, userId);
    return ResponseEntity.ok(ApiResponse.success("Order created successfully", response));
} catch (Exception e) {
    return ResponseEntity.badRequest()
        .body(ApiResponse.error("Failed to create order: " + e.getMessage()));
}
```

---

## 📊 BIỂU ĐỒ LUỒNG

```
[Khách hàng] → [Xem sản phẩm] → [Thêm vào giỏ] → [Xem giỏ hàng]
                                                        ↓
                                                [Kiểm tra đăng nhập]
                                                        ↓
                                        [Nhập thông tin giao hàng]
                                                        ↓
                                        [Chọn phương thức thanh toán]
                                                        ↓
                                        ┌───────────────┴───────────────┐
                                        ↓                               ↓
                                    [COD]                           [VNPay]
                                        ↓                               ↓
                            [Tạo đơn - Giữ hàng]            [Tạo đơn - Giữ hàng]
                                        ↓                               ↓
                            [Chờ admin xác nhận]            [Redirect đến VNPay]
                                        ↓                               ↓
                                [Đóng gói]                  [Khách thanh toán]
                                        ↓                               ↓
                                [Giao hàng]                 ┌───────────┴──────────┐
                                        ↓                   ↓                      ↓
                            [Khách nhận hàng]         [Thành công]           [Thất bại]
                                        ↓                   ↓                      ↓
                            [Thanh toán COD]        [Xác nhận đơn]        [Hoàn hàng]
                                        ↓                   ↓                      ↓
                                [Hoàn thành]            [Đóng gói]            [Hủy đơn]
                                                            ↓
                                                        [Giao hàng]
                                                            ↓
                                                        [Hoàn thành]
```

---

## 🎯 CHECKLIST TRIỂN KHAI

### Frontend:
- ✅ Trang sản phẩm (`/products`)
- ✅ Giỏ hàng (`/cart`)
- ✅ Checkout (`/checkout`)
- ✅ Chi tiết đơn hàng (`/orders/[id]`)
- ✅ Danh sách đơn hàng (`/orders`)
- ✅ Quản lý đơn hàng admin (`/admin/orders`)
- ✅ Authentication check
- ✅ Error handling
- ✅ Toast notifications

### Backend:
- ✅ Order Entity
- ✅ OrderItem Entity
- ✅ OrderController
- ✅ OrderService
- ✅ VNPayService
- ✅ Inventory management
- ✅ Transaction handling
- ✅ Authentication & Authorization
- ✅ Error handling

### Database:
- ✅ orders table
- ✅ order_items table
- ✅ Foreign keys
- ✅ Indexes
- ✅ Constraints

---

## 🔧 CẤU HÌNH VNPAY

### Application Properties:
```properties
# VNPay Configuration
vnpay.tmn-code=YOUR_TMN_CODE
vnpay.hash-secret=YOUR_HASH_SECRET
vnpay.url=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
vnpay.return-url=http://localhost:3000/payment/vnpay-return
```

### Environment Variables (.env.local):
```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api
```

---

## 📝 GHI CHÚ QUAN TRỌNG

1. **Luôn kiểm tra đăng nhập** trước khi cho phép checkout
2. **Validate dữ liệu** ở cả frontend và backend
3. **Xử lý lỗi** một cách rõ ràng và thân thiện với người dùng
4. **Quản lý tồn kho** chặt chẽ với transaction
5. **Bảo mật** token và thông tin thanh toán
6. **Test kỹ** cả 2 luồng COD và VNPay
7. **Log** các thao tác quan trọng để debug

---

## 🚀 HƯỚNG PHÁT TRIỂN

1. **Email notification** khi đơn hàng thay đổi trạng thái
2. **SMS notification** cho khách hàng
3. **Tracking number** cho đơn hàng
4. **Review & Rating** sau khi nhận hàng
5. **Voucher & Discount** system
6. **Loyalty points** program
7. **Multiple payment methods** (Momo, ZaloPay, etc.)
8. **Order analytics** dashboard

---

**Tài liệu được tạo bởi**: FEAP Development Team  
**Ngày cập nhật**: 2026-01-29  
**Phiên bản**: 1.0
