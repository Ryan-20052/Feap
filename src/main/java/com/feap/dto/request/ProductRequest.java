package com.feap.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductRequest {
    @NotBlank(message = "Product name is required")
    private String name;
    
    @NotBlank(message = "Slug is required")
    private String slug;
    
    private String description;
    private String shortDescription;
    private String mainImage;
    private Set<String> images;
    private String brand;
    private String category;
    private Boolean isActive;
    
    // SEO fields
    private String metaTitle;
    private String metaDescription;
    private String metaKeywords;
    
    @NotEmpty(message = "At least one variant is required")
    @Valid
    private List<ProductVariantRequest> variants;
}
