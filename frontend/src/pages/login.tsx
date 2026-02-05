import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import Loading from '@/components/common/Loading';
import { LoginRequest } from '@/types';

const LoginPage: React.FC = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<LoginRequest>({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, isLoading, isHydrated } = useAuthStore();
  const checkAuth = useAuthStore(state => state.checkAuth);

  useEffect(() => {
    console.log('Login page useEffect - isHydrated:', isHydrated, 'isAuthenticated:', isAuthenticated);
    if (!isHydrated) return;

    if (isAuthenticated) {
      const redirect = router.query.redirect as string;
      console.log('User is authenticated, redirecting to:', redirect || '/');
      router.push(redirect || '/');
    }
  }, [isAuthenticated, isHydrated, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.username.trim()) {
      toast.error('Vui lòng nhập tên đăng nhập hoặc email');
      return;
    }
    
    if (!formData.password.trim()) {
      toast.error('Vui lòng nhập mật khẩu');
      return;
    }

    setLoading(true);
    try {
      console.log('Attempting login with:', formData);
      await login(formData);
      console.log('Login successful, redirecting...');
      toast.success('Đăng nhập thành công!');
      
      // Get user info from auth store after successful login
      const { user } = useAuthStore.getState();
      console.log('User after login:', user);
      
      // Check if user has admin or manager role
      const hasAdminAccess = user?.roles?.some(role => 
        role.name === 'ROLE_ADMIN' || role.name === 'ROLE_MANAGER'
      );
      
      const redirect = router.query.redirect as string;
      
      if (hasAdminAccess && !redirect) {
        // If user has admin access and no specific redirect, go to admin dashboard
        console.log('User has admin access, redirecting to admin dashboard');
        router.push('/admin');
      } else {
        // Otherwise go to specified redirect or home page
        router.push(redirect || '/');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || error.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <>
      <Head>
        <title>Đăng nhập | FEAP - Fast and Cheap</title>
        <meta name="description" content="Đăng nhập vào tài khoản FEAP để mua sắm và quản lý đơn hàng" />
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div style={{
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem 1rem'
      }}>
        <div style={{
          margin: '0 auto',
          width: '100%',
          maxWidth: '28rem'
        }}>
          <Link href="/" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            textDecoration: 'none',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              width: '2.5rem',
              height: '2.5rem',
              backgroundColor: '#2563eb',
              borderRadius: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.25rem' }}>F</span>
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>FEAP</span>
          </Link>
          
          <h2 style={{
            marginTop: '1.5rem',
            textAlign: 'center',
            fontSize: '1.875rem',
            fontWeight: 'bold',
            color: '#111827'
          }}>
            Đăng nhập vào tài khoản
          </h2>
          
          <p style={{
            marginTop: '0.5rem',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: '#6b7280'
          }}>
            Hoặc{' '}
            <Link
              href="/register"
              style={{
                fontWeight: '500',
                color: '#2563eb',
                textDecoration: 'none'
              }}
            >
              tạo tài khoản mới
            </Link>
          </p>
        </div>

        <div style={{
          marginTop: '2rem',
          margin: '2rem auto 0',
          width: '100%',
          maxWidth: '28rem'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            borderRadius: '0.5rem'
          }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.25rem'
                }}>
                  Tên đăng nhập hoặc Email
                </label>
                <div style={{ marginTop: '0.25rem' }}>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    autoComplete="username"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '1rem',
                      outline: 'none'
                    }}
                    placeholder="Nhập tên đăng nhập hoặc email"
                  />
                </div>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.25rem'
                }}>
                  Mật khẩu
                </label>
                <div style={{ marginTop: '0.25rem', position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    autoComplete="current-password"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      paddingRight: '2.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '1rem',
                      outline: 'none'
                    }}
                    placeholder="Nhập mật khẩu"
                  />
                  <button
                    type="button"
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#9ca3af'
                    }}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff style={{ width: '1.25rem', height: '1.25rem' }} />
                    ) : (
                      <Eye style={{ width: '1.25rem', height: '1.25rem' }} />
                    )}
                  </button>
                </div>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    style={{
                      width: '1rem',
                      height: '1rem',
                      color: '#2563eb',
                      borderRadius: '0.25rem'
                    }}
                  />
                  <label htmlFor="remember-me" style={{
                    marginLeft: '0.5rem',
                    fontSize: '0.875rem',
                    color: '#111827'
                  }}>
                    Ghi nhớ đăng nhập
                  </label>
                </div>

                <div style={{ fontSize: '0.875rem' }}>
                  <Link
                    href="/forgot-password"
                    style={{
                      fontWeight: '500',
                      color: '#2563eb',
                      textDecoration: 'none'
                    }}
                  >
                    Quên mật khẩu?
                  </Link>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '0.75rem',
                    backgroundColor: loading ? '#9ca3af' : '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    fontWeight: '500',
                    cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loading ? (
                    <>
                      <div style={{
                        width: '1.25rem',
                        height: '1.25rem',
                        marginRight: '0.5rem',
                        border: '2px solid transparent',
                        borderTop: '2px solid white',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }}></div>
                      Đang đăng nhập...
                    </>
                  ) : (
                    <>
                      <LogIn style={{ width: '1.25rem', height: '1.25rem', marginRight: '0.5rem' }} />
                      Đăng nhập
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Demo Accounts */}
            <div style={{
              marginTop: '1.5rem',
              padding: '1rem',
              backgroundColor: '#f9fafb',
              borderRadius: '0.5rem'
            }}>
              <h4 style={{
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#111827',
                marginBottom: '0.5rem'
              }}>
                Tài khoản demo:
              </h4>
              <div style={{
                fontSize: '0.75rem',
                color: '#6b7280',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem'
              }}>
                <div>Admin: admin / admin123</div>
                <div>Manager: manager / manager123</div>
                <div>User: testuser / user123</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default LoginPage;