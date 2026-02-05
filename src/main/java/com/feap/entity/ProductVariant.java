package com.feap.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "product_variants")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariant {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String sku;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @JsonIgnore
    private Product product;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    
    @Column(name = "compare_price", precision = 10, scale = 2)
    private BigDecimal comparePrice;
    
    @Column(name = "cost_price", precision = 10, scale = 2)
    private BigDecimal costPrice;
    
    private String color;
    
    private String storage;
    
    private String size;
    
    @Builder.Default
    @Column(name = "stock_quantity", nullable = false)
    private Integer stockQuantity = 0;
    
    @Builder.Default
    @Column(name = "reserved_quantity")
    private Integer reservedQuantity = 0;
    
    @Column(name = "variant_image")
    private String variantImage;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private VariantStatus status = VariantStatus.ACTIVE;
    
    @OneToMany(mappedBy = "productVariant", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<OrderItem> orderItems;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Business logic methods
    // Business logic methods
    public boolean isAvailable() {
        return status == VariantStatus.ACTIVE && getAvailableQuantity() > 0;
    }
    
    public int getAvailableQuantity() {
        int stock = stockQuantity != null ? stockQuantity : 0;
        int reserved = reservedQuantity != null ? reservedQuantity : 0;
        return stock - reserved;
    }
    
    public void reserveStock(int quantity) {
        if (getAvailableQuantity() < quantity) {
            throw new IllegalStateException("Insufficient stock available");
        }
        int reserved = reservedQuantity != null ? reservedQuantity : 0;
        this.reservedQuantity = reserved + quantity;
    }
    
    public void releaseReservedStock(int quantity) {
        int reserved = reservedQuantity != null ? reservedQuantity : 0;
        this.reservedQuantity = Math.max(0, reserved - quantity);
    }
    
    public void confirmSale(int quantity) {
        int stock = stockQuantity != null ? stockQuantity : 0;
        int reserved = reservedQuantity != null ? reservedQuantity : 0;
        
        this.stockQuantity = stock - quantity;
        this.reservedQuantity = Math.max(0, reserved - quantity);
    }
    
    public enum VariantStatus {
        ACTIVE, INACTIVE, OUT_OF_STOCK
    }
}