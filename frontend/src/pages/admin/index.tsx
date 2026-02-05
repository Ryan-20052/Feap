import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { 
  Users, Shield, Server, Activity, 
  Database, UserPlus, AlertCircle, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import StatsCard from '@/components/manager/StatsCard';
import { useAuthStore } from '@/store/authStore';
import { adminService } from '@/services/admin';
import apiService from '@/services/api';

const AdminDashboard: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (!isHydrated) return;

    if (!isAuthenticated) {
      router.push('/login?redirect=/admin');
      return;
    }

    const isAdmin = user?.roles?.some(role => role.name === 'ROLE_ADMIN');
    const isManager = user?.roles?.some(role => role.name === 'ROLE_MANAGER');

    if (isManager && !isAdmin) {
      router.push('/manager/dashboard');
      return;
    }

    if (!isAdmin) {
      toast.error('Bạn không có quyền truy cập trang Quản trị hệ thống');
      router.push('/');
      return;
    }

    fetchAdminStats();
  }, [isHydrated, isAuthenticated, user, router]);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      const statsRes = await adminService.getDashboardStats();
      if (statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch admin stats:', error);
      toast.error('Có lỗi xảy ra khi tải dữ liệu hệ thống');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
          <RefreshCw className="animate-spin" style={{ width: '2rem', height: '2rem', color: '#6366f1' }} />
        </div>
      </AdminLayout>
    );
  }

  return (
    <>
      <Head>
        <title>Hệ thống | FEAP Admin</title>
      </Head>

      <AdminLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ marginBottom: '2.5rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.5rem' }}>
              Quản trị Hệ thống
            </h1>
            <p style={{ color: '#64748b' }}>Tổng quan về người dùng, bảo mật và cấu hình hệ thống FEAP.</p>
          </div>

          {/* System Health Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
            <StatsCard
              title="Tổng người dùng"
              value={stats?.totalUsers || 0}
              icon={Users}
              color="#6366f1"
              bgColor="#eef2ff"
            />
            <StatsCard
              title="Quản trị viên"
              value={stats?.totalAdmins || 1}
              icon={Shield}
              color="#ec4899"
              bgColor="#fdf2f8"
            />
            <StatsCard
              title="Trạng thái Server"
              value="Ổn định"
              icon={Server}
              color="#10b981"
              bgColor="#ecfdf5"
            />
            <StatsCard
              title="Hoạt động gần đây"
              value={stats?.totalOrders || 0}
              icon={Activity}
              color="#f59e0b"
              bgColor="#fef3c7"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
            {/* User Management Quick Access */}
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '700' }}>Quản lý Người dùng</h3>
                <button onClick={() => router.push('/admin/users')} style={{ fontSize: '0.875rem', color: '#6366f1', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer' }}>Xem tất cả</button>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ padding: '1.25rem', backgroundColor: '#f8fafc', borderRadius: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', backgroundColor: '#eef2ff', borderRadius: '0.75rem' }}>
                    <UserPlus style={{ color: '#6366f1' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: '700' }}>Kiểm soát quyền truy cập</p>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Phân quyền Admin, Manager và User trong hệ thống.</p>
                  </div>
                </div>
                <div style={{ padding: '1.25rem', backgroundColor: '#f8fafc', borderRadius: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', backgroundColor: '#fff7ed', borderRadius: '0.75rem' }}>
                    <AlertCircle style={{ color: '#f59e0b' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: '700' }}>Tài khoản bị tạm khóa</p>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Theo dõi và xử lý các tài khoản vi phạm chính sách.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* System Config Quick Access */}
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '1.5rem' }}>Thông tin Hệ thống</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Phiên bản App</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: '700' }}>1.0.0-PROD</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Database Status</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: '700', color: '#10b981' }}>Connected</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Payment Provider</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: '700' }}>VNPay API v2.1</span>
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9' }} />
                <button 
                  onClick={() => router.push('/admin/settings')}
                  style={{ width: '100%', padding: '0.75rem', backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                >
                  Cấu hình Hệ thống
                </button>
              </div>
            </div>
          </div>
        </div>
      </AdminLayout>
    </>
  );
};

export default AdminDashboard;