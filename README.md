# FEAP E-commerce Platform
## Fast and Cheap - Nền tảng thương mại điện tử

### 🚀 Tổng quan dự án

FEAP (Fast and Cheap) là một nền tảng thương mại điện tử được xây dựng với Spring Boot và React, tối ưu cho hiệu suất và trải nghiệm người dùng.

### 🛠️ Công nghệ sử dụng

**Backend:**
- Java 21
- Spring Boot 3.2.2
- Spring Security + JWT Authentication
- Spring Data JPA + MySQL
- VNPay Payment Gateway
- Maven

**Frontend (Khuyến nghị):**
- React 18+ / Next.js 14+
- TypeScript
- Tailwind CSS
- Axios
- React Query/SWR

### 📋 Yêu cầu hệ thống

- Java 21+
- MySQL 8.0+
- Maven 3.8+
- Node.js 18+ (cho frontend)

### 🔧 Cài đặt và chạy

#### Backend Setup

1. **Clone repository và cấu hình database:**
```bash
# Tạo database MySQL
CREATE DATABASE feap_ecommerce;

# Cập nhật thông tin database trong application.yml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/feap_ecommerce
    username: your_username
    password: your_password
```

2. **Cấu hình VNPay:**
```yaml
vnpay:
  tmn-code: YOUR_TMN_CODE
  hash-secret: YOUR_HASH_SECRET
  url: https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
```

3. **Build và chạy:**
```bash
mvn clean install
mvn spring-boot:run
```

#### API Endpoints

**Public APIs:**
- `GET /api/products` - Danh sách sản phẩm
- `GET /api/products/{slug}` - Chi tiết sản phẩm
- `GET /api/products/categories` - Danh mục
- `GET /api/products/brands` - Thương hiệu
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký

**User APIs (Cần JWT):**
- `GET /api/orders/my` - Đơn hàng của tôi
- `POST /api/orders` - Tạo đơn hàng
- `PUT /api/orders/{id}/cancel` - Hủy đơn hàng

**Admin APIs (Role MANAGER/ADMIN):**
- `GET /api/admin/dashboard/stats` - Thống kê
- `GET /api/admin/orders` - Quản lý đơn hàng
- `PUT /api/admin/orders/{id}/status` - Cập nhật trạng thái
- `GET /api/admin/products` - Quản lý sản phẩm

### 🎨 Frontend Structure (React/Next.js)

```
frontend/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Loading.tsx
│   │   │   └── SEOHead.tsx
│   │   ├── product/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductList.tsx
│   │   │   ├── ProductDetail.tsx
│   │   │   └── ProductFilter.tsx
│   │   ├── cart/
│   │   │   ├── CartItem.tsx
│   │   │   ├── CartSummary.tsx
│   │   │   └── Checkout.tsx
│   │   └── auth/
│   │       ├── LoginForm.tsx
│   │       └── RegisterForm.tsx
│   ├── pages/
│   │   ├── index.tsx (Homepage)
│   │   ├── products/
│   │   │   ├── index.tsx (Product List)
│   │   │   └── [slug].tsx (Product Detail)
│   │   ├── cart.tsx
│   │   ├── checkout.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── admin/
│   │       ├── dashboard.tsx
│   │       ├── products.tsx
│   │       └── orders.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   └── useProducts.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── products.ts
│   │   └── orders.ts
│   ├── store/
│   │   ├── authSlice.ts
│   │   ├── cartSlice.ts
│   │   └── store.ts
│   └── utils/
│       ├── constants.ts
│       ├── helpers.ts
│       └── validation.ts
├── public/
│   ├── images/
│   └── icons/
├── styles/
│   └── globals.css
├── package.json
├── tailwind.config.js
├── next.config.js
└── tsconfig.json
```

### 🎯 Frontend Components Chính

