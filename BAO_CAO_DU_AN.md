# BÁO CÁO DỰ ÁN FEAP E-COMMERCE

## 1. THÔNG TIN TỔNG QUAN

**Tên dự án:** FEAP E-Commerce Platform  
**Mô tả:** Hệ thống thương mại điện tử bán sản phẩm công nghệ  
**Phiên bản:** 1.0.0  
**Ngày hoàn thành:** 2026

---

## 2. KIẾN TRÚC HỆ THỐNG

### 2.1 Kiến trúc tổng thể
```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Frontend      │ ◄─────► │    Backend      │ ◄─────► │    Database     │
│   (Next.js)     │  REST   │  (Spring Boot)  │   JPA   │    (MySQL)      │
│   Port: 3001    │   API   │   Port: 8080    │         │   Port: 3306    │
└─────────────────┘         └─────────────────┘         └─────────────────┘
                                     │
                                     ▼
                            ┌─────────────────┐
                            │   VNPay API     │
                            │  (Payment)      │
                            └─────────────────┘
```

### 2.2 Mô hình kiến trúc
- **Frontend:** Single Page Application (SPA) với Server-Side Rendering (SSR)
- **Backend:** RESTful API với kiến trúc 3 lớp (Controller - Service - Repository)
- **Database:** Relational Database với MySQL
- **Authentication:** JWT Token-based Authentication

---

## 3. CÔNG NGHỆ SỬ DỤNG

### 3.1 Backend
| Công nghệ | Phiên bản | Mục đích |
|-----------|-----------|----------|
| Java | 17 | Ngôn ngữ lập trình |
| Spring Boot | 3.2.0 | Framework backend |
| Spring Security | 3.2.0 | Bảo mật & xác thực |
| Spring Data JPA | 3.2.0 | ORM & Database access |
| MySQL | 8.0 | Cơ sở dữ liệu |
| Maven | 3.9+ | Build tool |
| Lombok | 1.18.30 | Code generation |
| JWT | 0.11.5 | Token authentication |

### 3.2 Frontend
| Công nghệ | Phiên bản | Mục đích |
|-----------|-----------|----------|
| Next.js | 14.0.4 | React framework |
| React | 18.2.0 | UI library |
| TypeScript | 5.3.3 | Type-safe JavaScript |
| Zustand | 4.4.7 | State management |
| React Query | 5.14.2 | Data fetching |
| Axios | 1.6.2 | HTTP client |
| Lucide React | 0.294.0 | Icon library |
| React Hot Toast | 2.4.1 | Notifications |

### 3.3 Styling
- **Inline CSS:** Sử dụng cho tất cả pages (trừ login)
- **Tailwind CSS:** Chỉ dùng cho trang login

---

## 4. CẤU TRÚC DỰ ÁN

### 4.1 Backend Structure
```
src/main/java/com/feap/
├── controller/          # REST API endpoints
│   ├── AuthController.java
│   ├── ProductController.java
│   ├── OrderController.java
│   ├── AdminController.java
│   ├── ManagerController.java
│   └── PaymentController.java
├── service/            # Business logic
│   ├── AuthService.java
│   ├── ProductService.java
│   ├── OrderService.java
│   ├── UserService.java
│   ├── ManagerService.java
│   └── VNPayService.java
├── repository/         # Data access layer
│   ├── UserRepository.java
│   ├── ProductRepository.java
│   ├── OrderRepository.java
│   └── ProductVariantRepository.java
├── entity/            # Database entities
│   ├── User.java
│   ├── Role.java
│   ├── Product.java
│   ├── ProductVariant.java
│   ├── Order.java
│   └── OrderItem.java
├── dto/               # Data transfer objects
│   ├── request/
│   └── response/
├── security/          # Security configuration
│   ├── SecurityConfig.java
│   ├── JwtTokenProvider.java
│   ├── JwtAuthenticationFilter.java
│   └── CustomUserDetailsService.java
└── exception/         # Exception handling
    └── GlobalExceptionHandler.java
```

