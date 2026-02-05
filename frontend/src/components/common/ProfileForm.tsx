import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Edit, Save, X, Upload, Camera } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { User as UserType } from '@/types';
import { profileService, UpdateProfileRequest } from '@/services/profile';

interface ProfileFormProps {
  user: UserType;
  onUpdate: () => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ user, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(user.avatar || null);
  const [formData, setFormData] = useState({
    fullName: user.fullName || '',
    phone: user.phone || '',
    address: user.address || ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn tệp hình ảnh');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Kích thước tệp không được vượt quá 5MB');
      return;
    }

    try {
      setUploading(true);
      const response = await profileService.uploadAvatar(file);
      
      if (response.success) {
        setAvatar(response.data?.avatar || null);
        toast.success('Cập nhật avatar thành công');
        onUpdate();
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi tải avatar');
      }
    } catch (error: any) {
      console.error('Avatar upload error:', error);
      toast.error('Có lỗi xảy ra khi tải avatar');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await profileService.updateProfile(formData);
      
      if (response.success) {
        toast.success('Cập nhật thông tin thành công!');
        setEditing(false);
        onUpdate();
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi cập nhật thông tin');
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật thông tin');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      fullName: user.fullName || '',
      phone: user.phone || '',
      address: user.address || ''
    });
    setEditing(false);
  };

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '0.5rem',
      padding: '2rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>
          Thông tin cá nhân
        </h1>
        
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#1d4ed8')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#2563eb')}
          >
            <Edit style={{ width: '1rem', height: '1rem' }} />
            Chỉnh sửa
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: saving ? '#9ca3af' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.6 : 1
              }}
            >
              <Save style={{ width: '1rem', height: '1rem' }} />
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
            <button
              onClick={handleCancel}
              disabled={saving}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.6 : 1
              }}
            >
              <X style={{ width: '1rem', height: '1rem' }} />
              Hủy
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Avatar Section */}
        <div>
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '1rem'
          }}>
            Avatar
          </h3>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
            padding: '1.5rem',
            backgroundColor: '#f9fafb',
            borderRadius: '0.5rem',
            border: '2px dashed #e5e7eb'
          }}>
            <div style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              backgroundColor: '#e5e7eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden'
            }}>
              {avatar ? (
                <img
                  src={avatar}
                  alt="Avatar"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              ) : (
                <User style={{ width: '60px', height: '60px', color: '#9ca3af' }} />
              )}
            </div>

            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#2563eb',
              color: 'white',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: uploading ? 'not-allowed' : 'pointer',
              opacity: uploading ? 0.6 : 1,
              transition: 'background-color 0.2s'
            }}
              onMouseOver={(e) => !uploading && (e.currentTarget.style.backgroundColor = '#1d4ed8')}
              onMouseOut={(e) => !uploading && (e.currentTarget.style.backgroundColor = '#2563eb')}
            >
              <Camera style={{ width: '1rem', height: '1rem' }} />
              {uploading ? 'Đang tải...' : 'Thay đổi'}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                disabled={uploading}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        {/* Basic Information */}
        <div>
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '1rem'
          }}>
            Thông tin cơ bản
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Username */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Tên đăng nhập
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem',
                backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '0.375rem'
              }}>
                <User style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
                <span>{user.username}</span>
              </div>
            </div>

            {/* Email */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Email
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem',
                backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '0.375rem'
              }}>
                <Mail style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
                <span>{user.email}</span>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Họ và tên
              </label>
              {editing ? (
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    boxSizing: 'border-box'
                  }}
                />
              ) : (
                <div style={{
                  padding: '0.75rem',
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem'
                }}>
                  {user.fullName || 'Chưa cập nhật'}
                </div>
              )}
            </div>

            {/* Phone */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Số điện thoại
              </label>
              {editing ? (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Phone style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '1rem',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem',
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem'
                }}>
                  <Phone style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280' }} />
                  <span>{user.phone || 'Chưa cập nhật'}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Address */}
      <div style={{ marginTop: '2rem' }}>
        <label style={{
          display: 'block',
          fontSize: '0.875rem',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '0.5rem'
        }}>
          Địa chỉ
        </label>
        {editing ? (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.5rem'
          }}>
            <MapPin style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', marginTop: '0.75rem' }} />
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
              style={{
                flex: 1,
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                boxSizing: 'border-box',
                fontFamily: 'inherit'
              }}
            />
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.5rem',
            padding: '0.75rem',
            backgroundColor: '#f9fafb',
            border: '1px solid #e5e7eb',
            borderRadius: '0.375rem'
          }}>
            <MapPin style={{ width: '1.25rem', height: '1.25rem', color: '#6b7280', marginTop: '0.25rem', flexShrink: 0 }} />
            <span>{user.address || 'Chưa cập nhật'}</span>
          </div>
        )}
      </div>

      {/* Account Info */}
      <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #e5e7eb' }}>
        <h3 style={{
          fontSize: '1rem',
          fontWeight: '600',
          color: '#111827',
          marginBottom: '1rem'
        }}>
          Thông tin tài khoản
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1rem'
        }}>
          <div>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Trạng thái</p>
            <p style={{ fontSize: '1rem', fontWeight: '500' }}>
              {user.status === 'ACTIVE' ? (
                <span style={{ color: '#10b981' }}>✓ Hoạt động</span>
              ) : (
                <span style={{ color: '#ef4444' }}>✗ Không hoạt động</span>
              )}
            </p>
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Vai trò</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {user.roles && user.roles.length > 0 ? (
                user.roles.map((role, index) => {
                  const roleText = role.name.replace('ROLE_', '');
                  const roleColors: { [key: string]: { bg: string; text: string } } = {
                    'ADMIN': { bg: '#fee2e2', text: '#991b1b' },
                    'MANAGER': { bg: '#dbeafe', text: '#1e40af' },
                    'USER': { bg: '#dcfce7', text: '#166534' }
                  };
                  const colors = roleColors[roleText] || { bg: '#f3f4f6', text: '#374151' };
                  
                  return (
                    <span
                      key={index}
                      style={{
                        display: 'inline-block',
                        padding: '0.375rem 0.75rem',
                        backgroundColor: colors.bg,
                        color: colors.text,
                        borderRadius: '0.25rem',
                        fontSize: '0.875rem',
                        fontWeight: '500'
                      }}
                    >
                      {roleText === 'ADMIN' ? '👤 Quản trị viên' : roleText === 'MANAGER' ? '💼 Quản lý' : '👥 Người dùng'}
                    </span>
                  );
                })
              ) : (
                <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Chưa có vai trò</span>
              )}
            </div>
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Ngày tạo tài khoản</p>
            <p style={{ fontSize: '1rem', fontWeight: '500' }}>
              {new Date(user.createdAt).toLocaleDateString('vi-VN')}
            </p>
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Cập nhật lần cuối</p>
            <p style={{ fontSize: '1rem', fontWeight: '500' }}>
              {new Date(user.updatedAt).toLocaleDateString('vi-VN')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileForm;
