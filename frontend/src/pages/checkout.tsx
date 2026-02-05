import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { ArrowLeft, CreditCard, Truck, Shield, CheckCircle, Tag, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { useCartStore } from '@/store/cartStore';
import { formatPrice, getImagePlaceholder, getSafeImageUrl } from '@/utils/helpers';
import apiService from '@/services/api';
import voucherService from '@/services/voucher';
import { CreateOrderRequest, OrderItemRequest } from '@/types';

const CheckoutPage: React.FC = () => {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState('');
  const [discount, setDiscount] = useState(0);
  const [validatingVoucher, setValidatingVoucher] = useState(false);
  const [formData, setFormData] = useState({
    shippingName: '',
    shippingPhone: '',
    shippingAddress: '',
    shippingCity: '',
    shippingDistrict: '',
    shippingWard: '',
    notes: '',
    paymentMethod: 'COD'
  });

  useEffect(() => {
    if (items.length === 0) {
      router.push('/cart');
    }
  }, [items, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) {
      toast.error('Vui lòng nhập mã voucher');
      return;
    }

    setValidatingVoucher(true);
    try {
      const response = await voucherService.validateVoucher(voucherCode.toUpperCase(), totalPrice);
      if (response.success) {
        setDiscount(response.data);
        setAppliedVoucher(voucherCode.toUpperCase());
        toast.success(`Áp dụng voucher thành công! Giảm ${formatPrice(response.data)}`);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Mã voucher không hợp lệ');
      setDiscount(0);
      setAppliedVoucher('');
    } finally {
      setValidatingVoucher(false);
    }
  };

  const handleRemoveVoucher = () => {
    setVoucherCode('');
    setAppliedVoucher('');
    setDiscount(0);
    toast.success('Đã xóa mã voucher');
  };

  const validateForm = () => {
    const required = ['shippingName', 'shippingPhone', 'shippingAddress'];
    for (const field of required) {
      if (!formData[field as keyof typeof formData].trim()) {
        toast.error(`Vui lòng nhập ${field === 'shippingName' ? 'họ tên' : field === 'shippingPhone' ? 'số điện thoại' : 'địa chỉ'}`);
        return false;
      }
    }
    
    // Validate phone number
    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(formData.shippingPhone)) {
      toast.error('Số điện thoại không hợp lệ');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    // Check if user is authenticated
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      toast.error('Vui lòng đăng nhập để đặt hàng');
      router.push('/login?redirect=/checkout');
      return;
    }
    
    setLoading(true);
    
    try {
      const orderItems: OrderItemRequest[] = items.map(item => ({
        productVariantId: item.variantId,
        quantity: item.quantity
      }));

      const orderRequest: CreateOrderRequest = {
        items: orderItems,
        ...formData,
        voucherCode: appliedVoucher || undefined
      };

      const response: any = await apiService.post('/orders', orderRequest);

      if (response.success && response.data) {
        clearCart();
        
        if (formData.paymentMethod === 'VNPAY' && response.data.paymentUrl) {
          // Redirect to VNPay
          toast.success('Đang chuyển đến trang thanh toán VNPay...');
          window.location.href = response.data.paymentUrl;
        } else {
          // Redirect to success page
          toast.success('Đặt hàng thành công!');
          router.push(`/orders/${response.data.order.id}?success=true`);
        }
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi đặt hàng');
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      
      // Handle specific error cases
      if (error.response?.status === 401) {
        toast.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại');
        localStorage.removeItem('token');
        router.push('/login?redirect=/checkout');
      } else if (error.response?.status === 400) {
        toast.error(error.response?.data?.message || 'Thông tin đơn hàng không hợp lệ');
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại');
      }
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = getTotalPrice();
  const shippingFee = totalPrice > 500000 ? 0 : 30000;
  const finalTotal = totalPrice + shippingFee - discount;

  if (items.length === 0) {
    return null; // Will redirect in useEffect
  }

  return (
    <>
      <Head>
        <title>Thanh toán | FEAP - Fast and Cheap</title>
        <meta name="description" content="Hoàn tất đơn hàng của bạn tại FEAP" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Breadcrumb */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Trang chủ</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <Link href="/cart" style={{ color: '#6b7280', textDecoration: 'none' }}>Giỏ hàng</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <span style={{ color: '#111827', fontWeight: '500' }}>Thanh toán</span>
            </nav>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <Link
              href="/cart"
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
              Quay lại giỏ hàng
            </Link>
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' }}>
            Thanh toán
          </h1>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
              {/* Checkout Form */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* Shipping Information */}
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '0.5rem',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <Truck style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Thông tin giao hàng</h3>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                        Họ và tên *
                      </label>
                      <input
                        type="text"
                        name="shippingName"
                        value={formData.shippingName}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          fontSize: '1rem'
                        }}
                        placeholder="Nhập họ và tên"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                        Số điện thoại *
                      </label>
                      <input
                        type="tel"
                        name="shippingPhone"
                        value={formData.shippingPhone}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          fontSize: '1rem'
                        }}
                        placeholder="Nhập số điện thoại"
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                      Địa chỉ *
                    </label>
                    <input
                      type="text"
                      name="shippingAddress"
                      value={formData.shippingAddress}
                      onChange={handleInputChange}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        fontSize: '1rem'
                      }}
                      placeholder="Nhập địa chỉ chi tiết"
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                        Tỉnh/Thành phố
                      </label>
                      <input
                        type="text"
                        name="shippingCity"
                        value={formData.shippingCity}
                        onChange={handleInputChange}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          fontSize: '1rem'
                        }}
                        placeholder="Tỉnh/Thành phố"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                        Quận/Huyện
                      </label>
                      <input
                        type="text"
                        name="shippingDistrict"
                        value={formData.shippingDistrict}
                        onChange={handleInputChange}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          fontSize: '1rem'
                        }}
                        placeholder="Quận/Huyện"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                        Phường/Xã
                      </label>
                      <input
                        type="text"
                        name="shippingWard"
                        value={formData.shippingWard}
                        onChange={handleInputChange}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.375rem',
                          fontSize: '1rem'
                        }}
                        placeholder="Phường/Xã"
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                      Ghi chú
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows={3}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        fontSize: '1rem',
                        resize: 'vertical'
                      }}
                      placeholder="Ghi chú cho đơn hàng (tùy chọn)"
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '0.5rem',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <CreditCard style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Phương thức thanh toán</h3>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '1rem',
                      border: formData.paymentMethod === 'COD' ? '2px solid #2563eb' : '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      backgroundColor: formData.paymentMethod === 'COD' ? '#eff6ff' : 'white'
                    }}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="COD"
                        checked={formData.paymentMethod === 'COD'}
                        onChange={handleInputChange}
                        style={{ margin: 0 }}
                      />
                      <div>
                        <div style={{ fontWeight: '500' }}>Thanh toán khi nhận hàng (COD)</div>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          Thanh toán bằng tiền mặt khi nhận hàng
                        </div>
                      </div>
                    </label>

                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '1rem',
                      border: formData.paymentMethod === 'VNPAY' ? '2px solid #2563eb' : '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      backgroundColor: formData.paymentMethod === 'VNPAY' ? '#eff6ff' : 'white'
                    }}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="VNPAY"
                        checked={formData.paymentMethod === 'VNPAY'}
                        onChange={handleInputChange}
                        style={{ margin: 0 }}
                      />
                      <div>
                        <div style={{ fontWeight: '500' }}>Thanh toán online qua VNPay</div>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          Thanh toán qua thẻ ATM, Visa, MasterCard
                        </div>
                      </div>
                    </label>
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
                    Đơn hàng của bạn
                  </h3>

                  {/* Order Items */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    {items.map((item) => (
                      <div
                        key={item.variantId}
                        style={{
                          display: 'flex',
                          gap: '0.75rem',
                          padding: '0.75rem 0',
                          borderBottom: '1px solid #f3f4f6'
                        }}
                      >
                        <Image
                          src={getSafeImageUrl(item.variant.variantImage || '', 60, 60)}
                          alt={item.variant.product?.name || 'Product'}
                          width={60}
                          height={60}
                          style={{
                            width: '60px',
                            height: '60px',
                            objectFit: 'cover',
                            borderRadius: '0.375rem'
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <h4 style={{
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            marginBottom: '0.25rem'
                          }}>
                            {item.variant.product?.name}
                          </h4>
                          <div style={{
                            fontSize: '0.75rem',
                            color: '#6b7280',
                            marginBottom: '0.25rem'
                          }}>
                            {item.variant.color} - {item.variant.storage}
                          </div>
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.875rem'
                          }}>
                            <span>x{item.quantity}</span>
                            <span style={{ fontWeight: '500' }}>
                              {formatPrice(item.variant.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Voucher Section */}
                  <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #f3f4f6' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                      <Tag style={{ width: '1.125rem', height: '1.125rem', color: '#6366f1' }} />
                      <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Mã giảm giá</h4>
                    </div>
                    
                    {appliedVoucher ? (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        backgroundColor: '#ecfdf5',
                        border: '1px solid #10b981',
                        borderRadius: '0.5rem'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <CheckCircle style={{ width: '1.125rem', height: '1.125rem', color: '#10b981' }} />
                          <span style={{ fontWeight: '600', color: '#059669', fontFamily: 'monospace' }}>
                            {appliedVoucher}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveVoucher}
                          style={{
                            padding: '0.25rem',
                            backgroundColor: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#6b7280'
                          }}
                        >
                          <X style={{ width: '1.125rem', height: '1.125rem' }} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                          type="text"
                          value={voucherCode}
                          onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                          placeholder="Nhập mã giảm giá"
                          style={{
                            flex: 1,
                            padding: '0.75rem',
                            border: '1px solid #d1d5db',
                            borderRadius: '0.375rem',
                            fontSize: '0.875rem',
                            fontFamily: 'monospace',
                            textTransform: 'uppercase'
                          }}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleApplyVoucher();
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={handleApplyVoucher}
                          disabled={validatingVoucher || !voucherCode.trim()}
                          style={{
                            padding: '0.75rem 1.25rem',
                            backgroundColor: validatingVoucher || !voucherCode.trim() ? '#e5e7eb' : '#6366f1',
                            color: validatingVoucher || !voucherCode.trim() ? '#9ca3af' : 'white',
                            border: 'none',
                            borderRadius: '0.375rem',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            cursor: validatingVoucher || !voucherCode.trim() ? 'not-allowed' : 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {validatingVoucher ? 'Đang kiểm tra...' : 'Áp dụng'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Price Summary */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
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
                    
                    {discount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#6b7280' }}>Giảm giá:</span>
                        <span style={{ color: '#10b981', fontWeight: '500' }}>
                          -{formatPrice(discount)}
                        </span>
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

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: loading ? '#9ca3af' : '#2563eb',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      fontWeight: '500',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      marginBottom: '1rem'
                    }}
                  >
                    {loading ? 'Đang xử lý...' : 'Đặt hàng'}
                  </button>

                  <div style={{
                    padding: '1rem',
                    backgroundColor: '#f0f9ff',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    color: '#1e40af'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Shield style={{ width: '1rem', height: '1rem' }} />
                      <strong>Cam kết của chúng tôi:</strong>
                    </div>
                    <ul style={{ margin: '0', paddingLeft: '1rem' }}>
                      <li>Bảo mật thông tin 100%</li>
                      <li>Giao hàng nhanh chóng</li>
                      <li>Hỗ trợ đổi trả dễ dàng</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default CheckoutPage;