package com.feap.controller;

import com.feap.dto.request.CreateOrderRequest;
import com.feap.dto.response.ApiResponse;
import com.feap.entity.Order;
import com.feap.service.AuthService;
import com.feap.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class OrderController {
    
    private final OrderService orderService;
    private final AuthService authService;
    
    @PostMapping
    @PreAuthorize("hasRole('USER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            HttpServletRequest httpRequest) {
        Long userId = authService.getCurrentUserId();
        Order order = orderService.createOrder(request, userId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("order", order);
        
        // If payment method is VNPay, create payment URL
        if ("VNPAY".equals(request.getPaymentMethod())) {
            String ipAddress = getClientIpAddress(httpRequest);
            String paymentUrl = orderService.createVNPayPaymentUrl(order.getId(), ipAddress);
            response.put("paymentUrl", paymentUrl);
        }
        
        return ResponseEntity.ok(ApiResponse.success("Order created successfully", response));
    }
    
    @GetMapping("/my")
    @PreAuthorize("hasRole('USER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<Order>>> getMyOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Long userId = authService.getCurrentUserId();
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<Order> orders = orderService.getOrdersByUser(userId, pageable);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }
    
    @GetMapping("/{orderId}")
    @PreAuthorize("hasRole('USER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Order>> getOrderById(@PathVariable Long orderId) {
        Order order = orderService.getOrderById(orderId);
        Long currentUserId = authService.getCurrentUserId();
        
        // Check if user can access this order
        if (!order.getUser().getId().equals(currentUserId) && 
            !authService.getCurrentUser().getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_MANAGER") || 
                                auth.getAuthority().equals("ROLE_ADMIN"))) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("Access denied"));
        }
        
        return ResponseEntity.ok(ApiResponse.success(order));
    }
    
    @PutMapping("/{orderId}/cancel")
    @PreAuthorize("hasRole('USER') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> cancelOrder(@PathVariable Long orderId) {
        Long userId = authService.getCurrentUserId();
        orderService.cancelOrder(orderId, userId);
        return ResponseEntity.ok(ApiResponse.success("Order cancelled successfully"));
    }
    
    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedForHeader = request.getHeader("X-Forwarded-For");
        if (xForwardedForHeader == null) {
            return request.getRemoteAddr();
        } else {
            return xForwardedForHeader.split(",")[0];
        }
    }
}