package com.feap.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    
    // Product stats
    private Long totalProducts;
    private Long activeProducts;
    private Long outOfStockProducts;
    private Long hiddenProducts;
    
    // Order stats
    private Long totalOrders;
    private Long pendingOrders;
    private Long shippingOrders;
    private Long completedOrders;
    
    // Revenue stats
    private BigDecimal totalRevenue;
    private BigDecimal todayRevenue;
    private BigDecimal weekRevenue;
    private BigDecimal monthRevenue;
}