#### 1. ProductCard Component
```tsx
interface ProductCardProps {
  product: Product;
  className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => {
  return (
    <div className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow ${className}`}>
      <div className="relative">
        <Image
          src={product.mainImage}
          alt={product.name}
          width={300}
          height={300}
          className="w-full h-48 object-cover rounded-t-lg"
        />
        {product.comparePrice && (
          <span className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-sm">
            Sale
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-2 line-clamp-2">{product.shortDescription}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-primary">
              {formatPrice(product.variants[0]?.price)}
            </span>
            {product.variants[0]?.comparePrice && (
              <span className="text-sm text-gray-500 line-through">
                {formatPrice(product.variants[0].comparePrice)}
              </span>
            )}
          </div>
          <button className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark transition-colors">
            Xem chi tiết
          </button>
        </div>
      </div>
    </div>
  );
};
```

#### 2. SEO Optimized Head Component
```tsx
interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
}

const SEOHead: React.FC<SEOHeadProps> = ({ 
  title, 
  description, 
  keywords, 
  image = '/images/default-og.jpg',
  url 
}) => {
  const fullTitle = `${title} | FEAP - Fast and Cheap`;
  
  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:type" content="website" />
      {url && <meta property="og:url" content={url} />}
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      
      {/* Mobile */}
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#3B82F6" />
    </Head>
  );
};
```

### 🔐 Authentication Flow

```tsx
// useAuth hook
const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const login = async (credentials: LoginRequest) => {
    const response = await authService.login(credentials);
    localStorage.setItem('token', response.data.token);
    setUser(response.data);
    return response;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authService.getCurrentUser()
        .then(response => setUser(response.data))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  return { user, login, logout, loading };
};
```

### 🛒 Shopping Cart Management

```tsx
// Cart context
const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = (variant: ProductVariant, quantity: number) => {
    setItems(prev => {
      const existingItem = prev.find(item => item.variantId === variant.id);
      if (existingItem) {
        return prev.map(item =>
          item.variantId === variant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { variantId: variant.id, variant, quantity }];
    });
  };

  const removeFromCart = (variantId: number) => {
    setItems(prev => prev.filter(item => item.variantId !== variantId));
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => 
      total + (item.variant.price * item.quantity), 0
    );
  };

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, getTotalPrice }}>
      {children}
    </CartContext.Provider>
  );
};
```

### 📱 Responsive Design với Tailwind CSS

```css
/* globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    font-family: 'Inter', system-ui, sans-serif;
  }
}

@layer components {
  .btn-primary {
    @apply bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors;
  }
  
  .card {
    @apply bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow;
  }
  
  .container-custom {
    @apply max-w-7xl mx-auto px-4 sm:px-6 lg:px-8;
  }
}

@layer utilities {
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}
```

### 🔍 SEO Best Practices

1. **Dynamic Meta Tags:** Mỗi trang sản phẩm có meta title, description riêng
2. **Structured Data:** JSON-LD cho sản phẩm và organization
3. **Image Optimization:** Next.js Image component với lazy loading
4. **URL Structure:** Clean URLs với slug thân thiện SEO
5. **Sitemap:** Tự động generate sitemap.xml
6. **Mobile-First:** Responsive design ưu tiên mobile

### 🚀 Deployment

**Backend (WAR file):**
```bash
mvn clean package
# Deploy feap-ecommerce-1.0.0.war to Tomcat/JBoss
```

**Frontend (Next.js):**
```bash
npm run build
npm start
# Hoặc deploy lên Vercel/Netlify
```

### 📊 Tính năng chính

✅ **Đã hoàn thành:**
- Authentication & Authorization (JWT + Role-based)
- Product Management với variants
- Shopping Cart & Checkout
- Order Management với inventory control
- VNPay Payment Integration
- Admin Dashboard
- RESTful APIs
- Database với relationships

🔄 **Có thể mở rộng:**
- Email notifications
- Product reviews & ratings
- Wishlist functionality
- Advanced search & filters
- Inventory alerts
- Analytics dashboard
- Multi-language support

### 🤝 Đóng góp

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

### 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

**FEAP Team** - Fast and Cheap E-commerce Platform