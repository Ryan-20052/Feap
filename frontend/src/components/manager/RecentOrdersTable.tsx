import React from 'react';
import Link from 'next/link';
import { Truck, CheckCircle, Clock, XCircle, Eye, Package } from 'lucide-react';
import { formatPrice } from '@/utils/helpers';
import { Order } from '@/types';

interface RecentOrdersTableProps {
  orders: any[];
  basePath?: string;
}

const RecentOrdersTable: React.FC<RecentOrdersTableProps> = ({ orders, basePath = '/manager' }) => {
  const getStatusBadge = (status: string) => {
    const statusConfig: any = {
      'PENDING_CONFIRM': { bg: '#fff7ed', color: '#c2410c', text: 'Chờ xác nhận', icon: Clock },
      'PACKING': { bg: '#e0f2fe', color: '#0369a1', text: 'Đang đóng gói', icon: Package },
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
        padding: '0.25rem 0.625rem',
        borderRadius: '9999px',
        backgroundColor: config.bg,
        color: config.color,
        fontSize: '0.75rem',
        fontWeight: '600',
        whiteSpace: 'nowrap'
      }}>
        <Icon style={{ width: '0.75rem', height: '0.75rem' }} />
        {config.text}
      </span>
    );
  };

  return (
    <div style={{
        backgroundColor: 'white',
        borderRadius: '1.5rem',
        padding: '2rem',
        border: '1px solid #f1f5f9',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        marginTop: '2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }}>
                Đơn hàng gần đây
            </h3>
            <Link href={`${basePath}/orders`} style={{ fontSize: '0.875rem', fontWeight: '600', color: '#6366f1', textDecoration: 'none' }}>
                Xem tất cả
            </Link>
        </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
              <th style={{ padding: '1rem 0.5rem', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}>Mã đơn</th>
              <th style={{ padding: '1rem 0.5rem', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}>Khách hàng</th>
              <th style={{ padding: '1rem 0.5rem', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}>Tổng tiền</th>
              <th style={{ padding: '1rem 0.5rem', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}>Trạng thái</th>
              <th style={{ padding: '1rem 0.5rem', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}></th>
            </tr>
          </thead>
          <tbody>
            {orders && orders.length > 0 ? (
                orders.map((order) => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                      <td style={{ padding: '1rem 0.5rem', fontWeight: '600', color: '#0f172a' }}>#{order.id}</td>
                      <td style={{ padding: '1rem 0.5rem', color: '#334155' }}>
                        {order.user?.fullName || order.shippingName || 'Khách lẻ'}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', fontWeight: '600', color: '#0f172a' }}>{formatPrice(order.totalAmount)}</td>
                      <td style={{ padding: '1rem 0.5rem' }}>{getStatusBadge(order.status)}</td>
                      <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                        <Link 
                            href={`${basePath}/orders/${order.id}`}
                            style={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                width: '2rem',
                                height: '2rem',
                                borderRadius: '0.5rem',
                                color: '#64748b',
                                backgroundColor: '#f8fafc',
                                transition: 'all 0.2s'
                            }}
                        >
                            <Eye style={{ width: '1rem', height: '1rem' }} />
                        </Link>
                      </td>
                    </tr>
                  ))
            ) : (
                <tr>
                    <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Chưa có đơn hàng nào</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentOrdersTable;
