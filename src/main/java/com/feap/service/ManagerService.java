package com.feap.service;

import com.feap.dto.request.ProductRequest;
import com.feap.dto.request.ProductVariantRequest;
import com.feap.dto.response.DashboardStatsResponse;
import com.feap.entity.Order;
import com.feap.entity.Product;
import com.feap.entity.ProductVariant;
import com.feap.repository.OrderRepository;
import com.feap.repository.ProductRepository;
import com.feap.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ManagerService {
    
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final OrderRepository orderRepository;
    
    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        log.info("Fetching dashboard statistics");
        
        // Product stats
        long totalProducts = productRepository.count();
        long activeProducts = productRepository.countByIsActiveTrue();
        long hiddenProducts = productRepository.countByIsActiveFalse();
        
        // Count out of stock products (all variants have 0 stock)
        long outOfStockProducts = productRepository.countOutOfStockProducts();
        
        // Order stats
        long totalOrders = orderRepository.count();
        long pendingOrders = orderRepository.countByStatus(Order.OrderStatus.PENDING_CONFIRM);
        long shippingOrders = orderRepository.countByStatus(Order.OrderStatus.SHIPPING);
        long completedOrders = orderRepository.countByStatus(Order.OrderStatus.SUCCESS);
        
        // Revenue stats
        BigDecimal totalRevenue = orderRepository.getTotalRevenue();
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;
        
        LocalDateTime todayStart = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        LocalDateTime todayEnd = LocalDateTime.now().withHour(23).withMinute(59).withSecond(59);
        BigDecimal todayRevenue = orderRepository.getRevenueByDateRange(todayStart, todayEnd);
        if (todayRevenue == null) todayRevenue = BigDecimal.ZERO;
        
        LocalDateTime weekStart = LocalDateTime.now().minusDays(7);
        BigDecimal weekRevenue = orderRepository.getRevenueByDateRange(weekStart, LocalDateTime.now());
        if (weekRevenue == null) weekRevenue = BigDecimal.ZERO;
        
        LocalDateTime monthStart = LocalDateTime.now().minusDays(30);
        BigDecimal monthRevenue = orderRepository.getRevenueByDateRange(monthStart, LocalDateTime.now());
        if (monthRevenue == null) monthRevenue = BigDecimal.ZERO;
        
        return DashboardStatsResponse.builder()
                .totalProducts(totalProducts)
                .activeProducts(activeProducts)
                .outOfStockProducts(outOfStockProducts)
                .hiddenProducts(hiddenProducts)
                .totalOrders(totalOrders)
                .pendingOrders(pendingOrders)
                .shippingOrders(shippingOrders)
                .completedOrders(completedOrders)
                .totalRevenue(totalRevenue)
                .todayRevenue(todayRevenue)
                .weekRevenue(weekRevenue)
                .monthRevenue(monthRevenue)
                .build();
    }
    
    @Transactional
    public Product updateProductVisibility(Long productId, boolean isActive) {
        log.info("Updating product visibility: productId={}, isActive={}", productId, isActive);
        
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        product.setIsActive(isActive);
        product.setStatus(isActive ? Product.ProductStatus.ACTIVE : Product.ProductStatus.INACTIVE);
        return productRepository.save(product);
    }
    
    @Transactional
    public ProductVariant updateVariantStock(Long variantId, Integer stockQuantity) {
        log.info("Updating variant stock: variantId={}, stockQuantity={}", variantId, stockQuantity);
        
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found"));
        
        variant.setStockQuantity(stockQuantity);
        return productVariantRepository.save(variant);
    }

    @Transactional
    public ProductVariant updateVariantPrice(Long variantId, java.math.BigDecimal price, java.math.BigDecimal comparePrice) {
        log.info("Updating variant price: variantId={}, price={}, comparePrice={}", variantId, price, comparePrice);
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found"));
        
        variant.setPrice(price);
        variant.setComparePrice(comparePrice);
        return productVariantRepository.save(variant);
    }

    @Transactional
    public Product createProduct(ProductRequest request) {
        log.info("Creating new product: {}", request.getName());
        
        Product product = Product.builder()
                .name(request.getName())
                .slug(request.getSlug())
                .description(request.getDescription())
                .shortDescription(request.getShortDescription())
                .mainImage(request.getMainImage())
                .images(request.getImages())
                .brand(request.getBrand())
                .category(request.getCategory())
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .status((request.getIsActive() != null && !request.getIsActive()) ? Product.ProductStatus.INACTIVE : Product.ProductStatus.ACTIVE)
                .metaTitle(request.getMetaTitle())
                .metaDescription(request.getMetaDescription())
                .metaKeywords(request.getMetaKeywords())
                .build();
        
        final Product savedProduct = productRepository.save(product);
        
        List<ProductVariant> variants = request.getVariants().stream().map(vReq -> {
            return ProductVariant.builder()
                    .sku(vReq.getSku())
                    .price(vReq.getPrice())
                    .comparePrice(vReq.getComparePrice())
                    .costPrice(vReq.getCostPrice())
                    .color(vReq.getColor())
                    .storage(vReq.getStorage())
                    .size(vReq.getSize())
                    .stockQuantity(vReq.getStockQuantity())
                    .variantImage(vReq.getVariantImage())
                    .product(savedProduct)
                    .build();
        }).collect(Collectors.toList());
        
        productVariantRepository.saveAll(variants);
        savedProduct.setVariants(variants);
        
        return savedProduct;
    }

    @Transactional
    public Product updateProduct(Long productId, ProductRequest request) {
        log.info("Updating product: id={}, name={}", productId, request.getName());
        
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        product.setName(request.getName());
        product.setSlug(request.getSlug());
        product.setDescription(request.getDescription());
        product.setShortDescription(request.getShortDescription());
        product.setMainImage(request.getMainImage());
        product.setImages(request.getImages());
        product.setBrand(request.getBrand());
        product.setCategory(request.getCategory());
        if (request.getIsActive() != null) {
            product.setIsActive(request.getIsActive());
            product.setStatus(request.getIsActive() ? Product.ProductStatus.ACTIVE : Product.ProductStatus.INACTIVE);
        }
        product.setMetaTitle(request.getMetaTitle());
        product.setMetaDescription(request.getMetaDescription());
        product.setMetaKeywords(request.getMetaKeywords());
        
        Product savedProduct = productRepository.save(product);
        
        // Handle variants: basic approach for now is remove missing and update/add others
        // In a real production app, we might want more complex soft-delete or matching logic
        List<ProductVariant> currentVariants = productVariantRepository.findByProductId(productId);
        
        // Map current variants by SKU for easier matching
        java.util.Map<String, ProductVariant> currentVariantMap = currentVariants.stream()
                .collect(Collectors.toMap(ProductVariant::getSku, v -> v));
        
        List<ProductVariant> updatedVariants = new ArrayList<>();
        List<String> incomingSkus = new ArrayList<>();
        
        for (ProductVariantRequest vReq : request.getVariants()) {
            incomingSkus.add(vReq.getSku());
            ProductVariant variant = currentVariantMap.get(vReq.getSku());
            
            if (variant == null) {
                // New variant
                variant = new ProductVariant();
                variant.setProduct(savedProduct);
            }
            
            variant.setSku(vReq.getSku());
            variant.setPrice(vReq.getPrice());
            variant.setComparePrice(vReq.getComparePrice());
            variant.setCostPrice(vReq.getCostPrice());
            variant.setColor(vReq.getColor());
            variant.setStorage(vReq.getStorage());
            variant.setSize(vReq.getSize());
            variant.setStockQuantity(vReq.getStockQuantity());
            variant.setVariantImage(vReq.getVariantImage());
            
            updatedVariants.add(variant);
        }
        
        // Identify variants to remove (those not in the incoming request)
        List<ProductVariant> variantsToRemove = currentVariants.stream()
                .filter(v -> !incomingSkus.contains(v.getSku()))
                .collect(Collectors.toList());
        
        if (!variantsToRemove.isEmpty()) {
            productVariantRepository.deleteAll(variantsToRemove);
        }
        
        productVariantRepository.saveAll(updatedVariants);
        savedProduct.setVariants(updatedVariants);
        
        return savedProduct;
    }

    @Transactional(readOnly = true)
    public Product getProductById(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }
}
