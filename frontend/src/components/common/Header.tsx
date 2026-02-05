import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ShoppingCart, User, Menu, X, Search, LogOut, Package } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import ClientOnly from './ClientOnly';

const Header: React.FC = () => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { user, isAuthenticated, logout } = useAuthStore();
  const { items, getTotalItems, getTotalPrice, toggleCart } = useCartStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  const navigation = [
    { name: 'Trang chủ', href: '/' },
    { name: 'Sản phẩm', href: '/products' },
  ].filter(item => {
    // Hide storefront links for ADMIN and MANAGER
    if (user?.roles?.some(role => role.name === 'ROLE_ADMIN' || role.name === 'ROLE_MANAGER')) {
      return false;
    }
    return true;
  });

  return (
    <header style={{
      backgroundColor: 'white',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '4rem'
        }}>
          {/* Logo */}
          <Link href={
            user?.roles?.some(role => role.name === 'ROLE_ADMIN') ? "/admin" :
            user?.roles?.some(role => role.name === 'ROLE_MANAGER') ? "/manager/dashboard" : "/"
          } style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            textDecoration: 'none'
          }}>
            <div style={{
              width: '2rem',
              height: '2rem',
              backgroundColor: '#2563eb',
              borderRadius: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.125rem' }}>F</span>
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#111827' }}>FEAP</span>
            <span style={{
              fontSize: '0.875rem',
              color: '#6b7280'
            }}>
              {user?.roles?.some(role => role.name === 'ROLE_ADMIN') ? 'Dashboard' : 'Fast & Cheap'}
            </span>
          </Link>

          {/* Search Bar - Desktop - Hide for Admin only */}
          {!user?.roles?.some(role => role.name === 'ROLE_ADMIN') && (
            <div style={{
              display: 'flex',
              flex: 1,
              maxWidth: '32rem',
              margin: '0 2rem'
            }}>
              <form onSubmit={handleSearch} style={{ width: '100%' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Tìm kiếm sản phẩm..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: '100%',
                      paddingLeft: '2.5rem',
                      paddingRight: '1rem',
                      paddingTop: '0.5rem',
                      paddingBottom: '0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      outline: 'none'
                    }}
                  />
                  <Search style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '1.25rem',
                    height: '1.25rem',
                    color: '#9ca3af'
                  }} />
                </div>
              </form>
            </div>
          )}

          {/* Desktop Navigation */}
          <nav style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2rem'
          }}>
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                style={{
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  textDecoration: 'none',
                  color: router.pathname === item.href ? '#2563eb' : '#374151',
                  transition: 'color 0.2s'
                }}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Cart - Hide for Admin only */}
            {!user?.roles?.some(role => role.name === 'ROLE_ADMIN') && (
              <Link
                href="/cart"
                style={{
                  position: 'relative',
                  padding: '0.5rem',
                  color: '#374151',
                  textDecoration: 'none',
                  transition: 'color 0.2s'
                }}
              >
                <ShoppingCart style={{ width: '1.5rem', height: '1.5rem' }} />
                <ClientOnly>
                  {getTotalItems() > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-0.25rem',
                      right: '-0.25rem',
                      backgroundColor: '#2563eb',
                      color: 'white',
                      fontSize: '0.75rem',
                      borderRadius: '9999px',
                      width: '1.25rem',
                      height: '1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {getTotalItems()}
                    </span>
                  )}
                </ClientOnly>
              </Link>
            )}

            {/* User Menu */}
            <ClientOnly>
              {isAuthenticated ? (
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem',
                      color: '#374151',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'color 0.2s'
                    }}
                  >
                    <User style={{ width: '1.5rem', height: '1.5rem' }} />
                    <span style={{
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}>
                      {user?.fullName || 'User'}
                    </span>
                  </button>
                  
                  {/* Dropdown Menu */}
                  {showUserMenu && (
                    <div style={{
                      position: 'absolute',
                      right: 0,
                      top: '100%',
                      marginTop: '0.5rem',
                      width: '12rem',
                      backgroundColor: 'white',
                      borderRadius: '0.375rem',
                      boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)',
                      padding: '0.25rem',
                      zIndex: 50
                    }}>
                      {/* Personal Info Link - Dynamic based on role */}
                      {user?.roles?.some(role => role.name === 'ROLE_ADMIN') ? (
                        <Link
                          href="/admin/profile"
                          style={{
                            display: 'block',
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem',
                            color: '#374151',
                            textDecoration: 'none',
                            borderRadius: '0.25rem'
                          }}
                          onClick={() => setShowUserMenu(false)}
                        >
                          Thông tin cá nhân
                        </Link>
                      ) : user?.roles?.some(role => role.name === 'ROLE_MANAGER') ? (
                        <Link
                          href="/manager/profile"
                          style={{
                            display: 'block',
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem',
                            color: '#374151',
                            textDecoration: 'none',
                            borderRadius: '0.25rem'
                          }}
                          onClick={() => setShowUserMenu(false)}
                        >
                          Thông tin cá nhân
                        </Link>
                      ) : (
                        <Link
                          href="/profile"
                          style={{
                            display: 'block',
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem',
                            color: '#374151',
                            textDecoration: 'none',
                            borderRadius: '0.25rem'
                          }}
                          onClick={() => setShowUserMenu(false)}
                        >
                          Thông tin cá nhân
                        </Link>
                      )}
                      
                      {!user?.roles?.some(role => role.name === 'ROLE_ADMIN') && (
                        <Link
                          href="/orders"
                          style={{
                            display: 'block',
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem',
                            color: '#374151',
                            textDecoration: 'none',
                            borderRadius: '0.25rem'
                          }}
                          onClick={() => setShowUserMenu(false)}
                        >
                          <Package style={{ display: 'inline', width: '1rem', height: '1rem', marginRight: '0.5rem' }} />
                          Đơn hàng của tôi
                        </Link>
                      )}
                      
                      {/* Admin/Manager Link */}
                      {user?.roles?.some(role => role.name === 'ROLE_ADMIN') && (
                        <Link
                          href="/admin"
                          style={{
                            display: 'block',
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem',
                            color: '#dc2626',
                            textDecoration: 'none',
                            borderRadius: '0.25rem',
                            fontWeight: '500'
                          }}
                          onClick={() => setShowUserMenu(false)}
                        >
                          🛡️ Quản trị hệ thống
                        </Link>
                      )}

                      {user?.roles?.some(role => role.name === 'ROLE_MANAGER') && (
                        <Link
                          href="/manager/dashboard"
                          style={{
                            display: 'block',
                            padding: '0.5rem 1rem',
                            fontSize: '0.875rem',
                            color: '#2563eb',
                            textDecoration: 'none',
                            borderRadius: '0.25rem',
                            fontWeight: '500'
                          }}
                          onClick={() => setShowUserMenu(false)}
                        >
                          💼 Quản lý cửa hàng
                        </Link>
                      )}
                      
                      <hr style={{ margin: '0.25rem 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />
                      <button
                        onClick={() => {
                          handleLogout();
                          setShowUserMenu(false);
                        }}
                        style={{
                          display: 'block',
                          width: '100%',
                          textAlign: 'left',
                          padding: '0.5rem 1rem',
                          fontSize: '0.875rem',
                          color: '#374151',
                          background: 'none',
                          border: 'none',
                          borderRadius: '0.25rem',
                          cursor: 'pointer'
                        }}
                      >
                        <LogOut style={{ display: 'inline', width: '1rem', height: '1rem', marginRight: '0.5rem' }} />
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Link
                    href="/login"
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: '#374151',
                      textDecoration: 'none',
                      transition: 'color 0.2s'
                    }}
                  >
                    Đăng nhập
                  </Link>
                  <span style={{ color: '#d1d5db' }}>|</span>
                  <Link
                    href="/register"
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: '#2563eb',
                      textDecoration: 'none',
                      transition: 'color 0.2s'
                    }}
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </ClientOnly>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              style={{
                padding: '0.5rem',
                color: '#374151',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'color 0.2s'
              }}
            >
              {isMenuOpen ? <X style={{ width: '1.5rem', height: '1.5rem' }} /> : <Menu style={{ width: '1.5rem', height: '1.5rem' }} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div style={{
            borderTop: '1px solid #e5e7eb',
            paddingTop: '1rem',
            paddingBottom: '1rem'
          }}>
            {/* Mobile Search - Hide for Admin only */}
            {!user?.roles?.some(role => role.name === 'ROLE_ADMIN') && (
              <form onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Tìm kiếm sản phẩm..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: '100%',
                      paddingLeft: '2.5rem',
                      paddingRight: '1rem',
                      paddingTop: '0.5rem',
                      paddingBottom: '0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '1rem'
                    }}
                  />
                  <Search style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '1.25rem',
                    height: '1.25rem',
                    color: '#9ca3af'
                  }} />
                </div>
              </form>
            )}

            {/* Mobile Navigation */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  style={{
                    display: 'block',
                    padding: '0.75rem',
                    fontSize: '1rem',
                    fontWeight: '500',
                    borderRadius: '0.375rem',
                    textDecoration: 'none',
                    color: router.pathname === item.href ? '#2563eb' : '#374151',
                    backgroundColor: router.pathname === item.href ? '#eff6ff' : 'transparent',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Click outside to close user menu */}
      {showUserMenu && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 40
          }}
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </header>
  );
};

export default Header;