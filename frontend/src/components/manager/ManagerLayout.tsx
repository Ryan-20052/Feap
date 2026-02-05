import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { LayoutDashboard, Package, ShoppingCart, LogOut, User, Tag } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

interface ManagerLayoutProps {
  children: React.ReactNode;
}

const ManagerLayout: React.FC<ManagerLayoutProps> = ({ children }) => {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    { href: '/manager/dashboard', icon: LayoutDashboard, label: 'Bảng điều khiển' },
    { href: '/manager/products', icon: Package, label: 'Sản phẩm' },
    { href: '/manager/orders', icon: ShoppingCart, label: 'Đơn hàng' },
    { href: '/manager/vouchers', icon: Tag, label: 'Vouchers' },
    { href: '/manager/profile', icon: User, label: 'Cài đặt tài khoản' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Sidebar */}
      <aside style={{
        width: '280px',
        backgroundColor: '#111827',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        height: '100vh',
        boxShadow: '4px 0 10px rgba(0, 0, 0, 0.05)',
        zIndex: 100
      }}>
        {/* Logo Section */}
        <div style={{ padding: '2rem', borderBottom: '1px solid #1f2937' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '2.5rem',
              height: '2.5rem',
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              borderRadius: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.4)'
            }}>
              <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.25rem' }}>F</span>
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', letterSpacing: '0.025em' }}>
                FEAP <span style={{ color: '#6366f1' }}>Manager</span>
              </h1>
              <p style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2px' }}>
                Store Management
              </p>
            </div>
          </div>
        </div>

        {/* User Quick Info */}
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #1f2937', backgroundColor: 'rgba(31, 41, 55, 0.5)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: '3rem',
              height: '3rem',
              borderRadius: '50%',
              backgroundColor: '#374151',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              fontWeight: '600',
              color: '#d1d5db',
              border: '2px solid #4b5563'
            }}>
              {user?.fullName?.charAt(0) || 'M'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.fullName}
              </p>
              <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Cửa hàng trưởng</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '1.5rem 1rem' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = router.pathname.startsWith(item.href);
            
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem 1.25rem',
                  marginBottom: '0.5rem',
                  borderRadius: '0.75rem',
                  backgroundColor: isActive ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                  color: isActive ? '#818cf8' : '#9ca3af',
                  textDecoration: 'none',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer',
                  border: isActive ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent'
                }}
              >
                <Icon style={{ width: '1.25rem', height: '1.25rem', color: isActive ? '#818cf8' : '#6b7280' }} />
                <span style={{ fontWeight: isActive ? '600' : '500', fontSize: '0.9375rem' }}>{item.label}</span>
                {isActive && (
                  <div style={{
                    marginLeft: 'auto',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: '#818cf8',
                    boxShadow: '0 0 10px #6366f1'
                  }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div style={{ padding: '1.5rem 1rem' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '1rem 1.25rem',
              borderRadius: '0.75rem',
              backgroundColor: 'transparent',
              color: '#9ca3af',
              border: 'none',
              cursor: 'pointer',
              width: '100%',
              transition: 'all 0.2s',
              fontSize: '0.9375rem',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
              e.currentTarget.style.color = '#f87171';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#9ca3af';
            }}
          >
            <LogOut style={{ width: '1.25rem', height: '1.25rem' }} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ 
        flex: 1, 
        marginLeft: '280px',
        padding: '2.5rem',
        minHeight: '100vh',
        backgroundColor: '#f8fafc'
      }}>
        {children}
      </main>
    </div>
  );
};

export default ManagerLayout;
