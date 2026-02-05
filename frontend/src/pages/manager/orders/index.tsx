import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Eye, Clock, CheckCircle, Truck, XCircle, Search, Filter } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ManagerLayout from '@/components/manager/ManagerLayout';
import apiService from '@/services/api';
import { formatPrice } from '@/utils/helpers';
import { Order } from '@/types';

const ManagerOrders: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      let url = `/admin/orders?page=${page}&size=20&sortDir=desc`;
      if (statusFilter) {
        url += `&status=${statusFilter}`;
      }
      // Note: Backend might need search param implementation for userId or orderId search
      
      const response = await apiService.get(url) as any;
      if (response.success) {
        setOrders(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
      }
    } catch (error: any) {
      toast.error('Không thể tải danh sách đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: any = {
      'PENDING_CONFIRM': { bg: '#fff7ed', color: '#c2410c', text: 'Chờ xác nhận', icon: Clock },
      'PACKING': { bg: '#e0f2fe', color: '#0369a1', text: 'Đang đóng gói', icon: PackageIcon },
      'SHIPPING': { bg: '#f0f9ff', color: '#0284c7', text: 'Đang giao hàng', icon: Truck },
      'SUCCESS': { bg: '#dcfce7', color: '#15803d', text: 'Hoàn thành', icon: CheckCircle },
      'FAILED': { bg: '#fee2e2', color: '#b91c1c', text: 'Thất bại', icon: XCircle },
      'CANCELLED': { bg: '#f3f4f6', color: '#4b5563', text: 'Đã hủy', icon: XCircle },
    };

    const config = statusConfig[status] || { bg: '#f3f4f6', color: '#4b5563', text: status, icon: Clock };
    const Icon = config.icon;

    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.375rem',
        padding: '0.25rem 0.75rem',
        borderRadius: '9999px',
        backgroundColor: config.bg,
        color: config.color,
        fontSize: '0.75rem',
        fontWeight: '600',
        whiteSpace: 'nowrap'
      }}>
        <Icon style={{ width: '0.875rem', height: '0.875rem' }} />
        {config.text}
      </span>
    );
  };

  const PackageIcon = ({ style }: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M16.5 9.4 7.5 4.21" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );

  return (
    <>
      <ManagerLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: '1.875rem', fontWeight: '800', color: '#111827' }}>Quản lý Đơn hàng</h1>
              <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>Xem và xử lý các đơn hàng từ khách hàng</p>
            </div>
          </div>

          {/* Filters */}
          <div style={{ 
            backgroundColor: 'white', 
            padding: '1.5rem', 
            borderRadius: '1rem', 
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            marginBottom: '2rem',
            display: 'flex',
            gap: '1rem',
            alignItems: 'center'
          }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', width: '1.25rem', height: '1.25rem' }} />
              <input 
                type="text" 
                placeholder="Tìm kiếm mã đơn, khách hàng..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.75rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #e5e7eb',
                  fontSize: '0.875rem'
                }}
              />
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '0.75rem 2rem 0.75rem 1rem',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb',
                fontSize: '0.875rem',
                backgroundColor: 'white',
                cursor: 'pointer'
              }}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="PENDING_CONFIRM">Chờ xác nhận</option>
              <option value="PACKING">Đang đóng gói</option>
              <option value="SHIPPING">Đang giao hàng</option>
              <option value="SUCCESS">Hoàn thành</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>

          {/* Table */}
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center' }}>Đang tải...</div>
            ) : orders.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>Không có đơn hàng nào</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                      <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Mã đơn</th>
                      <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Khách hàng</th>
                      <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Ngày đặt</th>
                      <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Tổng tiền</th>
                      <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Trạng thái</th>
                      <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '1rem', fontWeight: '500', color: '#111827' }}>#{order.id}</td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: '500', color: '#111827' }}>
                            {order.user?.fullName || order.shippingName || 'Khách lẻ'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{order.shippingPhone}</div>
                        </td>
                        <td style={{ padding: '1rem', color: '#4b5563', fontSize: '0.875rem' }}>
                          {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                          <br />
                          <span style={{ fontSize: '0.75rem' }}>{new Date(order.createdAt).toLocaleTimeString('vi-VN')}</span>
                        </td>
                        <td style={{ padding: '1rem', fontWeight: '600', color: '#111827' }}>
                          {formatPrice(order.totalAmount)}
                        </td>
                        <td style={{ padding: '1rem' }}>
                          {getStatusBadge(order.status)}
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <Link 
                            href={`/manager/orders/${order.id}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '2rem',
                              height: '2rem',
                              borderRadius: '0.375rem',
                              backgroundColor: '#f3f4f6',
                              color: '#4b5563',
                              transition: 'all 0.2s'
                            }}
                          >
                            <Eye style={{ width: '1rem', height: '1rem' }} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                <button 
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '0.375rem',
                    border: '1px solid #e5e7eb',
                    backgroundColor: page === 0 ? '#f3f4f6' : 'white',
                    color: page === 0 ? '#9ca3af' : '#374151',
                    cursor: page === 0 ? 'not-allowed' : 'pointer'
                  }}
                >
                  Trước
                </button>
                <div style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', color: '#374151' }}>
                  Trang {page + 1} / {totalPages}
                </div>
                <button 
                  onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  disabled={page >= totalPages - 1}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '0.375rem',
                    border: '1px solid #e5e7eb',
                    backgroundColor: page >= totalPages - 1 ? '#f3f4f6' : 'white',
                    color: page >= totalPages - 1 ? '#9ca3af' : '#374151',
                    cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  Sau
                </button>
              </div>
            )}
          </div>
        </div>
      </ManagerLayout>
    </>
  );
};

export default ManagerOrders;
