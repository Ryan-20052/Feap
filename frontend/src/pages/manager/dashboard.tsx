import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Package, ShoppingCart, TrendingUp, AlertCircle, CheckCircle, Clock, Truck, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ManagerLayout from '@/components/manager/ManagerLayout';
import StatsCard from '@/components/manager/StatsCard';
import RecentOrdersTable from '@/components/manager/RecentOrdersTable';
import { useAuthStore } from '@/store/authStore';
import managerService, { DashboardStats } from '@/services/manager';
import apiService from '@/services/api';
import { formatPrice } from '@/utils/helpers';
import { Order } from '@/types';

const ManagerDashboard: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const { isAuthenticated, user, isHydrated } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return;

    if (!isAuthenticated) {
      router.push('/login?redirect=/manager/dashboard');
      return;
    }

    const isManager = user?.roles?.some(role => role.name === 'ROLE_MANAGER');

    if (!isManager) {
      toast.error('Bạn không có quyền truy cập trang Manager');
      router.push('/');
      return;
    }

    fetchStats();
  }, [isHydrated, isAuthenticated, user, router]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [statsRes, ordersRes] = await Promise.all([
        managerService.getDashboardStats(),
        apiService.get('/admin/orders?page=0&size=5&sortDir=desc') as any
      ]);

      if (statsRes.success) {
        setStats(statsRes.data);
      } else {
        toast.error('Không thể tải thống kê');
      }

      if (ordersRes.success) {
        setRecentOrders(ordersRes.data.content || []);
      }
    } catch (error: any) {
      console.error('Failed to fetch stats:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        toast.error('Bạn không có quyền truy cập');
        router.push('/');
      } else {
        toast.error('Có lỗi xảy ra khi tải dữ liệu');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ManagerLayout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '3rem', 
              height: '3rem', 
              border: '4px solid #e5e7eb', 
              borderTopColor: '#6366f1',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1rem'
            }} />
            <p style={{ color: '#6b7280' }}>Đang tải...</p>
          </div>
        </div>
      </ManagerLayout>
    );
  }

  if (!stats) {
    return (
      <ManagerLayout>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: '#6b7280' }}>Không thể tải dữ liệu</p>
        </div>
      </ManagerLayout>
    );
  }

  return (
    <>
      <Head>
        <title>Dashboard | FEAP Manager</title>
      </Head>

      <ManagerLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Welcome Banner */}
          <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            borderRadius: '1.5rem',
            padding: '2.5rem',
            marginBottom: '2.5rem',
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
          }}>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h1 style={{ fontSize: '2.25rem', fontWeight: '800', marginBottom: '0.75rem', letterSpacing: '-0.025em' }}>
                Chào buổi chiều, {user?.fullName?.split(' ')[0]}! 👋
              </h1>
              <p style={{ fontSize: '1.125rem', color: '#94a3b8', maxWidth: '600px', lineHeight: '1.6' }}>
                Bạn có <span style={{ color: '#818cf8', fontWeight: '700' }}>{stats.pendingOrders} đơn hàng</span> mới đang chờ xác nhận và <span style={{ color: '#fbbf24', fontWeight: '700' }}>{stats.outOfStockProducts} sản phẩm</span> đã hết hàng.
              </p>
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button 
                  onClick={() => router.push('/manager/orders')}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#6366f1',
                    color: 'white',
                    borderRadius: '0.75rem',
                    border: 'none',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#4f46e5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6366f1'}
                >
                  Xử lý đơn hàng
                </button>
                <button 
                  onClick={() => router.push('/manager/products/new')}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    borderRadius: '0.75rem',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
                >
                  Thêm sản phẩm
                </button>
              </div>
            </div>

            {/* Abstract Background Shapes */}
            <div style={{
              position: 'absolute',
              top: '-50px',
              right: '-50px',
              width: '300px',
              height: '300px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
            }} />
          </div>

          {/* Quick Stats Grid */}
          <div style={{ marginBottom: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp style={{ width: '1.25rem', height: '1.25rem', color: '#6366f1' }} />
                Thông tin tổng quan
              </h2>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
              <StatsCard
                title="Sản phẩm đang bán"
                value={stats.activeProducts}
                icon={Package}
                color="#6366f1"
                bgColor="#eef2ff"
              />
              <StatsCard
                title="Đơn hàng chờ xử lý"
                value={stats.pendingOrders}
                icon={Clock}
                color="#f59e0b"
                bgColor="#fef3c7"
              />
              <StatsCard
                title="Doanh thu hôm nay"
                value={formatPrice(stats.todayRevenue)}
                icon={TrendingUp}
                color="#10b981"
                bgColor="#ecfdf5"
              />
              <StatsCard
                title="Tổng doanh thu"
                value={formatPrice(stats.totalRevenue)}
                icon={TrendingUp}
                color="#8b5cf6"
                bgColor="#f5f3ff"
              />
            </div>
          </div>
          
          <RecentOrdersTable orders={recentOrders} />

          {/* Two Column Section */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            {/* Detailed Stats */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Secondary Product Stats */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '1.5rem',
                padding: '2rem',
                border: '1px solid #f1f5f9',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '1.5rem' }}>
                  📦 Trạng thái Sản phẩm
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                  <div style={{ padding: '1.25rem', backgroundColor: '#f8fafc', borderRadius: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#64748b' }}>Tổng số lượng</span>
                    <span style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }}>{stats.totalProducts}</span>
                  </div>
                  <div style={{ padding: '1.25rem', backgroundColor: '#fff7ed', borderRadius: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#b45309' }}>Sắp hết hàng</span>
                    <span style={{ fontSize: '1.125rem', fontWeight: '700', color: '#9a3412' }}>{stats.outOfStockProducts}</span>
                  </div>
                </div>
              </div>

              {/* Order Status Breakdown */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '1.5rem',
                padding: '2rem',
                border: '1px solid #f1f5f9',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '1.5rem' }}>
                  📋 Phân tích Đơn hàng
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                  {[
                    { label: 'Tổng số', value: stats.totalOrders, color: '#6366f1' },
                    { label: 'Đang giao', value: stats.shippingOrders, color: '#3b82f6' },
                    { label: 'Hoàn thành', value: stats.completedOrders, color: '#10b981' }
                  ].map((item, i) => (
                    <div key={i} style={{ padding: '1rem', textAlign: 'center' }}>
                      <p style={{ fontSize: '1.5rem', fontWeight: '800', color: item.color, marginBottom: '0.25rem' }}>{item.value}</p>
                      <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Activity Sidebar */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '1.5rem',
              padding: '2rem',
              border: '1px solid #f1f5f9',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
            }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock style={{ width: '1rem', height: '1rem' }} />
                Thông báo nhanh
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {stats.pendingOrders > 0 && (
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f59e0b', marginTop: '6px', flexShrink: 0 }} />
                    <p style={{ fontSize: '0.875rem', color: '#475569', lineHeight: '1.5' }}>
                      Bạn có <strong>{stats.pendingOrders} đơn hàng</strong> đang chờ xác nhận.
                    </p>
                  </div>
                )}
                {stats.outOfStockProducts > 0 && (
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444', marginTop: '6px', flexShrink: 0 }} />
                    <p style={{ fontSize: '0.875rem', color: '#475569', lineHeight: '1.5' }}>
                      Có <strong>{stats.outOfStockProducts} sản phẩm</strong> đã hết hàng trong kho.
                    </p>
                  </div>
                )}
                <div style={{
                  marginTop: '1rem',
                  padding: '1.25rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '1rem',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '0.75rem' }}>Cần trợ giúp?</p>
                  <button style={{
                    width: '100%',
                    padding: '0.625rem',
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: '#0f172a',
                    cursor: 'pointer'
                  }}>
                    Xem tài liệu hướng dẫn
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </ManagerLayout>
    </>
  );
};

export default ManagerDashboard;
