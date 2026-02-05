import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { 
  ArrowLeft, Package, User, MapPin, Phone, 
  Calendar, CreditCard, Truck, CheckCircle,
  Clock, XCircle, Edit, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { adminService } from '@/services/admin';
import { formatPrice, getImagePlaceholder } from '@/utils/helpers';
import { Order } from '@/types';

const AdminOrderDetailPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const { user, isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    const hasAdminAccess = user?.roles?.some(role => 
      role.name === 'ROLE_ADMIN' || role.name === 'ROLE_MANAGER'
    );

    if (!hasAdminAccess) {
      toast.error('Bạn không có quyền truy cập trang này');
      router.push('/');
      return;
    }

    if (id) {
      fetchOrderDetail();
    }
  }, [isAuthenticated, user, router, id]);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      // Use the regular order API since admin can access all orders
      const response = await fetch(`http://localhost:8080/api/orders/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success && data.data) {
        setOrder(data.data);
      } else {
        toast.error('Không tìm thấy đơn hàng');
        router.push('/admin/orders');
      }
    } catch (error: any) {
      console.error('Order detail error:', error);
      toast.error('Có lỗi xảy ra khi tải chi tiết đơn hàng');
      router.push('/admin/orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!order) return;
    
    try {
      setUpdating(true);
      const response = await adminService.updateOrderStatus(order.id, newStatus);
      
      if (response.success) {
        toast.success('Cập nhật trạng thái đơn hàng thành công');
        fetchOrderDetail(); // Refresh order data
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi cập nhật trạng thái');
      }
    } catch (error: any) {
      console.error('Update status error:', error);
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM':
        return <Clock style={{ width: '1.25rem', height: '1.25rem' }} />;
      case 'PACKING':
        return <Package style={{ width: '1.25rem', height: '1.25rem' }} />;
      case 'SHIPPING':
        return <Truck style={{ width: '1.25rem', height: '1.25rem' }} />;
      case 'SUCCESS':
        return <CheckCircle style={{ width: '1.25rem', height: '1.25rem' }} />;
      case 'CANCELLED':
        return <XCircle style={{ width: '1.25rem', height: '1.25rem' }} />;
      default:
        return <Clock style={{ width: '1.25rem', height: '1.25rem' }} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM':
        return '#f59e0b';
      case 'PACKING':
        return '#8b5cf6';
      case 'SHIPPING':
        return '#06b6d4';
      case 'SUCCESS':
        return '#10b981';
      case 'CANCELLED':
        return '#ef4444';
      default:
        return '#6b7280';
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

  const nextStatuses = {
    'PENDING_CONFIRM': ['PACKING', 'CANCELLED'],
    'PACKING': ['SHIPPING', 'CANCELLED'],
    'SHIPPING': ['SUCCESS'],
    'SUCCESS': [],
    'CANCELLED': []
  };

  if (loading) {
    return <Loading />;
  }

  if (!order) {
    return (
      <>
        <Header />
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p>Không tìm thấy đơn hàng</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Đơn hàng #{order.orderNumber} | Admin - FEAP</title>
        <meta name="description" content={`Chi tiết đơn hàng ${order.orderNumber}`} />
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Header */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem 1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <Link
                  href="/admin/orders"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#6b7280',
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    marginBottom: '0.5rem'
                  }}
                >
                  <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
                  Quay lại danh sách đơn hàng
                </Link>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>
                  Đơn hàng #{order.orderNumber}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    backgroundColor: `${getStatusColor(order.status)}20`,
                    color: getStatusColor(order.status),
                    borderRadius: '9999px',
                    fontSize: '0.875rem',
                    fontWeight: '500'
                  }}>
                    {getStatusIcon(order.status)}
                    {getStatusText(order.status)}
                  </div>
                  <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Tạo lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}
                  </span>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={fetchOrderDetail}
                  disabled={loading}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1
                  }}
                >
                  <RefreshCw style={{ width: '1rem', height: '1rem' }} />
                  Làm mới
                </button>
                
                {nextStatuses[order.status as keyof typeof nextStatuses]?.length > 0 && (
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleStatusUpdate(e.target.value);
                      }
                    }}
                    disabled={updating}
                    style={{
                      padding: '0.75rem 1rem',
                      fontSize: '0.875rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      backgroundColor: 'white',
                      cursor: updating ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <option value="">Cập nhật trạng thái</option>
                    {nextStatuses[order.status as keyof typeof nextStatuses]?.map(status => (
                      <option key={status} value={status}>
                        {getStatusText(status)}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            {/* Main Content */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Order Items */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                  Sản phẩm đã đặt
                </h2>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {order.orderItems?.map((item) => (
                    <div key={item.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem',
                      backgroundColor: '#f9fafb',
                      borderRadius: '0.5rem'
                    }}>
                      <div style={{ width: '80px', height: '80px', position: 'relative' }}>
                        <Image
                          src={item.productVariant?.variantImage || getImagePlaceholder(80, 80)}
                          alt={item.productName}
                          fill
                          style={{ objectFit: 'cover', borderRadius: '0.5rem' }}
                        />
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                          {item.productName}
                        </h3>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                          SKU: {item.variantSku}
                        </p>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          {item.variantColor} {item.variantStorage && `- ${item.variantStorage}`}
                        </p>
                      </div>
                      
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                          Số lượng: {item.quantity}
                        </p>
                        <p style={{ fontSize: '1rem', fontWeight: '600', color: '#2563eb' }}>
                          {formatPrice(item.unitPrice)}
                        </p>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          Tổng: {formatPrice(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Timeline */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                  Lịch sử đơn hàng
                </h2>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                      width: '2.5rem',
                      height: '2.5rem',
                      backgroundColor: '#10b981',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white'
                    }}>
                      <CheckCircle style={{ width: '1.25rem', height: '1.25rem' }} />
                    </div>
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: '500' }}>Đơn hàng được tạo</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        {new Date(order.createdAt).toLocaleString('vi-VN')}
                      </p>
                    </div>
                  </div>
                  
                  {order.status !== 'PENDING_CONFIRM' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        backgroundColor: getStatusColor(order.status),
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}>
                        {getStatusIcon(order.status)}
                      </div>
                      <div>
                        <p style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                          {getStatusText(order.status)}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                          {new Date(order.updatedAt).toLocaleString('vi-VN')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Customer Info */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                  Thông tin khách hàng
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User style={{ width: '1rem', height: '1rem', color: '#6b7280' }} />
                    <span style={{ fontSize: '0.875rem' }}>{order.shippingName}</span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Phone style={{ width: '1rem', height: '1rem', color: '#6b7280' }} />
                    <span style={{ fontSize: '0.875rem' }}>{order.shippingPhone}</span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <MapPin style={{ width: '1rem', height: '1rem', color: '#6b7280', marginTop: '0.125rem' }} />
                    <div style={{ fontSize: '0.875rem', lineHeight: '1.4' }}>
                      {order.shippingAddress}
                      {order.shippingWard && `, ${order.shippingWard}`}
                      {order.shippingDistrict && `, ${order.shippingDistrict}`}
                      {order.shippingCity && `, ${order.shippingCity}`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                  Thông tin thanh toán
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Phương thức:</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                      {order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : 'VNPay'}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Trạng thái:</span>
                    <span style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: order.paymentStatus === 'PAID' ? '#10b981' : '#f59e0b'
                    }}>
                      {getPaymentStatusText(order.paymentStatus)}
                    </span>
                  </div>
                  
                  {order.vnpayTransactionId && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Mã GD VNPay:</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                        {order.vnpayTransactionId}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Summary */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                  Tổng kết đơn hàng
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Tạm tính:</span>
                    <span style={{ fontSize: '0.875rem' }}>{formatPrice(order.subtotal)}</span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Phí vận chuyển:</span>
                    <span style={{ fontSize: '0.875rem' }}>{formatPrice(order.shippingFee)}</span>
                  </div>
                  
                  {order.discountAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Giảm giá:</span>
                      <span style={{ fontSize: '0.875rem', color: '#10b981' }}>
                        -{formatPrice(order.discountAmount)}
                      </span>
                    </div>
                  )}
                  
                  <hr style={{ margin: '0.5rem 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 'bold' }}>Tổng cộng:</span>
                    <span style={{ fontSize: '1rem', fontWeight: 'bold', color: '#2563eb' }}>
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {order.notes && (
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '0.75rem',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                    Ghi chú
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.5' }}>
                    {order.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default AdminOrderDetailPage;