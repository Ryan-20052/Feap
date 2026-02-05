package com.feap.service;

import com.feap.dto.request.CreateOrderRequest;
import com.feap.dto.response.DailyRevenue;
import com.feap.dto.response.TopProduct;
import com.feap.entity.*;
import com.feap.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {
    
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductVariantRepository productVariantRepository;
    private final UserRepository userRepository;
    private final VNPayService vnPayService;
    private final VoucherService voucherService;
    
    @Transactional
    public Order createOrder(CreateOrderRequest request, Long userId) {
        log.info("Creating order for user: {}", userId);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Calculate subtotal first to validate voucher
        BigDecimal subtotal = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();
        // Temporary list to hold processed items before attaching to order
        // Actually we need to process items first to get subtotal
        
        // Let's create order object first with base values
        Order order = Order.builder()
                .orderNumber(generateOrderNumber())
                .user(user)
                .status(Order.OrderStatus.PENDING_CONFIRM)
                .paymentStatus(Order.PaymentStatus.PENDING)
                .paymentMethod(request.getPaymentMethod())
                .shippingName(request.getShippingName())
                .shippingPhone(request.getShippingPhone())
                .shippingAddress(request.getShippingAddress())
                .shippingCity(request.getShippingCity())
                .shippingDistrict(request.getShippingDistrict())
                .shippingWard(request.getShippingWard())
                .notes(request.getNotes())
                .shippingFee(BigDecimal.ZERO)
                .taxAmount(BigDecimal.ZERO)
                .discountAmount(BigDecimal.ZERO)
                .voucherCode(request.getVoucherCode())
                .build();
        
        // Process items
        for (CreateOrderRequest.OrderItemRequest itemRequest : request.getItems()) {
            // ... (existing item processing logic)
            log.info("Processing item: variantId={}, quantity={}", itemRequest.getProductVariantId(), itemRequest.getQuantity());
            ProductVariant variant = productVariantRepository
                    .findByIdWithLock(itemRequest.getProductVariantId())
                    .orElseThrow(() -> new RuntimeException("Product variant not found"));
            
            // Check availability
            if (!variant.isAvailable()) {
                throw new RuntimeException("Product variant " + variant.getSku() + " is not available");
            }
            
            if (variant.getAvailableQuantity() < itemRequest.getQuantity()) {
                throw new RuntimeException("Insufficient stock for " + variant.getSku() + 
                        ". Available: " + variant.getAvailableQuantity() + 
                        ", Requested: " + itemRequest.getQuantity());
            }
            
            // Reserve stock immediately
            variant.reserveStock(itemRequest.getQuantity());
            productVariantRepository.save(variant);
            
            // Create order item
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .productVariant(variant)
                    .quantity(itemRequest.getQuantity())
                    .unitPrice(variant.getPrice())
                    .productName(variant.getProduct().getName())
                    .variantSku(variant.getSku())
                    .variantColor(variant.getColor())
                    .variantStorage(variant.getStorage())
                    .variantSize(variant.getSize())
                    .build();
            
            orderItems.add(orderItem);
            subtotal = subtotal.add(variant.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity())));
        }

        // Apply Voucher if exists
        if (request.getVoucherCode() != null && !request.getVoucherCode().isEmpty()) {
            BigDecimal discount = voucherService.calculateDiscount(request.getVoucherCode(), subtotal);
            order.setDiscountAmount(discount);
            voucherService.applyVoucher(request.getVoucherCode());
        }
        
        order.setOrderItems(orderItems);
        order.setSubtotal(subtotal);
        order.calculateTotalAmount();
        
        Order savedOrder = orderRepository.save(order);
        log.info("Order created successfully: {}", savedOrder.getOrderNumber());
        
        return savedOrder;
    }
    
    @Transactional
    public String createVNPayPaymentUrl(Long orderId, String ipAddress) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        if (order.getPaymentStatus() != Order.PaymentStatus.PENDING) {
            throw new RuntimeException("Order payment is not in pending status");
        }
        
        return vnPayService.createPaymentUrl(order, ipAddress);
    }
    
    @Transactional
    public void handleVNPayReturn(String vnpayTransactionId, String responseCode, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        order.setVnpayTransactionId(vnpayTransactionId);
        order.setVnpayResponseCode(responseCode);
        
        if ("00".equals(responseCode)) {
            // Payment successful
            order.setPaymentStatus(Order.PaymentStatus.PAID);
            confirmOrder(order);
        } else {
            // Payment failed - rollback inventory
            order.setPaymentStatus(Order.PaymentStatus.FAILED);
            rollbackInventory(order);
        }
        
        orderRepository.save(order);
    }
    
    public Order getOrderByNumber(String orderNumber) {
        return orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new RuntimeException("Order not found with number: " + orderNumber));
    }

    @Transactional
    public void confirmOrder(Order order) {
        if (order.getStatus() != Order.OrderStatus.PENDING_CONFIRM) {
            throw new RuntimeException("Order cannot be confirmed in current status");
        }
        
        // Confirm stock reduction
        for (OrderItem item : order.getOrderItems()) {
            ProductVariant variant = item.getProductVariant();
            variant.confirmSale(item.getQuantity());
            productVariantRepository.save(variant);
        }
        
        order.setStatus(Order.OrderStatus.PACKING);
        order.setConfirmedAt(LocalDateTime.now());
        orderRepository.save(order);
    }
    
    @Transactional
    public void rollbackInventory(Order order) {
        log.info("Rolling back inventory for order: {}", order.getOrderNumber());
        
        for (OrderItem item : order.getOrderItems()) {
            ProductVariant variant = item.getProductVariant();
            variant.releaseReservedStock(item.getQuantity());
            productVariantRepository.save(variant);
        }
    }
    
    @Transactional
    public void cancelOrder(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("You can only cancel your own orders");
        }
        
        if (!order.canBeCancelled()) {
            throw new RuntimeException("Order cannot be cancelled in current status");
        }
        
        rollbackInventory(order);
        order.setStatus(Order.OrderStatus.CANCELLED);
        order.setCancelledAt(LocalDateTime.now());
        orderRepository.save(order);
    }
    
    @Transactional
    public void updateOrderStatus(Long orderId, Order.OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        Order.OrderStatus currentStatus = order.getStatus();
        
        // Validate status transition
        if (!isValidStatusTransition(currentStatus, newStatus)) {
            throw new RuntimeException("Invalid status transition from " + currentStatus + " to " + newStatus);
        }
        
        order.setStatus(newStatus);
        
        switch (newStatus) {
            case PENDING_CONFIRM -> {
                // No specific action
            }
            case SHIPPING -> order.setShippedAt(LocalDateTime.now());
            case SUCCESS -> order.setDeliveredAt(LocalDateTime.now());
            case CANCELLED -> {
                order.setCancelledAt(LocalDateTime.now());
                rollbackInventory(order);
            }
        }
        
        orderRepository.save(order);
    }
    
    public Page<Order> getOrdersByUser(Long userId, Pageable pageable) {
        return orderRepository.findByUserIdWithOrderItems(userId, pageable);
    }
    
    public Page<Order> getAllOrders(Pageable pageable) {
        return orderRepository.findAll(pageable);
    }
    
    public Order getOrderById(Long orderId) {
        return orderRepository.findByIdWithOrderItems(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }
    
    private String generateOrderNumber() {
        return "ORD-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
    
    private boolean isValidStatusTransition(Order.OrderStatus from, Order.OrderStatus to) {
        return switch (from) {
            case PENDING_CONFIRM -> to == Order.OrderStatus.PACKING || to == Order.OrderStatus.CANCELLED;
            case PACKING -> to == Order.OrderStatus.SHIPPING || to == Order.OrderStatus.CANCELLED;
            case SHIPPING -> to == Order.OrderStatus.SUCCESS;
            case SUCCESS, CANCELLED -> false;
        };
    }
    
    public Page<Order> getOrdersByFilters(Long userId, String orderNumber, Order.OrderStatus status, 
                                         Order.PaymentStatus paymentStatus, 
                                         LocalDateTime startDate, LocalDateTime endDate, 
                                         Pageable pageable) {
        return orderRepository.findByFilters(userId, orderNumber, status, paymentStatus, startDate, endDate, pageable);
    }
    
    public long getTotalOrdersCount() {
        return orderRepository.count();
    }
    
    public long getOrderCountByStatus(Order.OrderStatus status) {
        return orderRepository.countByStatus(status);
    }
    
    public java.math.BigDecimal getTotalRevenue() {
        java.math.BigDecimal revenue = orderRepository.getTotalRevenue();
        return revenue != null ? revenue : java.math.BigDecimal.ZERO;
    }
    
    public java.math.BigDecimal getRevenueByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        java.math.BigDecimal revenue = orderRepository.getRevenueByDateRange(startDate, endDate);
        return revenue != null ? revenue : java.math.BigDecimal.ZERO;
    }
    
    public List<DailyRevenue> getRevenueChart(int days) {
        LocalDateTime startDate = LocalDateTime.now().minusDays(days);
        List<Object[]> results = orderRepository.getDailyRevenue(startDate);
        
        return results.stream()
                .map(row -> new DailyRevenue((String) row[0], (BigDecimal) row[1]))
                .collect(Collectors.toList());
    }
    
    public List<TopProduct> getTopProducts(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        List<Object[]> results = orderRepository.getTopSellingProducts(pageable);
        
        return results.stream()
                .map(row -> new TopProduct(
                    (String) row[0], 
                    ((Number) row[1]).longValue(), 
                    ((BigDecimal) row[2]).doubleValue()
                ))
                .collect(Collectors.toList());
    }
}