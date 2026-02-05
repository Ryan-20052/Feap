package com.feap.repository;

import com.feap.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    
    Optional<Product> findBySlug(String slug);
    
    boolean existsBySlug(String slug);
    
    @Query("SELECT p FROM Product p WHERE p.status = :status")
    Page<Product> findByStatus(@Param("status") Product.ProductStatus status, Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.category = :category AND p.status = :status")
    Page<Product> findByCategoryAndStatus(@Param("category") String category, 
                                         @Param("status") Product.ProductStatus status, 
                                         Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.brand = :brand AND p.status = :status")
    Page<Product> findByBrandAndStatus(@Param("brand") String brand, 
                                      @Param("status") Product.ProductStatus status, 
                                      Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE " +
           "(:keyword IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.brand) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:status IS NULL OR p.status = :status)")
    Page<Product> findByKeywordAndStatus(@Param("keyword") String keyword, 
                                        @Param("status") Product.ProductStatus status, 
                                        Pageable pageable);
    
    @Query("SELECT DISTINCT p.category FROM Product p WHERE p.status = 'ACTIVE'")
    java.util.List<String> findAllActiveCategories();
    
    @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.status = 'ACTIVE'")
    java.util.List<String> findAllActiveBrands();
    
    // Manager-specific queries
    long countByIsActiveTrue();
    
    long countByIsActiveFalse();
    
    @Query("SELECT COUNT(DISTINCT p) FROM Product p " +
           "WHERE NOT EXISTS (SELECT v FROM ProductVariant v WHERE v.product = p AND v.stockQuantity > 0)")
    long countOutOfStockProducts();
}