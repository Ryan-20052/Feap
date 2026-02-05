import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { ArrowLeft, Package, Truck, CheckCircle, XCircle, Clock, CreditCard } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Loading from '@/components/common/Loading';
import { formatPrice, getImagePlaceholder } from '@/utils/helpers';
import apiService from '@/services/api';
import { Order } from '@/types';

const OrderDetailPage: React.FC = () => {
  const router = useRouter();
  const { id, success } = router.query;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (success === 'true') {
      toast.success('Đặt hàng thành công!');
    }
  }, [success]);

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await apiService.get(`/orders/${id}`) as any;

      if (response.success && response.data) {
        setOrder(response.data);
      } else {
        toast.error('Không tìm thấy đơn hàng');
        router.push('/');
      }
    } catch (error: any) {
      console.error('Error fetching order:', error);
      toast.error('Có lỗi xảy ra khi tải đơn hàng');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order || !window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) {
      return;
    }

    try {
      setCancelling(true);
      const response = await apiService.put(`/orders/${order.id}/cancel`) as any;

      if (response.success) {
        toast.success('Đã hủy đơn hàng thành công');
        fetchOrder(); // Refresh order data
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi hủy đơn hàng');
      }
    } catch (error: any) {
      console.error('Error cancelling order:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi hủy đơn hàng');
    } finally {
      setCancelling(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM':
        return <Clock style={{ width: '1.25rem', height: '1.25rem', color: '#f59e0b' }} />;
      case 'PACKING':
        return <Package style={{ width: '1.25rem', height: '1.25rem', color: '#3b82f6' }} />;
      case 'SHIPPING':
        return <Truck style={{ width: '1.25rem', height: '1.25rem', color: '#8b5cf6' }} />;
      case 'SUCCESS':
        return <CheckCircle style={{ width: '1.25rem', height: '1.25rem', color: '#10b981' }} />;
      case 'CANCELLED':
        return <XCircle style={{ width: '1.25rem', height: '1.25rem', color: '#ef4444' }} />;
      default:
        return <Clock style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM':
        return 'Chờ xác nhận';
      case 'PACKING':
        return 'Đang đóng gói';
      case 'SHIPPING':
        return 'Đang giao hàng';
      case 'SUCCESS':
        return 'Đã giao hàng';
      case 'CANCELLED':
        return 'Đã hủy';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM':
        return '#f59e0b';
      case 'PACKING':
        return '#3b82f6';
      case 'SHIPPING':
        return '#8b5cf6';
      case 'SUCCESS':
        return '#10b981';
      case 'CANCELLED':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getPaymentStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Chờ thanh toán';
      case 'PAID':
        return 'Đã thanh toán';
      case 'FAILED':
        return 'Thanh toán thất bại';
      case 'REFUNDED':
        return 'Đã hoàn tiền';
      default:
        return status;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return '#f59e0b';
      case 'PAID':
        return '#10b981';
      case 'FAILED':
        return '#ef4444';
      case 'REFUNDED':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!order) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Đơn hàng #{order.orderNumber} | FEAP - Fast and Cheap</title>
        <meta name="description" content={`Chi tiết đơn hàng ${order.orderNumber}`} />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Breadcrumb */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Trang chủ</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <Link href="/orders" style={{ color: '#6b7280', textDecoration: 'none' }}>Đơn hàng</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <span style={{ color: '#111827', fontWeight: '500' }}>#{order.orderNumber}</span>
            </nav>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <Link
              href="/orders"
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
              Quay lại danh sách đơn hàng
            </Link>
          </div>

          {/* Order Header */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.5rem',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            marginBottom: '2rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
                  Đơn hàng #{order.orderNumber}
                </h1>
                <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  Đặt hàng lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}
                </p>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {getStatusIcon(order.status)}
                <span style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '9999px',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  backgroundColor: `${getStatusColor(order.status)}20`,
                  color: getStatusColor(order.status)
                }}>
                  {getStatusText(order.status)}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: '500', color: '#6b7280', marginBottom: '0.25rem' }}>
                  Trạng thái thanh toán
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CreditCard style={{ width: '1rem', height: '1rem', color: getPaymentStatusColor(order.paymentStatus) }} />
                  <span style={{ color: getPaymentStatusColor(order.paymentStatus), fontWeight: '500' }}>
                    {getPaymentStatusText(order.paymentStatus)}
                  </span>
                </div>
              </div>
              
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: '500', color: '#6b7280', marginBottom: '0.25rem' }}>
                  Phương thức thanh toán
                </h4>
                <span style={{ fontWeight: '500' }}>
                  {order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : 'VNPay'}
                </span>
              </div>
              
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: '500', color: '#6b7280', marginBottom: '0.25rem' }}>
                  Tổng tiền
                </h4>
                <span style={{ fontSize: '1.125rem', fontWeight: '600', color: '#2563eb' }}>
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </div>

            {order.status === 'PENDING_CONFIRM' && (
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                <button
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    cursor: cancelling ? 'not-allowed' : 'pointer',
                    opacity: cancelling ? 0.6 : 1
                  }}
                >
                  {cancelling ? 'Đang hủy...' : 'Hủy đơn hàng'}
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            {/* Order Items */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.5rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
                Sản phẩm đã đặt
              </h3>

              <div>
                {order.orderItems && order.orderItems.length > 0 ? (
                  order.orderItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        gap: '1rem',
                        padding: '1rem 0',
                        borderBottom: '1px solid #f3f4f6'
                      }}
                    >
                      <Image
                        src={item.productVariant?.variantImage || getImagePlaceholder(80, 80)}
                        alt={item.productName}
                        width={80}
                        height={80}
                        style={{
                          width: '80px',
                          height: '80px',
                          objectFit: 'cover',
                          borderRadius: '0.5rem'
                        }}
                      />
                      
                      <div style={{ flex: 1 }}>
                        <h4 style={{
                          fontSize: '1rem',
                          fontWeight: '500',
                          color: '#111827',
                          marginBottom: '0.5rem'
                        }}>
                          {item.productName}
                        </h4>
                        
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem' }}>
                          {item.variantColor && (
                            <span style={{
                              fontSize: '0.875rem',
                              color: '#6b7280',
                              backgroundColor: '#f3f4f6',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '0.25rem'
                            }}>
                              {item.variantColor}
                            </span>
                          )}
                          {item.variantStorage && (
                            <span style={{
                              fontSize: '0.875rem',
                              color: '#6b7280',
                              backgroundColor: '#f3f4f6',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '0.25rem'
                            }}>
                              {item.variantStorage}
                            </span>
                          )}
                        </div>
                        
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <span style={{ color: '#6b7280' }}>
                            {formatPrice(item.unitPrice)} x {item.quantity}
                          </span>
                          <span style={{
                            fontSize: '1rem',
                            fontWeight: '600',
                            color: '#2563eb'
                          }}>
                            {formatPrice(item.totalPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{
                    padding: '2rem',
                    textAlign: 'center',
                    color: '#6b7280'
                  }}>
                    Không có sản phẩm trong đơn hàng này
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary & Shipping Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Order Summary */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '0.5rem',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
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
                    <span>{formatPrice(order.subtotal)}</span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#6b7280' }}>Phí vận chuyển:</span>
                    <span>{formatPrice(order.shippingFee)}</span>
                  </div>
                  
                  {order.discountAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#6b7280' }}>Giảm giá:</span>
                      <span style={{ color: '#10b981' }}>-{formatPrice(order.discountAmount)}</span>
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
                    <span style={{ color: '#2563eb' }}>{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Shipping Information */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '0.5rem',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{
                  fontSize: '1.25rem',
                  fontWeight: '600',
                  marginBottom: '1rem'
                }}>
                  Thông tin giao hàng
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div>
                    <span style={{ fontWeight: '500' }}>{order.shippingName}</span>
                  </div>
                  <div style={{ color: '#6b7280' }}>
                    {order.shippingPhone}
                  </div>
                  <div style={{ color: '#6b7280' }}>
                    {order.shippingAddress}
                    {order.shippingWard && `, ${order.shippingWard}`}
                    {order.shippingDistrict && `, ${order.shippingDistrict}`}
                    {order.shippingCity && `, ${order.shippingCity}`}
                  </div>
                  {order.notes && (
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.75rem',
                      backgroundColor: '#f9fafb',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem',
                      color: '#6b7280'
                    }}>
                      <strong>Ghi chú:</strong> {order.notes}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default OrderDetailPage;