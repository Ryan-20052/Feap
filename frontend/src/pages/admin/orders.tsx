import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  Search, Filter, Eye, Edit, Package, Truck, 
  CheckCircle, XCircle, Clock, AlertCircle,
  ChevronLeft, ChevronRight, RefreshCw, Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { adminService } from '@/services/admin';
import { exportOrdersToCSV } from '@/utils/exportUtils';
import { formatPrice } from '@/utils/helpers';
import { Order } from '@/types';

const AdminOrdersPage: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize] = useState(20);

  useEffect(() => {
    if (!isHydrated) return;
    
    if (!isAuthenticated) {
      router.push('/login?redirect=/admin/orders');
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

    // Get filters from URL
    const { status, paymentStatus, search } = router.query;
    if (status) setStatusFilter(status as string);
    if (paymentStatus) setPaymentStatusFilter(paymentStatus as string);
    if (search) setSearchTerm(search as string);

    fetchOrders();
  }, [isHydrated, isAuthenticated, user, router, currentPage, statusFilter, paymentStatusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAllOrders({
        page: currentPage,
        size: pageSize,
        sortBy: 'createdAt',
        sortDir: 'desc',
        status: statusFilter || undefined,
        paymentStatus: paymentStatusFilter || undefined
      });
      
      if (response.success && response.data) {
        setOrders(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
        setTotalElements(response.data.totalElements || 0);
      } else {
        toast.error('Có lỗi xảy ra khi tải danh sách đơn hàng');
      }
    } catch (error: any) {
      console.error('Orders error:', error);
      toast.error('Có lỗi xảy ra khi tải danh sách đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      setUpdating(orderId);
      const response = await adminService.updateOrderStatus(orderId, newStatus);
      
      if (response.success) {
        toast.success('Cập nhật trạng thái đơn hàng thành công');
        fetchOrders();
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi cập nhật trạng thái');
      }
    } catch (error: any) {
      console.error('Update status error:', error);
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM': return <Clock style={{ width: '1rem', height: '1rem' }} />;
      case 'PACKING': return <Package style={{ width: '1rem', height: '1rem' }} />;
      case 'SHIPPING': return <Truck style={{ width: '1rem', height: '1rem' }} />;
      case 'SUCCESS': return <CheckCircle style={{ width: '1rem', height: '1rem' }} />;
      case 'CANCELLED': return <XCircle style={{ width: '1rem', height: '1rem' }} />;
      default: return <AlertCircle style={{ width: '1rem', height: '1rem' }} />;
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

  if (loading && orders.length === 0) {
    return (
      <AdminLayout>
        <Loading />
      </AdminLayout>
    );
  }

  return (
    <>
      <Head>
        <title>Quản lý đơn hàng | Admin - FEAP</title>
      </Head>

      <AdminLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>
                Quản lý đơn hàng
              </h1>
              <p style={{ color: '#6b7280', marginTop: '0.25rem' }}>
                Tổng cộng {totalElements} đơn hàng trong hệ thống
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={fetchOrders}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem',
                  backgroundColor: 'white', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '0.75rem',
                  fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer'
                }}
              >
                <RefreshCw style={{ width: '1rem', height: '1rem' }} />
                Làm mới
              </button>
              <button
                onClick={() => exportOrdersToCSV(orders)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem',
                  backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '0.75rem',
                  fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer'
                }}
              >
                <Download style={{ width: '1rem', height: '1rem' }} />
                Xuất Excel
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div style={{
            backgroundColor: 'white', borderRadius: '1rem', padding: '1.25rem', marginBottom: '1.5rem',
            border: '1px solid #f1f5f9', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center'
          }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  width: '100%', padding: '0.625rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem',
                  fontSize: '0.875rem', backgroundColor: '#f8fafc'
                }}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="PENDING_CONFIRM">Chờ xác nhận</option>
                <option value="PACKING">Đang đóng gói</option>
                <option value="SHIPPING">Đang giao hàng</option>
                <option value="SUCCESS">Đã giao hàng</option>
                <option value="CANCELLED">Đã hủy</option>
              </select>
            </div>
            <button
              onClick={() => { setStatusFilter(''); setCurrentPage(0); }}
              style={{ fontSize: '0.875rem', color: '#6366f1', background: 'none', border: 'none', fontWeight: '600', cursor: 'pointer' }}
            >
              Xóa bộ lọc
            </button>
          </div>

          {/* Table */}
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <tr>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Mã đơn</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Khách hàng</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Tổng tiền</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Trạng thái</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Ngày đặt</th>
                  <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '1rem', fontWeight: '700', color: '#111827' }}>#{order.id}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#0f172a' }}>{order.shippingName}</span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{order.shippingPhone}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: '700', color: '#059669' }}>{formatPrice(order.totalAmount)}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem',
                        borderRadius: '9999px', backgroundColor: `${getStatusColor(order.status)}15`,
                        color: getStatusColor(order.status), fontSize: '0.75rem', fontWeight: '700'
                      }}>
                        {getStatusIcon(order.status)}
                        {getStatusText(order.status)}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
                      {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => router.push(`/admin/orders/${order.id}`)} style={{ padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}>
                          <Eye style={{ width: '1rem', height: '1rem', color: '#64748b' }} />
                        </button>
                        {nextStatuses[order.status as keyof typeof nextStatuses]?.length > 0 && (
                          <select
                            onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                            value=""
                            style={{ padding: '0.25rem 0.5rem', borderRadius: '0.5rem', fontSize: '0.75rem', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', cursor: 'pointer' }}
                          >
                            <option value="">Cập nhật</option>
                            {nextStatuses[order.status as keyof typeof nextStatuses].map(st => (
                              <option key={st} value={st}>{getStatusText(st)}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <div style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>Không có đơn hàng nào</div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
              <button onClick={() => setCurrentPage(c => Math.max(0, c - 1))} disabled={currentPage === 0} style={{ padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', opacity: currentPage === 0 ? 0.5 : 1 }}>
                <ChevronLeft style={{ width: '1.25rem', height: '1.25rem' }} />
              </button>
              <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>Trang {currentPage + 1} / {totalPages}</span>
              <button onClick={() => setCurrentPage(c => Math.min(totalPages - 1, c + 1))} disabled={currentPage >= totalPages - 1} style={{ padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', opacity: currentPage >= totalPages - 1 ? 0.5 : 1 }}>
                <ChevronRight style={{ width: '1.25rem', height: '1.25rem' }} />
              </button>
            </div>
          )}
        </div>
      </AdminLayout>
    </>
  );
};

export default AdminOrdersPage;