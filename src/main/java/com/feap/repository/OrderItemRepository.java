package com.feap.repository;

import com.feap.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.id = :orderId")
    List<OrderItem> findByOrderId(@Param("orderId") Long orderId);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.productVariant.id = :variantId")
    List<OrderItem> findByProductVariantId(@Param("variantId") Long variantId);
    
    @Query("SELECT SUM(oi.quantity) FROM OrderItem oi WHERE " +
           "oi.productVariant.id = :variantId AND " +
           "oi.order.status IN ('PENDING_CONFIRM', 'PACKING', 'SHIPPING')")
    Integer getTotalReservedQuantityByVariant(@Param("variantId") Long variantId);
    
    @Query("SELECT oi FROM OrderItem oi JOIN oi.order o WHERE " +
           "oi.productVariant.product.id = :productId AND " +
           "o.status = 'SUCCESS' " +
           "ORDER BY o.createdAt DESC")
    List<OrderItem> findSoldItemsByProductId(@Param("productId") Long productId);
}