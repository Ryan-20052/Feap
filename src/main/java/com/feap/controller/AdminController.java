package com.feap.controller;

import com.feap.dto.request.UpdateSystemSettingsRequest;
import com.feap.dto.response.ApiResponse;
import com.feap.dto.response.DailyRevenue;
import com.feap.dto.response.SystemSettingsResponse;
import com.feap.dto.response.TopProduct;
import com.feap.entity.Order;
import com.feap.entity.Product;
import com.feap.entity.ProductVariant;
import com.feap.entity.User;
import com.feap.service.OrderService;
import com.feap.service.ProductService;
import com.feap.service.UserService;
import com.feap.service.SystemSettingService;
import com.feap.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminController {
    
    private final OrderService orderService;
    private final ProductService productService;
    private final UserService userService;
    private final SystemSettingService systemSettingService;
    private final VoucherService voucherService;
    
    // Dashboard endpoints
    @GetMapping("/dashboard/stats")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // Get basic statistics
            stats.put("totalUsers", userService.getTotalUsersCount());
            stats.put("totalProducts", productService.getTotalProductsCount());
            stats.put("totalOrders", orderService.getTotalOrdersCount());
            stats.put("totalRevenue", orderService.getTotalRevenue());
            stats.put("totalVouchers", voucherService.getTotalVouchersCount());
            stats.put("activeVouchers", voucherService.getActiveVouchersCount());
            
            // Get order status counts
            stats.put("pendingOrders", orderService.getOrderCountByStatus(Order.OrderStatus.PENDING_CONFIRM));
            stats.put("packingOrders", orderService.getOrderCountByStatus(Order.OrderStatus.PACKING));
            stats.put("shippingOrders", orderService.getOrderCountByStatus(Order.OrderStatus.SHIPPING));
            stats.put("successOrders", orderService.getOrderCountByStatus(Order.OrderStatus.SUCCESS));
            stats.put("cancelledOrders", orderService.getOrderCountByStatus(Order.OrderStatus.CANCELLED));
            
            // Get low stock products
            List<ProductVariant> lowStockVariants = productService.getLowStockVariants(10);
            stats.put("lowStockVariants", lowStockVariants);
            
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to get dashboard stats: " + e.getMessage()));
        }
    }
    
    
    @GetMapping("/dashboard/chart/revenue")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DailyRevenue>>> getRevenueChart(
            @RequestParam(defaultValue = "7") int days) {
        try {
            List<DailyRevenue> data = orderService.getRevenueChart(days);
            return ResponseEntity.ok(ApiResponse.success(data));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to get revenue chart: " + e.getMessage()));
        }
    }
    
    @GetMapping("/dashboard/top-products")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<TopProduct>>> getTopProducts(
            @RequestParam(defaultValue = "5") int limit) {
        try {
            List<TopProduct> data = orderService.getTopProducts(limit);
            return ResponseEntity.ok(ApiResponse.success(data));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to get top products: " + e.getMessage()));
        }
    }
    
    // Order management endpoints
    @GetMapping("/orders")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<Order>>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(required = false) Long userId) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                    Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            
            Page<Order> orders;
            if (status != null || paymentStatus != null || userId != null) {
                Order.OrderStatus orderStatus = status != null ? Order.OrderStatus.valueOf(status) : null;
                Order.PaymentStatus payStatus = paymentStatus != null ? Order.PaymentStatus.valueOf(paymentStatus) : null;
                orders = orderService.getOrdersByFilters(userId, null, orderStatus, payStatus, null, null, pageable);
            } else {
                orders = orderService.getAllOrders(pageable);
            }
            
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to get orders: " + e.getMessage()));
        }
    }
    
    @PutMapping("/orders/{orderId}/status")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam String status) {
        try {
            Order.OrderStatus newStatus = Order.OrderStatus.valueOf(status);
            orderService.updateOrderStatus(orderId, newStatus);
            return ResponseEntity.ok(ApiResponse.success("Order status updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update order status: " + e.getMessage()));
        }
    }
    
    // Product management endpoints
    @GetMapping("/products")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<Product>>> getAllProductsForAdmin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                    Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            
            Product.ProductStatus productStatus = status != null ? Product.ProductStatus.valueOf(status) : null;
            Page<Product> products = productService.getProductsForAdmin(keyword, productStatus, pageable);
            
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to get products: " + e.getMessage()));
        }
    }
    
    @PutMapping("/products/{productId}/status")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateProductStatus(
            @PathVariable Long productId,
            @RequestParam String status) {
        try {
            Product.ProductStatus newStatus = Product.ProductStatus.valueOf(status);
            productService.updateProductStatus(productId, newStatus);
            return ResponseEntity.ok(ApiResponse.success("Product status updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update product status: " + e.getMessage()));
        }
    }
    
    @PutMapping("/products/variants/{variantId}/stock")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateVariantStock(
            @PathVariable Long variantId,
            @RequestParam Integer stockQuantity) {
        try {
            productService.updateVariantStock(variantId, stockQuantity);
            return ResponseEntity.ok(ApiResponse.success("Stock updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update stock: " + e.getMessage()));
        }
    }
    
    // User management endpoints (Admin only)
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<User>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                    Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            
            User.UserStatus userStatus = status != null ? User.UserStatus.valueOf(status) : null;
            Page<User> users = userService.getUsersForAdmin(keyword, userStatus, pageable);
            
            return ResponseEntity.ok(ApiResponse.success(users));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to get users: " + e.getMessage()));
        }
    }
    
    @PutMapping("/users/{userId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateUserStatus(
            @PathVariable Long userId,
            @RequestParam String status) {
        try {
            System.out.println("Updating user " + userId + " to status: " + status);
            User.UserStatus newStatus = User.UserStatus.valueOf(status);
            userService.updateUserStatus(userId, newStatus);
            return ResponseEntity.ok(ApiResponse.success("User status updated successfully"));
        } catch (Exception e) {
            System.err.println("Error updating status: " + e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update user status: " + e.getMessage()));
        }
    }
    
    @PutMapping("/users/{userId}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateUserRole(
            @PathVariable Long userId,
            @RequestParam Long roleId) {
        try {
            userService.updateUserRole(userId, roleId);
            return ResponseEntity.ok(ApiResponse.success("User role updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update user role: " + e.getMessage()));
        }
    }

    @GetMapping("/users/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<User>> getUserDetails(@PathVariable Long userId) {
        try {
            User user = userService.getUserById(userId);
            return ResponseEntity.ok(ApiResponse.success(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to get user details: " + e.getMessage()));
        }
    }

    @GetMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<SystemSettingsResponse>> getSystemSettings() {
        try {
            SystemSettingsResponse settings = systemSettingService.getSettings();
            return ResponseEntity.ok(ApiResponse.success(settings));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to fetch system settings: " + e.getMessage()));
        }
    }

    @PutMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<SystemSettingsResponse>> updateSystemSettings(@RequestBody UpdateSystemSettingsRequest request) {
        try {
            SystemSettingsResponse settings = systemSettingService.updateSettings(request);
            return ResponseEntity.ok(ApiResponse.success("Settings updated successfully", settings));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update system settings: " + e.getMessage()));
        }
    }
}