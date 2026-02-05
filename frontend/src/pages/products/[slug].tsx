import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import { Star, Heart, Share2, ShoppingCart, Minus, Plus, Shield, Truck, RotateCcw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { productService } from '@/services/products';
import { reviewService } from '@/services/reviews';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { formatPrice, getSafeImageUrl } from '@/utils/helpers';
import { ProductVariant, Review } from '@/types';

const ProductDetailPage: React.FC = () => {
  const router = useRouter();
  const { slug } = router.query;
  const { user, isAuthenticated } = useAuthStore();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  
  const { data: product, isLoading, refetch: refetchProduct } = useQuery(
    ['product', slug],
    () => productService.getProductBySlug(slug as string),
    {
      enabled: !!slug,
      select: (data) => data.data,
      onSuccess: (data) => {
        if (data?.variants?.[0]) {
          setSelectedVariant(data.variants[0]);
        }
      }
    }
  );

  const { data: reviewsData, refetch: refetchReviews } = useQuery(
    ['reviews', product?.id],
    () => reviewService.getProductReviews(product?.id as number),
    {
      enabled: !!product?.id,
      select: (data) => data.data
    }
  );
  
  const handleAddToCart = () => {
    if (!selectedVariant) {
      toast.error('Vui lòng chọn phiên bản sản phẩm');
      return;
    }

    try {
      useCartStore.getState().addToCart(selectedVariant, quantity);
      toast.success('Đã thêm vào giỏ hàng!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Có lỗi xảy ra khi thêm vào giỏ hàng');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để đánh giá');
      return;
    }

    if (!reviewComment.trim()) {
      toast.error('Vui lòng nhập nhận xét');
      return;
    }

    try {
      setIsSubmittingReview(true);
      const response = await reviewService.createReview({
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment
      });

      if (response.success) {
        toast.success('Cảm ơn bạn đã đánh giá!');
        setReviewComment('');
        setReviewRating(5);
        refetchReviews();
        refetchProduct(); // Update average rating on product
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi gửi đánh giá');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi gửi đánh giá');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1 && newQuantity <= (selectedVariant?.stockQuantity || 0)) {
      setQuantity(newQuantity);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div style={{ 
          minHeight: '100vh', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center' 
        }}>
          <div style={{
            width: '3rem',
            height: '3rem',
            border: '3px solid #f3f3f3',
            borderTop: '3px solid #2563eb',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
        </div>
        <Footer />
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Header />
        <div style={{ 
          minHeight: '100vh', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <h1 style={{ fontSize: '2rem', color: '#6b7280' }}>Không tìm thấy sản phẩm</h1>
          <Link href="/products" style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#2563eb',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '0.5rem'
          }}>
            Quay lại danh sách sản phẩm
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const images = product.images?.length > 0 
    ? product.images.slice(0, 5).map(img => getSafeImageUrl(img, 600, 600))
    : [getSafeImageUrl(product.mainImage || '', 600, 600)];

  return (
    <>
      <Head>
        <title>{product.name} | FEAP - Fast and Cheap</title>
        <meta name="description" content={product.shortDescription} />
        <meta property="og:title" content={product.name} />
        <meta property="og:description" content={product.shortDescription} />
        <meta property="og:image" content={product.mainImage} />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Breadcrumb */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Trang chủ</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <Link href="/products" style={{ color: '#6b7280', textDecoration: 'none' }}>Sản phẩm</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <span style={{ color: '#111827', fontWeight: '500' }}>{product.name}</span>
            </nav>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div className="product-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '3rem'
          }}>
            {/* Product Images */}
            <div>
              {/* Main Image */}
              <div style={{ 
                backgroundColor: 'white', 
                borderRadius: '0.5rem', 
                padding: '1rem',
                marginBottom: '1rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <Image
                  src={images[selectedImageIndex]}
                  alt={product.name}
                  width={600}
                  height={600}
                  priority={selectedImageIndex === 0}
                  style={{
                    width: '100%',
                    height: '400px',
                    objectFit: 'cover',
                    borderRadius: '0.5rem'
                  }}
                />
              </div>

              {/* Thumbnail Images */}
              {images.length > 1 && (
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(5, 1fr)', 
                  gap: '0.5rem', 
                  padding: '0.5rem 0'
                }}>
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      style={{
                        border: selectedImageIndex === index ? '2px solid #2563eb' : '2px solid transparent',
                        borderRadius: '0.5rem',
                        padding: '0.25rem',
                        backgroundColor: 'white',
                        cursor: 'pointer',
                        flexShrink: 0
                      }}
                    >
                      <Image
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        width={80}
                        height={80}
                        unoptimized
                        style={{
                          width: '100%',
                          height: 'auto',
                          aspectRatio: '1/1',
                          objectFit: 'cover',
                          borderRadius: '0.25rem'
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <div style={{ 
                backgroundColor: 'white', 
                borderRadius: '0.5rem', 
                padding: '2rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                {/* Product Title */}
                <h1 style={{ 
                  fontSize: '2rem', 
                  fontWeight: 'bold', 
                  color: '#111827', 
                  marginBottom: '0.5rem' 
                }}>
                  {product.name}
                </h1>

                {/* Brand and Rating */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  marginBottom: '1rem' 
                }}>
                  <span style={{ 
                    backgroundColor: '#f3f4f6', 
                    color: '#374151', 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '0.25rem', 
                    fontSize: '0.875rem' 
                  }}>
                    {product.brand}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} style={{ 
                        width: '1rem', 
                        height: '1rem', 
                        color: i < Math.round(product.averageRating || 0) ? '#fbbf24' : '#d1d5db', 
                        fill: i < Math.round(product.averageRating || 0) ? 'currentColor' : 'none' 
                      }} />
                    ))}
                    <span style={{ fontSize: '0.875rem', color: '#6b7280', marginLeft: '0.5rem' }}>
                      ({product.averageRating?.toFixed(1) || '0.0'}) {product.reviewCount || 0} đánh giá
                    </span>
                  </div>
                </div>

                {/* Price */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ 
                      fontSize: '2rem', 
                      fontWeight: 'bold', 
                      color: '#2563eb' 
                    }}>
                      {formatPrice(selectedVariant?.price || 0)}
                    </span>
                    {selectedVariant?.comparePrice && (
                      <span style={{ 
                        fontSize: '1.25rem', 
                        color: '#6b7280', 
                        textDecoration: 'line-through' 
                      }}>
                        {formatPrice(selectedVariant.comparePrice)}
                      </span>
                    )}
                  </div>
                  {selectedVariant?.comparePrice && (
                    <span style={{ 
                      fontSize: '0.875rem', 
                      color: '#ef4444', 
                      fontWeight: '500' 
                    }}>
                      Tiết kiệm {formatPrice(selectedVariant.comparePrice - selectedVariant.price)}
                    </span>
                  )}
                </div>

                {/* Short Description */}
                <p style={{ 
                  color: '#6b7280', 
                  lineHeight: '1.6', 
                  marginBottom: '1.5rem' 
                }}>
                  {product.shortDescription}
                </p>

                {/* Variants */}
                {product.variants && product.variants.length > 1 && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ 
                      fontSize: '1rem', 
                      fontWeight: '600', 
                      marginBottom: '0.75rem' 
                    }}>
                      Chọn phiên bản:
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {product.variants.map((variant) => (
                        <button
                          key={variant.id}
                          onClick={() => setSelectedVariant(variant)}
                          style={{
                            padding: '0.5rem 1rem',
                            border: selectedVariant?.id === variant.id ? '2px solid #2563eb' : '1px solid #d1d5db',
                            borderRadius: '0.375rem',
                            backgroundColor: selectedVariant?.id === variant.id ? '#eff6ff' : 'white',
                            color: selectedVariant?.id === variant.id ? '#2563eb' : '#374151',
                            fontSize: '0.875rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          {variant.color} - {variant.storage}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ 
                    fontSize: '1rem', 
                    fontWeight: '600', 
                    marginBottom: '0.75rem' 
                  }}>
                    Số lượng:
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                      style={{
                        padding: '0.5rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        backgroundColor: quantity <= 1 ? '#f3f4f6' : 'white',
                        cursor: quantity <= 1 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <Minus style={{ width: '1rem', height: '1rem' }} />
                    </button>
                    <span style={{ 
                      padding: '0.5rem 1rem', 
                      border: '1px solid #d1d5db', 
                      borderRadius: '0.375rem',
                      minWidth: '3rem',
                      textAlign: 'center'
                    }}>
                      {quantity}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={quantity >= (selectedVariant?.stockQuantity || 0)}
                      style={{
                        padding: '0.5rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        backgroundColor: quantity >= (selectedVariant?.stockQuantity || 0) ? '#f3f4f6' : 'white',
                        cursor: quantity >= (selectedVariant?.stockQuantity || 0) ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <Plus style={{ width: '1rem', height: '1rem' }} />
                    </button>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280', marginLeft: '0.5rem' }}>
                      Còn {selectedVariant?.stockQuantity || 0} sản phẩm
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                  <button
                    onClick={handleAddToCart}
                    disabled={!selectedVariant || selectedVariant.stockQuantity === 0}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      padding: '0.75rem 1.5rem',
                      backgroundColor: (!selectedVariant || selectedVariant.stockQuantity === 0) ? '#9ca3af' : '#2563eb',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      fontWeight: '500',
                      cursor: (!selectedVariant || selectedVariant.stockQuantity === 0) ? 'not-allowed' : 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <ShoppingCart style={{ width: '1.25rem', height: '1.25rem' }} />
                    {selectedVariant?.stockQuantity === 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
                  </button>
                  
                  <button style={{
                    padding: '0.75rem',
                    backgroundColor: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    cursor: 'pointer'
                  }}>
                    <Heart style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
                  </button>
                  
                  <button style={{
                    padding: '0.75rem',
                    backgroundColor: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    cursor: 'pointer'
                  }}>
                    <Share2 style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
                  </button>
                </div>

                {/* Features */}
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                  gap: '1rem',
                  padding: '1rem',
                  backgroundColor: '#f9fafb',
                  borderRadius: '0.5rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Shield style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                    <span style={{ fontSize: '0.875rem', color: '#374151' }}>Bảo hành chính hãng</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Truck style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                    <span style={{ fontSize: '0.875rem', color: '#374151' }}>Giao hàng nhanh</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <RotateCcw style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                    <span style={{ fontSize: '0.875rem', color: '#374151' }}>Đổi trả 7 ngày</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Description */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '0.5rem', 
            padding: '2rem',
            marginTop: '2rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ 
              fontSize: '1.5rem', 
              fontWeight: 'bold', 
              marginBottom: '1rem' 
            }}>
              Mô tả sản phẩm
            </h2>
            <div style={{ 
              color: '#374151', 
              lineHeight: '1.6',
              whiteSpace: 'pre-line'
            }}>
              {product.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}
            </div>
          </div>

          {/* Reviews Section */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '0.5rem', 
            padding: '2rem',
            marginTop: '2rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ 
              fontSize: '1.5rem', 
              fontWeight: 'bold', 
              marginBottom: '2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              Đánh giá từ khách hàng ({product.reviewCount || 0})
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: '4rem' }}>
              {/* Reviews List */}
              <div>
                {reviewsData?.reviews && reviewsData.reviews.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {reviewsData.reviews.map((review: Review) => (
                      <div key={review.id} style={{ borderBottom: '1px solid #f3f4f6', paddingBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ fontWeight: '600', color: '#111827' }}>{review.userName}</span>
                          <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                            {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.125rem', marginBottom: '0.75rem' }}>
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} style={{ 
                              width: '0.875rem', 
                              height: '0.875rem', 
                              color: i < review.rating ? '#fbbf24' : '#d1d5db', 
                              fill: i < review.rating ? 'currentColor' : 'none' 
                            }} />
                          ))}
                        </div>
                        <p style={{ color: '#4b5563', lineHeight: '1.5', fontSize: '0.9375rem' }}>
                          {review.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ color: '#6b7280', textAlign: 'center', padding: '2rem 0' }}>
                    Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên đánh giá!
                  </div>
                )}
              </div>

              {/* Review Form */}
              <div style={{ position: 'sticky', top: '2rem', height: 'fit-content' }}>
                <div style={{ 
                  backgroundColor: '#f9fafb', 
                  borderRadius: '0.5rem', 
                  padding: '1.5rem',
                  border: '1px solid #e5e7eb'
                }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
                    Viết đánh giá của bạn
                  </h3>
                  
                  {isAuthenticated ? (
                    <form onSubmit={handleSubmitReview}>
                      <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                          Xếp hạng
                        </label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              style={{ 
                                background: 'none', 
                                border: 'none', 
                                cursor: 'pointer',
                                padding: 0
                              }}
                            >
                              <Star style={{ 
                                width: '1.5rem', 
                                height: '1.5rem', 
                                color: star <= reviewRating ? '#fbbf24' : '#d1d5db', 
                                fill: star <= reviewRating ? 'currentColor' : 'none' 
                              }} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                          Nhận xét của bạn
                        </label>
                        <textarea
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                          rows={4}
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid #d1d5db',
                            borderRadius: '0.375rem',
                            fontSize: '0.875rem',
                            resize: 'none',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingReview}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          backgroundColor: '#2563eb',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          fontWeight: '600',
                          cursor: isSubmittingReview ? 'not-allowed' : 'pointer',
                          opacity: isSubmittingReview ? 0.7 : 1
                        }}
                      >
                        {isSubmittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                      </button>
                    </form>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
                        Vui lòng đăng nhập để viết đánh giá
                      </p>
                      <Link href={`/login?redirect=/products/${product.slug}`} style={{
                        display: 'block',
                        padding: '0.75rem',
                        backgroundColor: '#2563eb',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem',
                        fontWeight: '500'
                      }}>
                        Đăng nhập ngay
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      
      <style jsx>{`
        @media (max-width: 768px) {
          .product-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
};

export default ProductDetailPage;