### 4.2 Frontend Structure
```
frontend/src/
├── pages/              # Next.js pages (routes)
│   ├── index.tsx       # Home page
│   ├── login.tsx       # Login page
│   ├── register.tsx    # Register page
│   ├── profile.tsx     # User profile
│   ├── cart.tsx        # Shopping cart
│   ├── checkout.tsx    # Checkout page
│   ├── products/       # Product pages
│   │   ├── index.tsx   # Product listing
│   │   └── [slug].tsx  # Product detail
│   ├── orders/         # Order pages
│   │   ├── index.tsx   # Order list
│   │   └── [id].tsx    # Order detail
│   └── admin/          # Admin pages
│       ├── index.tsx   # Dashboard
│       ├── products.tsx
│       ├── orders.tsx
│       ├── users.tsx
│       ├── analytics.tsx
│       └── settings.tsx
├── components/         # Reusable components
│   └── common/
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── Loading.tsx
├── services/          # API services
│   ├── api.ts         # Base API config
│   ├── auth.ts        # Auth services
│   ├── products.ts    # Product services
│   ├── orders.ts      # Order services
│   └── admin.ts       # Admin services
├── store/             # State management
│   ├── authStore.ts   # Auth state
│   └── cartStore.ts   # Cart state
├── types/             # TypeScript types
│   └── index.ts
└── utils/             # Utility functions
    ├── helpers.ts
    └── exportUtils.ts
```

---

## 5. CHỨC NĂNG CHÍNH

### 5.1 Người dùng (User)
- ✅ Đăng ký, đăng nhập, quản lý thông tin cá nhân
- ✅ Xem danh sách sản phẩm với tìm kiếm, lọc, sắp xếp
- ✅ Xem chi tiết sản phẩm, chọn variant (màu sắc, dung lượng)
- ✅ Thêm sản phẩm vào giỏ hàng, cập nhật số lượng
- ✅ Đặt hàng với thông tin giao hàng
- ✅ Thanh toán COD hoặc VNPay
- ✅ Xem lịch sử đơn hàng, chi tiết đơn hàng
- ✅ Hủy đơn hàng (khi chưa xác nhận)

### 5.2 Quản lý (Manager)
- ✅ Tất cả chức năng của User
- ✅ Xem dashboard thống kê
- ✅ Quản lý sản phẩm (xem, cập nhật trạng thái, tồn kho)
- ✅ Quản lý đơn hàng (xem, cập nhật trạng thái)
- ✅ Xuất báo cáo Excel

### 5.3 Quản trị viên (Admin)
- ✅ Tất cả chức năng của Manager
- ✅ Quản lý người dùng
- ✅ Xem báo cáo & phân tích
- ✅ Cài đặt hệ thống

---

## 6. CƠ SỞ DỮ LIỆU

### 6.1 Database Schema
```sql
users
├── id (PK)
├── username
├── email
├── password
├── full_name
├── phone
├── address
├── status
├── role (ADMIN/MANAGER/USER)
└── timestamps

products
├── id (PK)
├── name
├── slug
├── description
├── short_description
├── main_image
├── brand
├── category
├── status
└── timestamps

product_variants
├── id (PK)
├── product_id (FK)
├── sku
├── price
├── compare_price
├── color
├── storage
├── stock_quantity
├── reserved_quantity
├── status
└── timestamps

orders
├── id (PK)
├── user_id (FK)
├── order_number
├── status
├── payment_status
├── payment_method
├── shipping_info
├── amounts (subtotal, shipping, tax, discount, total)
└── timestamps

order_items
├── id (PK)
├── order_id (FK)
├── product_variant_id (FK)
├── quantity
├── unit_price
└── product_info (snapshot)
```

### 6.2 Relationships
- User 1:N Orders
- Product 1:N ProductVariants
- Order 1:N OrderItems
- ProductVariant 1:N OrderItems

---

## 7. API ENDPOINTS

### 7.1 Authentication
```
POST   /auth/register          # Đăng ký
POST   /auth/login             # Đăng nhập
GET    /auth/profile           # Lấy thông tin user
PUT    /auth/profile           # Cập nhật thông tin
```

