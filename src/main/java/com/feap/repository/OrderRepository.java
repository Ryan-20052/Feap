package com.feap.repository;

import com.feap.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    
    Optional<Order> findByOrderNumber(String orderNumber);
    
    Optional<Order> findByVnpayTransactionId(String vnpayTransactionId);
    
    @Query("SELECT o FROM Order o WHERE o.user.id = :userId ORDER BY o.createdAt DESC")
    Page<Order> findByUserId(@Param("userId") Long userId, Pageable pageable);
    
    @Query("SELECT o FROM Order o WHERE o.user.id = :userId AND o.status = :status ORDER BY o.createdAt DESC")
    Page<Order> findByUserIdAndStatus(@Param("userId") Long userId, 
                                     @Param("status") Order.OrderStatus status, 
                                     Pageable pageable);
    
    @Query("SELECT o FROM Order o WHERE o.status = :status ORDER BY o.createdAt DESC")
    Page<Order> findByStatus(@Param("status") Order.OrderStatus status, Pageable pageable);
    
    @Query("SELECT o FROM Order o WHERE o.paymentStatus = :paymentStatus ORDER BY o.createdAt DESC")
    Page<Order> findByPaymentStatus(@Param("paymentStatus") Order.PaymentStatus paymentStatus, Pageable pageable);
    
    @Query("SELECT o FROM Order o WHERE " +
           "(:userId IS NULL OR o.user.id = :userId) AND " +
           "(:orderNumber IS NULL OR o.orderNumber LIKE CONCAT('%', :orderNumber, '%')) AND " +
           "(:status IS NULL OR o.status = :status) AND " +
           "(:paymentStatus IS NULL OR o.paymentStatus = :paymentStatus) AND " +
           "(:startDate IS NULL OR o.createdAt >= :startDate) AND " +
           "(:endDate IS NULL OR o.createdAt <= :endDate) " +
           "ORDER BY o.createdAt DESC")
    Page<Order> findByFilters(@Param("userId") Long userId,
                             @Param("orderNumber") String orderNumber,
                             @Param("status") Order.OrderStatus status,
                             @Param("paymentStatus") Order.PaymentStatus paymentStatus,
                             @Param("startDate") LocalDateTime startDate,
                             @Param("endDate") LocalDateTime endDate,
                             Pageable pageable);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status")
    Long countByStatus(@Param("status") Order.OrderStatus status);
    
    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.status = 'SUCCESS' AND o.paymentStatus = 'PAID'")
    java.math.BigDecimal getTotalRevenue();
    
    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE " +
           "o.status = 'SUCCESS' AND o.paymentStatus = 'PAID' AND " +
           "o.createdAt >= :startDate AND o.createdAt <= :endDate")
    java.math.BigDecimal getRevenueByDateRange(@Param("startDate") LocalDateTime startDate,
                                              @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT o FROM Order o LEFT JOIN FETCH o.orderItems oi LEFT JOIN FETCH oi.productVariant WHERE o.id = :orderId")
    Optional<Order> findByIdWithOrderItems(@Param("orderId") Long orderId);
    
    @Query("SELECT o FROM Order o LEFT JOIN FETCH o.orderItems WHERE o.user.id = :userId ORDER BY o.createdAt DESC")
    Page<Order> findByUserIdWithOrderItems(@Param("userId") Long userId, Pageable pageable);
    
    @Query(value = "SELECT DATE_FORMAT(o.created_at, '%Y-%m-%d') as date, SUM(o.total_amount) as revenue " +
           "FROM orders o WHERE o.status = 'SUCCESS' AND o.payment_status = 'PAID' " +
           "AND o.created_at >= :startDate " +
           "GROUP BY DATE_FORMAT(o.created_at, '%Y-%m-%d') " +
           "ORDER BY date ASC", nativeQuery = true)
    List<Object[]> getDailyRevenue(@Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT oi.productName, SUM(oi.quantity), SUM(oi.quantity * oi.unitPrice) " +
           "FROM OrderItem oi JOIN oi.order o " +
           "WHERE o.status = 'SUCCESS' AND o.paymentStatus = 'PAID' " +
           "GROUP BY oi.productName " +
           "ORDER BY SUM(oi.quantity) DESC")
    List<Object[]> getTopSellingProducts(Pageable pageable);
}