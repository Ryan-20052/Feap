package com.feap.repository;

import com.feap.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    
    Optional<ProductVariant> findBySku(String sku);
    
    boolean existsBySku(String sku);
    
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT pv FROM ProductVariant pv WHERE pv.id = :id")
    Optional<ProductVariant> findByIdWithLock(@Param("id") Long id);
    
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT pv FROM ProductVariant pv WHERE pv.sku = :sku")
    Optional<ProductVariant> findBySkuWithLock(@Param("sku") String sku);
    
    @Query("SELECT pv FROM ProductVariant pv WHERE pv.product.id = :productId AND pv.status = :status")
    List<ProductVariant> findByProductIdAndStatus(@Param("productId") Long productId, 
                                                 @Param("status") ProductVariant.VariantStatus status);
    
    @Query("SELECT pv FROM ProductVariant pv WHERE pv.product.id = :productId")
    List<ProductVariant> findByProductId(@Param("productId") Long productId);
    
    @Query("SELECT pv FROM ProductVariant pv WHERE pv.stockQuantity <= :threshold AND pv.status = 'ACTIVE'")
    List<ProductVariant> findLowStockVariants(@Param("threshold") Integer threshold);
    
    @Query("SELECT pv FROM ProductVariant pv WHERE " +
           "pv.stockQuantity - pv.reservedQuantity > 0 AND " +
           "pv.status = 'ACTIVE' AND " +
           "pv.product.status = 'ACTIVE'")
    List<ProductVariant> findAvailableVariants();
}