import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { 
  ArrowLeft, Package, User, MapPin, Phone, 
  Calendar, CreditCard, Truck, CheckCircle,
  Clock, XCircle, RefreshCw, Eye
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import ManagerLayout from '@/components/manager/ManagerLayout';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { adminService } from '@/services/admin';
import { formatPrice, getSafeImageUrl } from '@/utils/helpers';
import { Order } from '@/types';
import apiService from '@/services/api';

const ManagerOrderDetailPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!isHydrated) return;

    if (!isAuthenticated) {
      router.push('/login?redirect=/manager/orders');
      return;
    }

    const hasManagerAccess = user?.roles?.some(role => 
      role.name === 'ROLE_MANAGER' || role.name === 'ROLE_ADMIN'
    );

    if (!hasManagerAccess) {
      toast.error('Bạn không có quyền truy cập trang này');
      router.push('/');
      return;
    }

    if (id) {
      fetchOrderDetail();
    }
  }, [isHydrated, isAuthenticated, user, router, id]);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const data = await apiService.get(`/orders/${id}`) as any;
      
      if (data.success && data.data) {
        setOrder(data.data);
      } else {
        toast.error('Không tìm thấy đơn hàng');
        router.push('/manager/orders');
      }
    } catch (error: any) {
      console.error('Order detail error:', error);
      toast.error('Có lỗi xảy ra khi tải chi tiết đơn hàng');
      router.push('/manager/orders');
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
        fetchOrderDetail(); 
      }
    } catch (error: any) {
      console.error('Update status error:', error);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM': return <Clock size={20} />;
      case 'PACKING': return <Package size={20} />;
      case 'SHIPPING': return <Truck size={20} />;
      case 'SUCCESS': return <CheckCircle size={20} />;
      case 'CANCELLED': return <XCircle size={20} />;
      default: return <Clock size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM': return '#f59e0b';
      case 'PACKING': return '#8b5cf6';
      case 'SHIPPING': return '#06b6d4';
      case 'SUCCESS': return '#10b981';
      case 'CANCELLED': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM': return 'Chờ xác nhận';
      case 'PACKING': return 'Đang đóng gói';
      case 'SHIPPING': return 'Đang giao hàng';
      case 'SUCCESS': return 'Đã giao hàng';
      case 'CANCELLED': return 'Đã hủy';
      default: return status;
    }
  };

  const nextStatuses = {
    'PENDING_CONFIRM': ['PACKING', 'CANCELLED'],
    'PACKING': ['SHIPPING', 'CANCELLED'],
    'SHIPPING': ['SUCCESS'],
    'SUCCESS': [],
    'CANCELLED': []
  };

  if (loading && !order) {
    return (
      <ManagerLayout>
        <Loading />
      </ManagerLayout>
    );
  }

  if (!order) return null;

  return (
    <>
      <Head>
        <title>Đơn hàng #{order.id} | Manager FEAP</title>
      </Head>

      <ManagerLayout>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <Link href="/manager/orders" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                <ArrowLeft size={16} /> Quay lại danh sách
              </Link>
              <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a' }}>Đơn hàng #{order.id}</h1>
              <p style={{ color: '#64748b' }}>Mã vận đơn: {order.orderNumber}</p>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={fetchOrderDetail} style={{ padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}>
                <RefreshCw size={20} />
              </button>
              
              {nextStatuses[order.status as keyof typeof nextStatuses]?.length > 0 && (
                <select
                  onChange={(e) => e.target.value && handleStatusUpdate(e.target.value)}
                  disabled={updating}
                  style={{ padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', background: '#6366f1', color: 'white', fontWeight: '600', cursor: 'pointer' }}
                  value=""
                >
                  <option value="" disabled>Cập nhật trạng thái</option>
                  {nextStatuses[order.status as keyof typeof nextStatuses]?.map(status => (
                    <option key={status} value={status}>{getStatusText(status)}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Items Card */}
              <div style={{ background: 'white', borderRadius: '1.5rem', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>Sản phẩm ({order.orderItems?.length})</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {order.orderItems?.map((item) => (
                    <div key={item.id} style={{ display: 'flex', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '1rem' }}>
                      <div style={{ width: '80px', height: '80px', borderRadius: '0.75rem', overflow: 'hidden', flexShrink: 0 }}>
                        <img src={getSafeImageUrl(item.productVariant?.variantImage)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ fontWeight: '700', color: '#0f172a' }}>{item.productName}</h4>
                        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>{item.variantColor} | {item.variantStorage || item.variantSize}</p>
                        <p style={{ fontSize: '0.8125rem', color: '#94a3b8', marginTop: '0.25rem' }}>SKU: {item.variantSku}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: '700', color: '#6366f1' }}>{formatPrice(item.unitPrice)}</p>
                        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>x{item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Payment Summary */}
              <div style={{ background: 'white', borderRadius: '1.5rem', padding: '1.5rem', border: '1px solid #f1f5f9' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>Chi phí</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Tạm tính</span>
                    <span>{formatPrice(order.subtotal)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Phí vận chuyển</span>
                    <span>{formatPrice(order.shippingFee)}</span>
                  </div>
                  {order.discountAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}>
                      <span>Giảm giá</span>
                      <span>-{formatPrice(order.discountAmount)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px dashed #e2e8f0' }}>
                    <span style={{ fontWeight: '700', fontSize: '1.125rem' }}>Tổng cộng</span>
                    <span style={{ fontWeight: '800', fontSize: '1.25rem', color: '#6366f1' }}>{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Status Section */}
              <div style={{ background: 'white', borderRadius: '1.5rem', padding: '1.5rem', border: '1px solid #f1f5f9' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Trạng thái</h3>
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', 
                  borderRadius: '0.75rem', background: `${getStatusColor(order.status)}10`, color: getStatusColor(order.status)
                }}>
                  {getStatusIcon(order.status)}
                  <span style={{ fontWeight: '700' }}>{getStatusText(order.status)}</span>
                </div>
                <div style={{ marginTop: '1rem', fontSize: '0.8125rem', color: '#94a3b8' }}>
                  Cập nhật: {new Date(order.updatedAt).toLocaleString('vi-VN')}
                </div>
              </div>

              {/* Shipping Info */}
              <div style={{ background: 'white', borderRadius: '1.5rem', padding: '1.5rem', border: '1px solid #f1f5f9' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Giao hàng</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <User size={18} style={{ color: '#94a3b8' }} />
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '0.875rem' }}>{order.shippingName}</p>
                      <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>Người nhận</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <Phone size={18} style={{ color: '#94a3b8' }} />
                    <p style={{ fontSize: '0.875rem' }}>{order.shippingPhone}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <MapPin size={18} style={{ color: '#94a3b8' }} />
                    <p style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>{order.shippingAddress}</p>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div style={{ background: 'white', borderRadius: '1.5rem', padding: '1.5rem', border: '1px solid #f1f5f9' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Thanh toán</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <CreditCard size={18} style={{ color: '#94a3b8' }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{order.paymentMethod}</span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: order.paymentStatus === 'PAID' ? '#10b981' : '#f59e0b', marginTop: '0.5rem', fontWeight: '700' }}>
                  {order.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chờ thanh toán'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </ManagerLayout>
    </>
  );
};

export default ManagerOrderDetailPage;
