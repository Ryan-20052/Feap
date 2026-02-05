import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  Search, Filter, Eye, Edit, UserCheck, UserX, 
  Shield, ChevronLeft, ChevronRight, RefreshCw,
  Mail, Phone, MapPin, Calendar, Crown, Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { adminService } from '@/services/admin';
import { exportUsersToCSV } from '@/utils/exportUtils';
import { User } from '@/types';

const AdminUsersPage: React.FC = () => {
  const router = useRouter();
  const { user: currentUser, isAuthenticated, isHydrated } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize] = useState(20);

  useEffect(() => {
    if (!isHydrated) return;

    if (!isAuthenticated) {
      router.push('/login?redirect=/admin/users');
      return;
    }

    const hasAdminAccess = currentUser?.roles?.some((role: any) => 
      role.name === 'ROLE_ADMIN'
    );

    if (!hasAdminAccess) {
      toast.error('Bạn không có quyền truy cập trang này');
      router.push('/');
      return;
    }

    fetchUsers();
  }, [isHydrated, isAuthenticated, currentUser, router, currentPage, statusFilter, roleFilter, searchTerm]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAllUsers({
        page: currentPage,
        size: pageSize,
        sortBy: 'createdAt',
        sortDir: 'desc',
        status: statusFilter || undefined,
        keyword: searchTerm || undefined
      });
      
      if (response.success && response.data) {
        let filteredUsers = response.data.content || [];
        if (roleFilter) {
          filteredUsers = filteredUsers.filter((u: User) => 
            u.roles?.some(role => role.name === roleFilter)
          );
        }
        
        setUsers(filteredUsers);
        setTotalPages(response.data.totalPages || 0);
        setTotalElements(response.data.totalElements || 0);
      }
    } catch (error: any) {
      console.error('Users error:', error);
      toast.error('Có lỗi xảy ra khi tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (userId: number, newStatus: string) => {
    if (userId === currentUser?.id) {
      toast.error('Bạn không thể thay đổi trạng thái của chính mình');
      return;
    }
    try {
      setUpdating(userId);
      const response = await adminService.updateUserStatus(userId, newStatus);
      if (response.success) {
        toast.success('Cập nhật trạng thái người dùng thành công');
        fetchUsers();
      }
    } catch (error: any) {
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return '#10b981';
      case 'INACTIVE': return '#94a3b8';
      case 'SUSPENDED': return '#f59e0b';
      case 'BANNED': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Hoạt động';
      case 'INACTIVE': return 'Ngoại tuyến';
      case 'SUSPENDED': return 'Tạm khóa';
      case 'BANNED': return 'Khóa vĩnh viễn';
      default: return status;
    }
  };

  if (loading && users.length === 0) {
    return (
      <AdminLayout>
        <Loading />
      </AdminLayout>
    );
  }

  return (
    <>
      <Head>
        <title>Người dùng | FEAP Admin</title>
      </Head>

      <AdminLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>
                Quản lý người dùng
              </h1>
              <p style={{ color: '#6b7280', marginTop: '0.25rem' }}>
                Danh sách thành viên và phân quyền trong hệ thống
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                onClick={() => exportUsersToCSV(users)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem',
                  backgroundColor: '#6366f1', color: 'white', border: 'none', borderRadius: '0.75rem',
                  fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer'
                }}
              >
                <Download style={{ width: '1rem', height: '1rem' }} />
                Xuất danh sách
              </button>
            </div>
          </div>

          <div style={{
            backgroundColor: 'white', borderRadius: '1rem', padding: '1.5rem', marginBottom: '2rem',
            border: '1px solid #f1f5f9', boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            display: 'grid', gridTemplateColumns: '1fr 200px 200px auto', gap: '1rem', alignItems: 'center'
          }}>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: '1rem', height: '1rem', color: '#94a3b8' }} />
              <input
                type="text" placeholder="Tìm tên, email hoặc username..."
                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                style={{ 
                  width: '100%', padding: '0.625rem 1rem 0.625rem 2.5rem', border: '1px solid #e2e8f0', 
                  borderRadius: '0.75rem', fontSize: '0.875rem', backgroundColor: '#f8fafc' 
                }}
              />
            </div>
            <select
              value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              style={{ width: '100%', padding: '0.625rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', fontSize: '0.875rem', backgroundColor: '#f8fafc' }}
            >
              <option value="">Mọi trạng thái</option>
              <option value="ACTIVE">Hoạt động</option>
              <option value="SUSPENDED">Tạm khóa</option>
              <option value="BANNED">Đã khóa</option>
            </select>
            <select
              value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
              style={{ width: '100%', padding: '0.625rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', fontSize: '0.875rem', backgroundColor: '#f8fafc' }}
            >
              <option value="">Mọi vai trò</option>
              <option value="ROLE_USER">Người dùng</option>
              <option value="ROLE_MANAGER">Quản lý</option>
              <option value="ROLE_ADMIN">Admin</option>
            </select>
            <button onClick={() => { setSearchTerm(''); setStatusFilter(''); setRoleFilter(''); }} style={{ color: '#64748b', fontWeight: '600', fontSize: '0.875rem', background: 'none', border: 'none', cursor: 'pointer' }}>
              Xóa lọc
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
            {users.map((u) => (
              <div key={u.id} style={{
                backgroundColor: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #f1f5f9',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)', position: 'relative'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{
                      width: '3.5rem', height: '3.5rem', borderRadius: '1.25rem', backgroundColor: '#e0f2fe',
                      color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.25rem', fontWeight: 'bold'
                    }}>
                      {u.fullName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }}>{u.fullName}</h3>
                      <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>@{u.username}</p>
                    </div>
                  </div>
                  <span style={{
                    padding: '0.25rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700',
                    backgroundColor: `${getStatusColor(u.status)}15`, color: getStatusColor(u.status)
                  }}>
                    {getStatusText(u.status)}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#475569' }}>
                    <Mail style={{ width: '1rem', height: '1rem', opacity: 0.6 }} /> {u.email}
                  </div>
                  {u.phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#475569' }}>
                      <Phone style={{ width: '1rem', height: '1rem', opacity: 0.6 }} /> {u.phone}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#94a3b8' }}>
                    <Calendar style={{ width: '1rem', height: '1rem', opacity: 0.6 }} /> Tham gia: {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                  <select 
                    value={u.status} 
                    onChange={(e) => handleStatusUpdate(u.id, e.target.value)}
                    disabled={updating === u.id || u.id === currentUser?.id}
                    style={{ 
                      flex: 1, padding: '0.5rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', 
                      fontSize: '0.8125rem', fontWeight: '600', backgroundColor: '#f8fafc',
                      cursor: (updating === u.id || u.id === currentUser?.id) ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <option value="ACTIVE">Kích hoạt</option>
                    <option value="SUSPENDED">Tạm khóa</option>
                    <option value="BANNED">Khóa vĩnh viễn</option>
                  </select>
                  <button 
                    onClick={() => router.push(`/admin/users/${u.id}`)}
                    style={{ 
                      padding: '0.5rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', 
                      backgroundColor: 'white', color: '#64748b', cursor: 'pointer' 
                    }}
                  >
                    <Eye style={{ width: '1rem', height: '1rem' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2.5rem' }}>
              <button 
                onClick={() => setCurrentPage(p => Math.max(0, p - 1))} 
                disabled={currentPage === 0}
                style={{ padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', background: 'white', cursor: 'pointer' }}
              >
                <ChevronLeft style={{ width: '1.25rem', height: '1.25rem' }} />
              </button>
              <span style={{ fontSize: '0.875rem', fontWeight: '700' }}>{currentPage + 1} / {totalPages}</span>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))} 
                disabled={currentPage >= totalPages - 1}
                style={{ padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', background: 'white', cursor: 'pointer' }}
              >
                <ChevronRight style={{ width: '1.25rem', height: '1.25rem' }} />
              </button>
            </div>
          )}
        </div>
      </AdminLayout>
    </>
  );
};

export default AdminUsersPage;