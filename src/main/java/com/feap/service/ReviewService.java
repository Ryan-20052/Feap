package com.feap.service;

import com.feap.dto.request.CreateReviewRequest;
import com.feap.dto.response.ReviewResponse;
import com.feap.entity.Product;
import com.feap.entity.Review;
import com.feap.entity.User;
import com.feap.repository.ProductRepository;
import com.feap.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewService {
    
    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final AuthService authService;
    
    @Transactional
    public ReviewResponse createReview(CreateReviewRequest request) {
        User user = authService.getCurrentUser();
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        // Check if user has already reviewed this product
        if (reviewRepository.existsByProductIdAndUserId(product.getId(), user.getId())) {
            throw new RuntimeException("You have already reviewed this product");
        }
        
        Review review = Review.builder()
                .product(product)
                .user(user)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();
        
        Review savedReview = reviewRepository.save(review);
        
        // Update product rating and count
        updateProductRating(product);
        
        log.info("Review created for product: {} by user: {}", product.getId(), user.getId());
        
        return mapToResponse(savedReview);
    }
    
    private void updateProductRating(Product product) {
        Double avgRating = reviewRepository.getAverageRatingByProductId(product.getId());
        long count = reviewRepository.countByProductId(product.getId());
        
        product.setAverageRating(avgRating != null ? avgRating : 0.0);
        product.setReviewCount(count);
        productRepository.save(product);
    }
    
    @Transactional(readOnly = true)
    public Page<ReviewResponse> getReviewsByProductId(Long productId, Pageable pageable) {
        return reviewRepository.findByProductId(productId, pageable)
                .map(this::mapToResponse);
    }
    
    @Transactional(readOnly = true)
    public Double getAverageRating(Long productId) {
        Double avg = reviewRepository.getAverageRatingByProductId(productId);
        return avg != null ? avg : 0.0;
    }
    
    @Transactional(readOnly = true)
    public long getReviewCount(Long productId) {
        return reviewRepository.countByProductId(productId);
    }
    
    @Transactional
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));
        
        Product product = review.getProduct();
        reviewRepository.delete(review);
        
        // Update product rating and count
        updateProductRating(product);
        
        log.info("Review deleted: {}", reviewId);
    }

    private ReviewResponse mapToResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .userName(review.getUser().getFullName() != null ? review.getUser().getFullName() : review.getUser().getUsername())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
