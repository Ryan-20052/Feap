package com.feap.service;

import com.feap.entity.Product;
import com.feap.entity.ProductVariant;
import com.feap.repository.ProductRepository;
import com.feap.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {
    
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    
    @Transactional(readOnly = true)
    public Page<Product> getActiveProducts(String keyword, String category, String brand, Pageable pageable) {
        if (keyword != null && !keyword.trim().isEmpty()) {
            return productRepository.findByKeywordAndStatus(keyword.trim(), Product.ProductStatus.ACTIVE, pageable);
        } else if (category != null && !category.trim().isEmpty()) {
            return productRepository.findByCategoryAndStatus(category.trim(), Product.ProductStatus.ACTIVE, pageable);
        } else if (brand != null && !brand.trim().isEmpty()) {
            return productRepository.findByBrandAndStatus(brand.trim(), Product.ProductStatus.ACTIVE, pageable);
        } else {
            return productRepository.findByStatus(Product.ProductStatus.ACTIVE, pageable);
        }
    }
    
    @Transactional(readOnly = true)
    public Product getActiveProductBySlug(String slug) {
        return productRepository.findBySlug(slug)
                .filter(product -> product.getStatus() == Product.ProductStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("Product not found or not available"));
    }
    
    @Transactional(readOnly = true)
    public List<ProductVariant> getActiveProductVariants(Long productId) {
        return productVariantRepository.findByProductIdAndStatus(productId, ProductVariant.VariantStatus.ACTIVE);
    }
    
    @Transactional(readOnly = true)
    public List<String> getAllActiveCategories() {
        return productRepository.findAllActiveCategories();
    }
    
    @Transactional(readOnly = true)
    public List<String> getAllActiveBrands() {
        return productRepository.findAllActiveBrands();
    }
    
    @Transactional(readOnly = true)
    public List<Product> getFeaturedProducts(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        return productRepository.findByStatus(Product.ProductStatus.ACTIVE, pageable).getContent();
    }
    
    @Transactional(readOnly = true)
    public Product getProductById(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }
    
    @Transactional(readOnly = true)
    public ProductVariant getProductVariantById(Long variantId) {
        return productVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Product variant not found"));
    }
    
    @Transactional(readOnly = true)
    public ProductVariant getProductVariantBySku(String sku) {
        return productVariantRepository.findBySku(sku)
                .orElseThrow(() -> new RuntimeException("Product variant not found"));
    }
    
    @Transactional(readOnly = true)
    public List<ProductVariant> getAvailableVariants() {
        return productVariantRepository.findAvailableVariants();
    }
    
    @Transactional(readOnly = true)
    public List<ProductVariant> getLowStockVariants(Integer threshold) {
        return productVariantRepository.findLowStockVariants(threshold != null ? threshold : 10);
    }
    
    @Transactional(readOnly = true)
    public Page<Product> getProductsForAdmin(String keyword, Product.ProductStatus status, Pageable pageable) {
        if (keyword != null && !keyword.trim().isEmpty() && status != null) {
            return productRepository.findByKeywordAndStatus(keyword.trim(), status, pageable);
        } else if (keyword != null && !keyword.trim().isEmpty()) {
            return productRepository.findByKeywordAndStatus(keyword.trim(), Product.ProductStatus.ACTIVE, pageable);
        } else if (status != null) {
            return productRepository.findByStatus(status, pageable);
        } else {
            return productRepository.findAll(pageable);
        }
    }
    
    @Transactional
    public void updateProductStatus(Long productId, Product.ProductStatus newStatus) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        product.setStatus(newStatus);
        product.setIsActive(!Product.ProductStatus.INACTIVE.equals(newStatus));
        productRepository.save(product);
        
        log.info("Product status updated: {} -> {} (isActive: {})", productId, newStatus, product.getIsActive());
    }
    
    @Transactional
    public void updateVariantStock(Long variantId, Integer stockQuantity) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Product variant not found"));
        
        variant.setStockQuantity(stockQuantity);
        productVariantRepository.save(variant);
        
        log.info("Variant stock updated: {} -> {}", variantId, stockQuantity);
    }
    
    @Transactional(readOnly = true)
    public long getTotalProductsCount() {
        return productRepository.count();
    }
    
    @Transactional(readOnly = true)
    public long getActiveProductsCount() {
        return productRepository.findByStatus(Product.ProductStatus.ACTIVE, Pageable.unpaged()).getTotalElements();
    }
}