### 7.2 Products
```
GET    /products               # Danh sách sản phẩm
GET    /products/{slug}        # Chi tiết sản phẩm
GET    /products/featured      # Sản phẩm nổi bật
GET    /products/categories    # Danh sách danh mục
GET    /products/brands        # Danh sách thương hiệu
```

### 7.3 Orders
```
POST   /orders                 # Tạo đơn hàng
GET    /orders/my              # Đơn hàng của tôi
GET    /orders/{id}            # Chi tiết đơn hàng
PUT    /orders/{id}/cancel     # Hủy đơn hàng
```

### 7.4 Admin
```
GET    /admin/dashboard/stats  # Thống kê dashboard
GET    /admin/products         # Quản lý sản phẩm
PUT    /admin/products/{id}/status
PUT    /admin/products/variants/{id}/stock
GET    /admin/orders           # Quản lý đơn hàng
PUT    /admin/orders/{id}/status
GET    /admin/users            # Quản lý người dùng
```

### 7.5 Payment
```
POST   /payment/vnpay/create   # Tạo URL thanh toán VNPay
GET    /payment/vnpay/return   # Callback từ VNPay
```

---

## 8. BẢO MẬT

### 8.1 Authentication & Authorization
- **JWT Token:** Access token với thời gian hết hạn
- **Password:** Plain text (simplified for development)
- **Role-based Access Control:** USER, MANAGER, ADMIN
- **Protected Routes:** Middleware kiểm tra token và quyền

### 8.2 Security Features
- CORS configuration
- SQL Injection prevention (JPA/Hibernate)
- XSS protection
- CSRF protection (disabled for API)
- Input validation

---

## 9. QUẢN LÝ TRẠNG THÁI

### 9.1 Order Status Flow
```
PENDING_CONFIRM → PACKING → SHIPPING → SUCCESS
       ↓
   CANCELLED
```

### 9.2 Payment Status
- PENDING: Chờ thanh toán
- PAID: Đã thanh toán
- FAILED: Thanh toán thất bại
- REFUNDED: Đã hoàn tiền

### 9.3 Product Status
- ACTIVE: Đang bán
- INACTIVE: Ngừng bán
- OUT_OF_STOCK: Hết hàng

---

## 10. TÍNH NĂNG ĐẶC BIỆT

### 10.1 Inventory Management
- **Stock Reservation:** Giữ hàng khi tạo đơn
- **Stock Confirmation:** Xác nhận trừ kho khi thanh toán
- **Stock Rollback:** Hoàn kho khi hủy đơn
- **Low Stock Alert:** Cảnh báo tồn kho thấp

### 10.2 Payment Integration
- **COD:** Thanh toán khi nhận hàng
- **VNPay:** Cổng thanh toán online
- **Payment Callback:** Xử lý kết quả thanh toán

### 10.3 Export Features
- Export products to CSV/Excel
- Export orders to CSV/Excel
- Custom date range filtering

---

## 11. CẤU HÌNH HỆ THỐNG

### 11.1 Database Configuration
```yaml
Database: MySQL 8.0
Host: localhost
Port: 3306
Database: feap_ecommerce
Username: root
Password: sa123
```

### 11.2 Application Ports
```
Backend:  http://localhost:8080
Frontend: http://localhost:3001
```

### 11.3 Environment Variables
```properties
# Backend (application.yml)
spring.datasource.url=jdbc:mysql://localhost:3306/feap_ecommerce
spring.datasource.username=root
spring.datasource.password=sa123
jwt.secret=your-secret-key
jwt.expiration=86400000

# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8080
```

---

## 12. TÀI KHOẢN DEMO

| Username | Password | Role | Mô tả |
|----------|----------|------|-------|
| admin | admin123 | ADMIN | Quản trị viên |
| manager | manager123 | MANAGER | Quản lý |
| testuser | user123 | USER | Người dùng |

---

## 13. HƯỚNG DẪN CÀI ĐẶT & CHẠY

### 13.1 Yêu cầu hệ thống
- Java 17+
- Maven 3.9+
- Node.js 18+
- MySQL 8.0+

