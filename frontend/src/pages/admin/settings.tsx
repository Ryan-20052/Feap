import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  ChevronLeft, Save, Settings, Globe, Mail, 
  Shield, Database, Palette, Bell
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { adminService } from '@/services/admin';

interface SystemSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  timezone: string;
  language: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
  orderNotifications: boolean;
  lowStockThreshold: number;
  maintenanceMode: boolean;
  allowRegistration: boolean;
}

const AdminSettingsPage: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [settings, setSettings] = useState<SystemSettings>({
    siteName: 'FEAP - Fast and Cheap',
    siteDescription: 'Nền tảng thương mại điện tử hàng đầu Việt Nam',
    contactEmail: 'contact@feap.vn',
    contactPhone: '1900-1234',
    address: '123 Đường ABC, Quận 1, TP.HCM',
    currency: 'VND',
    timezone: 'Asia/Ho_Chi_Minh',
    language: 'vi',
    emailNotifications: true,
    smsNotifications: false,
    orderNotifications: true,
    lowStockThreshold: 10,
    maintenanceMode: false,
    allowRegistration: true
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    const hasAdminAccess = user?.roles?.some(role => role.name === 'ROLE_ADMIN');

    if (!hasAdminAccess) {
      toast.error('Chỉ Admin mới có quyền truy cập trang này');
      router.push('/admin');
      return;
    }

    fetchSettings();
  }, [isAuthenticated, user, router]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await adminService.getSystemSettings();
      if (response.success) {
        setSettings(response.data);
      } else {
        toast.error('Không thể tải cài đặt hệ thống');
      }
    } catch (error: any) {
      console.error('Settings error:', error);
      toast.error('Có lỗi xảy ra khi tải cài đặt hệ thống');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof SystemSettings, value: string | boolean | number) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await adminService.updateSystemSettings(settings);
      
      if (response.success) {
        toast.success('Cài đặt hệ thống đã được lưu thành công');
        setSettings(response.data);
      } else {
        toast.error('Không thể lưu cài đặt');
      }
    } catch (error: any) {
      console.error('Save settings error:', error);
      toast.error('Có lỗi xảy ra khi lưu cài đặt');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <>
      <Head>
        <title>Cài đặt hệ thống | Admin - FEAP</title>
        <meta name="description" content="Cài đặt hệ thống FEAP" />
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Header */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem 1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <Link
                  href="/admin"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#6b7280',
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    marginBottom: '0.5rem'
                  }}
                >
                  <ChevronLeft style={{ width: '1rem', height: '1rem' }} />
                  Quay lại Dashboard
                </Link>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827' }}>
                  Cài đặt hệ thống
                </h1>
                <p style={{ color: '#6b7280', marginTop: '0.25rem' }}>
                  Quản lý cấu hình và thiết lập hệ thống
                </p>
              </div>
              
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  backgroundColor: saving ? '#9ca3af' : '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: saving ? 'not-allowed' : 'pointer'
                }}
              >
                <Save style={{ width: '1rem', height: '1rem' }} />
                {saving ? 'Đang lưu...' : 'Lưu cài đặt'}
              </button>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
            
            {/* General Settings */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <Globe style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Thông tin chung</h2>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Tên website
                  </label>
                  <input
                    type="text"
                    value={settings.siteName}
                    onChange={(e) => handleInputChange('siteName', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Mô tả website
                  </label>
                  <input
                    type="text"
                    value={settings.siteDescription}
                    onChange={(e) => handleInputChange('siteDescription', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Email liên hệ
                  </label>
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    value={settings.contactPhone}
                    onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
              </div>
              
              <div style={{ marginTop: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                  Địa chỉ
                </label>
                <textarea
                  value={settings.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>

            {/* Localization Settings */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <Palette style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Địa phương hóa</h2>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Đơn vị tiền tệ
                  </label>
                  <select
                    value={settings.currency}
                    onChange={(e) => handleInputChange('currency', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="VND">VND - Việt Nam Đồng</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Múi giờ
                  </label>
                  <select
                    value={settings.timezone}
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="Asia/Ho_Chi_Minh">GMT+7 - Việt Nam</option>
                    <option value="Asia/Bangkok">GMT+7 - Bangkok</option>
                    <option value="Asia/Singapore">GMT+8 - Singapore</option>
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Ngôn ngữ
                  </label>
                  <select
                    value={settings.language}
                    onChange={(e) => handleInputChange('language', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="vi">Tiếng Việt</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <Bell style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Thông báo</h2>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                      Thông báo qua Email
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      Gửi thông báo đơn hàng và cập nhật qua email
                    </p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '3rem', height: '1.5rem' }}>
                    <input
                      type="checkbox"
                      checked={settings.emailNotifications}
                      onChange={(e) => handleInputChange('emailNotifications', e.target.checked)}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: settings.emailNotifications ? '#2563eb' : '#ccc',
                      transition: '0.4s',
                      borderRadius: '1.5rem'
                    }}>
                      <span style={{
                        position: 'absolute',
                        content: '""',
                        height: '1.125rem',
                        width: '1.125rem',
                        left: settings.emailNotifications ? '1.625rem' : '0.1875rem',
                        bottom: '0.1875rem',
                        backgroundColor: 'white',
                        transition: '0.4s',
                        borderRadius: '50%'
                      }}></span>
                    </span>
                  </label>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                      Thông báo SMS
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      Gửi thông báo quan trọng qua SMS
                    </p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '3rem', height: '1.5rem' }}>
                    <input
                      type="checkbox"
                      checked={settings.smsNotifications}
                      onChange={(e) => handleInputChange('smsNotifications', e.target.checked)}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: settings.smsNotifications ? '#2563eb' : '#ccc',
                      transition: '0.4s',
                      borderRadius: '1.5rem'
                    }}>
                      <span style={{
                        position: 'absolute',
                        content: '""',
                        height: '1.125rem',
                        width: '1.125rem',
                        left: settings.smsNotifications ? '1.625rem' : '0.1875rem',
                        bottom: '0.1875rem',
                        backgroundColor: 'white',
                        transition: '0.4s',
                        borderRadius: '50%'
                      }}></span>
                    </span>
                  </label>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                      Thông báo đơn hàng
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      Thông báo khi có đơn hàng mới
                    </p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '3rem', height: '1.5rem' }}>
                    <input
                      type="checkbox"
                      checked={settings.orderNotifications}
                      onChange={(e) => handleInputChange('orderNotifications', e.target.checked)}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: settings.orderNotifications ? '#2563eb' : '#ccc',
                      transition: '0.4s',
                      borderRadius: '1.5rem'
                    }}>
                      <span style={{
                        position: 'absolute',
                        content: '""',
                        height: '1.125rem',
                        width: '1.125rem',
                        left: settings.orderNotifications ? '1.625rem' : '0.1875rem',
                        bottom: '0.1875rem',
                        backgroundColor: 'white',
                        transition: '0.4s',
                        borderRadius: '50%'
                      }}></span>
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* System Settings */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <Settings style={{ width: '1.25rem', height: '1.25rem', color: '#2563eb' }} />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Cài đặt hệ thống</h2>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Ngưỡng cảnh báo tồn kho
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={settings.lowStockThreshold}
                    onChange={(e) => handleInputChange('lowStockThreshold', parseInt(e.target.value) || 10)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem'
                    }}
                  />
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                    Cảnh báo khi sản phẩm còn ít hơn số lượng này
                  </p>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                      Chế độ bảo trì
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      Tạm thời đóng website để bảo trì
                    </p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '3rem', height: '1.5rem' }}>
                    <input
                      type="checkbox"
                      checked={settings.maintenanceMode}
                      onChange={(e) => handleInputChange('maintenanceMode', e.target.checked)}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: settings.maintenanceMode ? '#ef4444' : '#ccc',
                      transition: '0.4s',
                      borderRadius: '1.5rem'
                    }}>
                      <span style={{
                        position: 'absolute',
                        content: '""',
                        height: '1.125rem',
                        width: '1.125rem',
                        left: settings.maintenanceMode ? '1.625rem' : '0.1875rem',
                        bottom: '0.1875rem',
                        backgroundColor: 'white',
                        transition: '0.4s',
                        borderRadius: '50%'
                      }}></span>
                    </span>
                  </label>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                      Cho phép đăng ký
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      Người dùng có thể tạo tài khoản mới
                    </p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '3rem', height: '1.5rem' }}>
                    <input
                      type="checkbox"
                      checked={settings.allowRegistration}
                      onChange={(e) => handleInputChange('allowRegistration', e.target.checked)}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: settings.allowRegistration ? '#2563eb' : '#ccc',
                      transition: '0.4s',
                      borderRadius: '1.5rem'
                    }}>
                      <span style={{
                        position: 'absolute',
                        content: '""',
                        height: '1.125rem',
                        width: '1.125rem',
                        left: settings.allowRegistration ? '1.625rem' : '0.1875rem',
                        bottom: '0.1875rem',
                        backgroundColor: 'white',
                        transition: '0.4s',
                        borderRadius: '50%'
                      }}></span>
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default AdminSettingsPage;