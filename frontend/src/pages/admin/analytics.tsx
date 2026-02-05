import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  ChevronLeft, TrendingUp, DollarSign, Users, Package,
  Calendar, Download, BarChart3, PieChart, Activity
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { adminService } from '@/services/admin';
import { formatPrice } from '@/utils/helpers';

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  revenueGrowth: number;
  orderGrowth: number;
  userGrowth: number;
  topProducts: Array<{
    id: number;
    name: string;
    totalSold: number;
    revenue: number;
  }>;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
    orders: number;
  }>;
  ordersByStatus: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
}

const AdminAnalyticsPage: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30'); // Last 30 days

  useEffect(() => {
    if (!isHydrated) return;

    if (!isAuthenticated) {
      router.push('/login?redirect=/admin/analytics');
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

    fetchAnalytics();
  }, [isAuthenticated, isHydrated, user, router, dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      const [statsRes, revenueRes, productsRes] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getRevenueChart(parseInt(dateRange)),
        adminService.getTopProducts(10)
      ]);

      if (statsRes.success && revenueRes.success && productsRes.success) {
        const stats = statsRes.data;
        const revenueData = revenueRes.data;
        const topProducts = productsRes.data;
        
        // Transform backend data to AnalyticsData format
        const analyticsData: AnalyticsData = {
          totalRevenue: stats.totalRevenue || 0,
          totalOrders: stats.totalOrders || 0,
          totalUsers: stats.totalUsers || 0,
          totalProducts: stats.totalProducts || 0,
          revenueGrowth: 5.2, // Placeholder or calculated from history if available
          orderGrowth: 3.1,
          userGrowth: 1.5,
          topProducts: topProducts.map((p: any, index: number) => ({
             id: index + 1,
             name: p.name || p.productName,
             totalSold: p.soldQuantity || p.totalSold,
             revenue: p.revenue
          })),
          revenueByMonth: revenueData.map((d: any) => ({
            month: d.label || d.date, 
            revenue: d.revenue || d.amount,
            orders: d.orderCount || 0
          })),
          ordersByStatus: [
             { status: 'SUCCESS', count: stats.completedOrders || 0, percentage: 0 },
             { status: 'SHIPPING', count: stats.shippingOrders || 0, percentage: 0 },
             { status: 'PACKING', count: stats.packingOrders || 0, percentage: 0 },
             { status: 'PENDING_CONFIRM', count: stats.pendingOrders || 0, percentage: 0 },
             { status: 'CANCELLED', count: stats.cancelledOrders || 0, percentage: 0 }
          ]
        };

        // Calculate percentages
        const totalStatOrders = analyticsData.ordersByStatus.reduce((sum, item) => sum + item.count, 0);
        if (totalStatOrders > 0) {
            analyticsData.ordersByStatus.forEach(item => {
                item.percentage = Math.round((item.count / totalStatOrders) * 100);
            });
        }

        setAnalytics(analyticsData);
      }
    } catch (error: any) {
      console.error('Analytics error:', error);
      toast.error('Có lỗi xảy ra khi tải dữ liệu thống kê');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    toast.success('Tính năng xuất báo cáo đang được phát triển');
  };

  if (loading) {
    return (
      <AdminLayout>
        <Loading />
      </AdminLayout>
    );
  }

  if (!analytics) return null;

  return (
    <>
      <Head>
        <title>Báo cáo & Thống kê | Admin - FEAP</title>
      </Head>

      <AdminLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>
                Báo cáo & Thống kê
              </h1>
              <p style={{ color: '#6b7280', marginTop: '0.25rem' }}>
                Phân tích hiệu suất kinh doanh và hành vi người dùng
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                style={{
                  padding: '0.625rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '0.75rem',
                  fontSize: '0.875rem',
                  backgroundColor: 'white',
                  fontWeight: '500'
                }}
              >
                <option value="7">7 ngày qua</option>
                <option value="30">30 ngày qua</option>
                <option value="90">90 ngày qua</option>
              </select>
              
              <button
                onClick={exportReport}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.625rem 1rem',
                  backgroundColor: '#6366f1',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                <Download style={{ width: '1rem', height: '1rem' }} />
                Xuất Excel
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
            {[
              { label: 'Doanh thu', value: formatPrice(analytics.totalRevenue), growth: analytics.revenueGrowth, icon: DollarSign, color: '#6366f1', bg: '#eef2ff' },
              { label: 'Đơn hàng', value: analytics.totalOrders, growth: analytics.orderGrowth, icon: Package, color: '#f59e0b', bg: '#fef3c7' },
              { label: 'Người dùng', value: analytics.totalUsers, growth: analytics.userGrowth, icon: Users, color: '#10b981', bg: '#ecfdf5' },
              { label: 'Sản phẩm', value: analytics.totalProducts, growth: null, icon: Activity, color: '#ec4899', bg: '#fdf2f8' },
            ].map((metric, i) => (
              <div key={i} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ padding: '0.75rem', borderRadius: '0.75rem', backgroundColor: metric.bg }}>
                    <metric.icon style={{ width: '1.25rem', height: '1.25rem', color: metric.color }} />
                  </div>
                  {metric.growth && (
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#10b981', backgroundColor: '#ecfdf5', padding: '0.25rem 0.625rem', borderRadius: '9999px', height: 'fit-content' }}>
                      +{metric.growth}%
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: '500' }}>{metric.label}</p>
                <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#0f172a', marginTop: '0.25rem' }}>{metric.value}</p>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            {/* Revenue Trend */}
            <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1.5rem', border: '1px solid #f1f5f9' }}>
               <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Xu hướng Doanh thu</h3>
               <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', gap: '0.75rem' }}>
                  {analytics.revenueByMonth.map((item, idx) => (
                    <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                       <div style={{ 
                         width: '100%', 
                         height: `${(item.revenue / Math.max(...analytics.revenueByMonth.map(r => r.revenue), 1)) * 240}px`,
                         minHeight: '4px',
                         backgroundColor: '#6366f1',
                         borderRadius: '4px 4px 0 0',
                         opacity: 0.8
                       }} />
                       <span style={{ fontSize: '0.625rem', color: '#94a3b8', transform: 'rotate(-45deg)', whiteSpace: 'nowrap' }}>{item.month}</span>
                    </div>
                  ))}
               </div>
            </div>

            {/* Status Breakdown */}
            <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1.5rem', border: '1px solid #f1f5f9' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Trạng thái Đơn hàng</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {analytics.ordersByStatus.map((item, idx) => {
                  const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];
                  const labels = { 'SUCCESS': 'Hoàn thành', 'SHIPPING': 'Đang giao', 'PACKING': 'Đóng gói', 'PENDING_CONFIRM': 'Chờ xác nhận', 'CANCELLED': 'Đã hủy' };
                  return (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: '500', color: '#475569' }}>{labels[item.status as keyof typeof labels]}</span>
                        <span style={{ fontWeight: '700' }}>{item.count} ({item.percentage}%)</span>
                      </div>
                      <div style={{ height: '0.5rem', backgroundColor: '#f1f5f9', borderRadius: '9999px', overflow: 'hidden' }}>
                        <div style={{ width: `${item.percentage}%`, height: '100%', backgroundColor: colors[idx] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1.5rem', border: '1px solid #f1f5f9' }}>
             <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Top 10 Sản phẩm Hiệu quả nhất</h3>
             <table style={{ width: '100%', borderCollapse: 'collapse' }}>
               <thead>
                 <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                   <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Hạng</th>
                   <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Tên sản phẩm</th>
                   <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Đã bán</th>
                   <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Doanh thu</th>
                 </tr>
               </thead>
               <tbody>
                  {analytics.topProducts.map((p, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f8fafc' }}>
                      <td style={{ padding: '1rem' }}><span style={{ fontWeight: '700', color: i < 3 ? '#6366f1' : '#94a3b8' }}>#{i+1}</span></td>
                      <td style={{ padding: '1rem', fontWeight: '500' }}>{p.name}</td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>{p.totalSold}</td>
                      <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '700', color: '#10b981' }}>{formatPrice(p.revenue)}</td>
                    </tr>
                  ))}
               </tbody>
             </table>
          </div>
        </div>
      </AdminLayout>
    </>
  );
};

export default AdminAnalyticsPage;