### 13.2 Cài đặt Backend
```bash
# Clone project
git clone <repository-url>

# Tạo database
mysql -u root -p
CREATE DATABASE feap_ecommerce;

# Chạy backend
mvn spring-boot:run
```

### 13.3 Cài đặt Frontend
```bash
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt dependencies
npm install

# Chạy development server
npm run dev
```

### 13.4 Chạy toàn bộ hệ thống
```bash
# Sử dụng script tự động
start-dev.bat
```

---

## 14. TESTING

### 14.1 Test Coverage
- Unit Tests: Service layer
- Integration Tests: API endpoints
- Manual Testing: UI/UX flows

### 14.2 Test Accounts
- Sử dụng tài khoản demo ở mục 12

---

## 15. DEPLOYMENT

### 15.1 Production Checklist
- [ ] Thay đổi JWT secret key
- [ ] Sử dụng BCrypt cho passwords
- [ ] Cấu hình HTTPS
- [ ] Setup production database
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Setup logging & monitoring
- [ ] Configure backup strategy

### 15.2 Recommended Stack
- **Backend:** Docker + AWS EC2/ECS
- **Frontend:** Vercel/Netlify
- **Database:** AWS RDS MySQL
- **Storage:** AWS S3 (for images)
- **CDN:** CloudFront

---

## 16. GIỚI HẠN & CẢI TIẾN TƯƠNG LAI

### 16.1 Giới hạn hiện tại
- Password không mã hóa (plain text)
- Chưa có email notification
- Chưa có review & rating system
- Chưa có wishlist
- Chưa có coupon/discount system
- Images sử dụng placeholder

### 16.2 Tính năng tương lai
- [ ] Mã hóa password với BCrypt
- [ ] Email notifications (order confirmation, shipping updates)
- [ ] Product reviews & ratings
- [ ] Wishlist functionality
- [ ] Coupon & discount system
- [ ] Real-time order tracking
- [ ] Chat support
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Advanced analytics & reporting

---

## 17. PERFORMANCE

### 17.1 Optimization
- Database indexing on frequently queried fields
- Pagination for large datasets
- Lazy loading for images
- API response caching
- Connection pooling

### 17.2 Scalability
- Stateless backend (horizontal scaling ready)
- JWT token-based auth (no session storage)
- Database connection pooling
- Ready for load balancer integration

---

## 18. DOCUMENTATION

### 18.1 Available Documents
- `README.md` - Project overview
- `README-SETUP.md` - Setup instructions
- `API_TEST_MANAGER.md` - API testing guide
- `HUONG_DAN_TEST.md` - Testing guide
- `HUONG_DAN_MANAGER.md` - Manager guide
- `TOM_TAT.md` - Summary
- `BAO_CAO_DU_AN.md` - This document

### 18.2 Code Documentation
- JavaDoc comments in backend code
- JSDoc comments in frontend code
- Inline comments for complex logic

---

## 19. TEAM & CONTRIBUTION

### 19.1 Development Team
- Backend Developer: Spring Boot, MySQL, JWT
- Frontend Developer: Next.js, React, TypeScript
- UI/UX Designer: Inline CSS styling

### 19.2 Development Timeline
- Phase 1: Backend API development
- Phase 2: Frontend pages development
- Phase 3: Integration & testing
- Phase 4: Bug fixes & optimization

---

## 20. KẾT LUẬN

FEAP E-Commerce là một hệ thống thương mại điện tử hoàn chỉnh với đầy đủ các tính năng cơ bản:
- ✅ Quản lý sản phẩm & variants
- ✅ Giỏ hàng & checkout
- ✅ Thanh toán COD & VNPay
- ✅ Quản lý đơn hàng
- ✅ Phân quyền người dùng
- ✅ Admin dashboard
- ✅ Inventory management

Hệ thống được xây dựng với kiến trúc rõ ràng, dễ bảo trì và mở rộng. Code được tổ chức tốt theo best practices của Spring Boot và Next.js.

---

**Ngày tạo báo cáo:** 29/01/2026  
**Phiên bản:** 1.0.0  
**Trạng thái:** Production Ready (với một số cải tiến cần thiết)
