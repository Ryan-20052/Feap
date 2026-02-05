package com.feap.controller;

import com.feap.dto.request.ProductRequest;
import com.feap.dto.request.UpdateProductVisibilityRequest;
import com.feap.dto.request.UpdateStockRequest;
import com.feap.dto.response.ApiResponse;
import com.feap.dto.response.DashboardStatsResponse;
import com.feap.entity.Product;
import com.feap.entity.ProductVariant;
import com.feap.service.ManagerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.HashMap;
import java.util.Map;
import java.util.Base64;

@RestController
@RequestMapping("/manager")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
@PreAuthorize("hasAnyAuthority('ROLE_MANAGER', 'MANAGER', 'ROLE_ADMIN', 'ADMIN')")
public class ManagerController {
    
    private final ManagerService managerService;
    private final com.feap.service.ProductService productService;

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<org.springframework.data.domain.Page<Product>>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status) {
        try {
            org.springframework.data.domain.Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                    org.springframework.data.domain.Sort.by(sortBy).descending() : org.springframework.data.domain.Sort.by(sortBy).ascending();
            org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, sort);
            
            Product.ProductStatus productStatus = status != null && !status.equals("all") ? Product.ProductStatus.valueOf(status.toUpperCase()) : null;
            
            // Reusing logic from ProductService but for Manager (includes hidden)
            // We use getProductsForAdmin which handles nullable status to return ALL
            org.springframework.data.domain.Page<Product> products = productService.getProductsForAdmin(keyword, productStatus, pageable);
            
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to fetch products: " + e.getMessage()));
        }
    }
    
    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats() {
        try {
            DashboardStatsResponse stats = managerService.getDashboardStats();
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to fetch dashboard stats: " + e.getMessage()));
        }
    }
    
    @PatchMapping("/products/{productId}/visibility")
    public ResponseEntity<ApiResponse<Product>> updateProductVisibility(
            @PathVariable Long productId,
            @Valid @RequestBody UpdateProductVisibilityRequest request) {
        try {
            Product product = managerService.updateProductVisibility(productId, request.getIsActive());
            return ResponseEntity.ok(ApiResponse.success("Product visibility updated successfully", product));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update product visibility: " + e.getMessage()));
        }
    }
    
    @PatchMapping("/variants/{variantId}/stock")
    public ResponseEntity<ApiResponse<ProductVariant>> updateVariantStock(
            @PathVariable Long variantId,
            @Valid @RequestBody UpdateStockRequest request) {
        try {
            ProductVariant variant = managerService.updateVariantStock(variantId, request.getStockQuantity());
            return ResponseEntity.ok(ApiResponse.success("Stock updated successfully", variant));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update stock: " + e.getMessage()));
        }
    }

    @PatchMapping("/variants/{variantId}/price")
    public ResponseEntity<ApiResponse<ProductVariant>> updateVariantPrice(
            @PathVariable Long variantId,
            @Valid @RequestBody com.feap.dto.request.UpdatePriceRequest request) {
        try {
            ProductVariant variant = managerService.updateVariantPrice(variantId, request.getPrice(), request.getComparePrice());
            return ResponseEntity.ok(ApiResponse.success("Price updated successfully", variant));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update price: " + e.getMessage()));
        }
    }

    @PostMapping("/products")
    public ResponseEntity<ApiResponse<Product>> createProduct(@Valid @RequestBody ProductRequest request) {
        try {
            Product product = managerService.createProduct(request);
            return ResponseEntity.ok(ApiResponse.success("Product created successfully", product));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to create product: " + e.getMessage()));
        }
    }

    @PutMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<Product>> updateProduct(
            @PathVariable Long productId,
            @Valid @RequestBody ProductRequest request) {
        try {
            Product product = managerService.updateProduct(productId, request);
            return ResponseEntity.ok(ApiResponse.success("Product updated successfully", product));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update product: " + e.getMessage()));
        }
    }
    @PostMapping("/products/upload-image")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadProductImage(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("File is empty"));
            }
            
            // Validate file type
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("File must be an image"));
            }
            
            // Validate file size (max 5MB)
            if (file.getSize() > 5 * 1024 * 1024) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("File size must not exceed 5MB"));
            }
            
            // Convert file to base64
            byte[] fileBytes = file.getBytes();
            String base64Image = "data:" + contentType + ";base64," + Base64.getEncoder().encodeToString(fileBytes);
            
            Map<String, String> response = new HashMap<>();
            response.put("imageUrl", base64Image);
            response.put("message", "Image uploaded successfully");
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to upload image: " + e.getMessage()));
        }
    }
    @GetMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<Product>> getProductById(@PathVariable Long productId) {
        try {
            // Use managerService to get product, ensuring we get all details including hidden ones
            // Actually, we can reuse logic or call repository directly via service
            // Ideally create a method in ManagerService that delegates to ProductRepository but handles exceptions nicely for managers
            Product product = managerService.getProductById(productId);
            return ResponseEntity.ok(ApiResponse.success(product));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to get product details: " + e.getMessage()));
        }
    }
}
