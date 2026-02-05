# Quick API Test Script

## Test Manager API Endpoints

### 1. Test Dashboard Stats
```bash
# Với token (thay YOUR_TOKEN bằng token thực)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8081/api/manager/dashboard/stats
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "totalProducts": 25,
    "activeProducts": 20,
    "outOfStockProducts": 3,
    "hiddenProducts": 2,
    "totalOrders": 45,
    "pendingOrders": 5,
    "shippingOrders": 10,
    "completedOrders": 30,
    "totalRevenue": 150000000,
    "todayRevenue": 5000000,
    "weekRevenue": 35000000,
    "monthRevenue": 120000000
  }
}
```

### 2. Test Update Product Visibility
```bash
# Ẩn sản phẩm (productId = 1)
curl -X PATCH \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"isActive": false}' \
  http://localhost:8081/api/manager/products/1/visibility
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Product visibility updated successfully",
  "data": {
    "id": 1,
    "name": "iPhone 15 Pro Max",
    "isActive": false,
    ...
  }
}
```

### 3. Test Update Variant Stock
```bash
# Cập nhật tồn kho (variantId = 1, stock = 100)
curl -X PATCH \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"stockQuantity": 100}' \
  http://localhost:8081/api/manager/variants/1/stock
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Stock updated successfully",
  "data": {
    "id": 1,
    "sku": "IP15PM-256-TN",
    "stockQuantity": 100,
    ...
  }
}
```

---

## Get Token from Browser

1. Đăng nhập vào http://localhost:3000/login
2. Mở DevTools (F12)
3. Console tab, chạy:
```javascript
localStorage.getItem('token')
```
4. Copy token và thay vào YOUR_TOKEN ở trên

---

## Test Without Token (Should get 401)

```bash
curl http://localhost:8081/api/manager/dashboard/stats
```

**Expected**: 401 Unauthorized

---

## Verify Backend Endpoints Exist

```bash
# Check if backend is running
curl http://localhost:8081/actuator/health

# List all endpoints (if actuator is enabled)
curl http://localhost:8081/actuator/mappings
```
