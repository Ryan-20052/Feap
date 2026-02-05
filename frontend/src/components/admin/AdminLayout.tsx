import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  LayoutDashboard, Users, Package, ShoppingCart, 
  Tag, Settings, LogOut, Menu, X 
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Bảng điều khiển', href: '/admin' },
    { icon: Users, label: 'Người dùng', href: '/admin/users' },
    { icon: Package, label: 'Sản phẩm', href: '/admin/products' },
    { icon: ShoppingCart, label: 'Đơn hàng', href: '/admin/orders' },
    { icon: Tag, label: 'Voucher', href: '/admin/vouchers' },
    { icon: Settings, label: 'Cài đặt', href: '/admin/settings' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '280px' : '80px',
        backgroundColor: '#1e293b',
        color: 'white',
        transition: 'width 0.3s',
        position: 'fixed',
        height: '100vh',
        overflowY: 'auto',
        zIndex: 100
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          {sidebarOpen && (
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#6366f1' }}>
                FEAP <span style={{ color: 'white' }}>Admin</span>
              </h2>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                SYSTEM ADMINISTRATOR
              </p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              padding: '0.5rem',
              backgroundColor: 'transparent',
              border: 'none',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* User Info */}
        {sidebarOpen && (
          <div style={{
            padding: '1.5rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: '#6366f1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              fontWeight: 'bold',
              marginBottom: '0.75rem'
            }}>
              {user?.fullName?.charAt(0) || 'A'}
            </div>
            <p style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{user?.fullName}</p>
            <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Quản trị viên</p>
          </div>
        )}

        {/* Menu */}
        <nav style={{ padding: '1rem' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = router.pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.875rem',
                  marginBottom: '0.5rem',
                  borderRadius: '0.75rem',
                  textDecoration: 'none',
                  color: isActive ? 'white' : '#94a3b8',
                  backgroundColor: isActive ? '#6366f1' : 'transparent',
                  transition: 'all 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.1)';
                    e.currentTarget.style.color = 'white';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#94a3b8';
                  }
                }}
              >
                <Icon size={20} />
                {sidebarOpen && <span style={{ fontWeight: '500' }}>{item.label}</span>}
              </Link>
            );
          })}

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.875rem',
              marginTop: '1rem',
              borderRadius: '0.75rem',
              border: 'none',
              width: '100%',
              textAlign: 'left',
              color: '#f87171',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <LogOut size={20} />
            {sidebarOpen && <span style={{ fontWeight: '500' }}>Đăng xuất</span>}
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{
        flex: 1,
        marginLeft: sidebarOpen ? '280px' : '80px',
        transition: 'margin-left 0.3s',
        padding: '2rem',
        minHeight: '100vh'
      }}>
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;
