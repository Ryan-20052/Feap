import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { useRouter } from 'next/router';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { formatPrice, getImagePlaceholder, getSafeImageUrl } from '@/utils/helpers';

const CartPage: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const { items, updateQuantity, removeFromCart, getTotalPrice, clearCart } = useCartStore();

  React.useEffect(() => {
    if (isHydrated && isAuthenticated && user) {
      if (user.roles?.some(role => role.name === 'ROLE_ADMIN')) {
        router.push('/admin');
      }
    }
  }, [isHydrated, isAuthenticated, user, router]);

  const handleQuantityChange = (variantId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(variantId);
      toast.success('Đã xóa sản phẩm khỏi giỏ hàng');
    } else {
      updateQuantity(variantId, newQuantity);
    }
  };

  const handleRemoveItem = (variantId: number) => {
    removeFromCart(variantId);
    toast.success('Đã xóa sản phẩm khỏi giỏ hàng');
  };

  const handleClearCart = () => {
    clearCart();
    toast.success('Đã xóa tất cả sản phẩm');
  };

  const totalPrice = getTotalPrice();
  const shippingFee = totalPrice > 500000 ? 0 : 30000; // Free shipping over 500k
  const finalTotal = totalPrice + shippingFee;

  return (
    <>
      <Head>
        <title>Giỏ hàng | FEAP - Fast and Cheap</title>
        <meta name="description" content="Xem và quản lý giỏ hàng của bạn tại FEAP" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Breadcrumb */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Trang chủ</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <span style={{ color: '#111827', fontWeight: '500' }}>Giỏ hàng</span>
            </nav>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <Link
              href="/products"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#6b7280',
                textDecoration: 'none',
                fontSize: '0.875rem'
              }}
            >
              <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
              Tiếp tục mua sắm
            </Link>
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' }}>
            Giỏ hàng ({items.length} sản phẩm)
          </h1>

          {items.length === 0 ? (
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.5rem',
              padding: '4rem 2rem',
              textAlign: 'center',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <ShoppingBag style={{
                width: '4rem',
                height: '4rem',
                color: '#d1d5db',
                margin: '0 auto 1rem'
              }} />
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                Giỏ hàng trống
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
                Bạn chưa có sản phẩm nào trong giỏ hàng
              </p>
              <Link
                href="/products"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  fontWeight: '500'
                }}
              >
                Khám phá sản phẩm
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
              {/* Cart Items */}
              <div>
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '0.5rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                  overflow: 'hidden'
                }}>
                  {/* Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem 1.5rem',
                    borderBottom: '1px solid #e5e7eb'
                  }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Sản phẩm</h3>
                    <button
                      onClick={handleClearCart}
                      style={{
                        color: '#ef4444',
                        fontSize: '0.875rem',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      Xóa tất cả
                    </button>
                  </div>

                  {/* Items */}
                  <div>
                    {items.map((item) => (
                      <div
                        key={item.variantId}
                        style={{
                          display: 'flex',
                          gap: '1rem',
                          padding: '1.5rem',
                          borderBottom: '1px solid #f3f4f6'
                        }}
                      >
                        {/* Product Image */}
                        <div style={{ flexShrink: 0 }}>
                          <Image
                            src={getSafeImageUrl(item.variant.variantImage || '', 120, 120)}
                            alt={item.variant.product?.name || 'Product'}
                            width={120}
                            height={120}
                            style={{
                              width: '120px',
                              height: '120px',
                              objectFit: 'cover',
                              borderRadius: '0.5rem'
                            }}
                          />
                        </div>

                        {/* Product Info */}
                        <div style={{ flex: 1 }}>
                          <h4 style={{
                            fontSize: '1.125rem',
                            fontWeight: '600',
                            color: '#111827',
                            marginBottom: '0.5rem'
                          }}>
                            {item.variant.product?.name}
                          </h4>
                          
                          <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
                            <span style={{
                              fontSize: '0.875rem',
                              color: '#6b7280',
                              backgroundColor: '#f3f4f6',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '0.25rem'
                            }}>
                              {item.variant.color}
                            </span>
                            <span style={{
                              fontSize: '0.875rem',
                              color: '#6b7280',
                              backgroundColor: '#f3f4f6',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '0.25rem'
                            }}>
                              {item.variant.storage}
                            </span>
                          </div>

                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}>
                            {/* Quantity Controls */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <button
                                onClick={() => handleQuantityChange(item.variantId, item.quantity - 1)}
                                style={{
                                  padding: '0.5rem',
                                  border: '1px solid #d1d5db',
                                  borderRadius: '0.375rem',
                                  backgroundColor: 'white',
                                  cursor: 'pointer'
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
                                {item.quantity}
                              </span>
                              
                              <button
                                onClick={() => handleQuantityChange(item.variantId, item.quantity + 1)}
                                disabled={item.quantity >= item.variant.stockQuantity}
                                style={{
                                  padding: '0.5rem',
                                  border: '1px solid #d1d5db',
                                  borderRadius: '0.375rem',
                                  backgroundColor: item.quantity >= item.variant.stockQuantity ? '#f3f4f6' : 'white',
                                  cursor: item.quantity >= item.variant.stockQuantity ? 'not-allowed' : 'pointer'
                                }}
                              >
                                <Plus style={{ width: '1rem', height: '1rem' }} />
                              </button>
                            </div>

                            {/* Price and Remove */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div style={{ textAlign: 'right' }}>
                                <div style={{
                                  fontSize: '1.125rem',
                                  fontWeight: '600',
                                  color: '#2563eb'
                                }}>
                                  {formatPrice(item.variant.price * item.quantity)}
                                </div>
                                <div style={{
                                  fontSize: '0.875rem',
                                  color: '#6b7280'
                                }}>
                                  {formatPrice(item.variant.price)} x {item.quantity}
                                </div>
                              </div>
                              
                              <button
                                onClick={() => handleRemoveItem(item.variantId)}
                                style={{
                                  padding: '0.5rem',
                                  color: '#ef4444',
                                  background: 'none',
                                  border: 'none',
                                  cursor: 'pointer'
                                }}
                              >
                                <Trash2 style={{ width: '1.25rem', height: '1.25rem' }} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div>
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '0.5rem',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                  position: 'sticky',
                  top: '2rem'
                }}>
                  <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    marginBottom: '1rem'
                  }}>
                    Tóm tắt đơn hàng
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#6b7280' }}>Tạm tính:</span>
                      <span>{formatPrice(totalPrice)}</span>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#6b7280' }}>Phí vận chuyển:</span>
                      <span style={{ color: shippingFee === 0 ? '#10b981' : '#374151' }}>
                        {shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}
                      </span>
                    </div>
                    
                    {shippingFee > 0 && (
                      <div style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        fontStyle: 'italic'
                      }}>
                        Miễn phí vận chuyển cho đơn hàng từ {formatPrice(500000)}
                      </div>
                    )}
                    
                    <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '0.5rem 0' }} />
                    
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '1.125rem',
                      fontWeight: '600'
                    }}>
                      <span>Tổng cộng:</span>
                      <span style={{ color: '#2563eb' }}>{formatPrice(finalTotal)}</span>
                    </div>
                  </div>

                  <Link
                    href="/checkout"
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: '#2563eb',
                      color: 'white',
                      textAlign: 'center',
                      textDecoration: 'none',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      fontWeight: '500',
                      marginTop: '1.5rem',
                      transition: 'background-color 0.2s'
                    }}
                  >
                    Tiến hành thanh toán
                  </Link>

                  <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    backgroundColor: '#f0f9ff',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    color: '#1e40af'
                  }}>
                    <strong>Chính sách:</strong>
                    <ul style={{ margin: '0.5rem 0 0 1rem', padding: 0 }}>
                      <li>Bảo hành chính hãng</li>
                      <li>Đổi trả trong 7 ngày</li>
                      <li>Hỗ trợ 24/7</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default CartPage;