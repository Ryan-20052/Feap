import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ManagerLayout from '@/components/manager/ManagerLayout';
import ProfileForm from '@/components/common/ProfileForm';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { profileService } from '@/services/profile';
import { User } from '@/types';

const ManagerProfilePage: React.FC = () => {
  const router = useRouter();
  const { user: authUser, isAuthenticated } = useAuthStore();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    const hasAccess = authUser?.roles?.some(role => 
      role.name === 'ROLE_MANAGER' || role.name === 'ROLE_ADMIN'
    );

    if (!hasAccess) {
      toast.error('Bạn không có quyền truy cập trang này');
      router.push('/');
      return;
    }

    fetchProfile();
  }, [isAuthenticated, authUser, router]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await profileService.getProfile();
      
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        toast.error('Không thể tải thông tin cá nhân');
      }
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      toast.error('Có lỗi xảy ra khi tải thông tin');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ManagerLayout>
        <Loading />
      </ManagerLayout>
    );
  }

  if (!user) {
    return (
      <ManagerLayout>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p>Không thể tải thông tin cá nhân</p>
        </div>
      </ManagerLayout>
    );
  }

  return (
    <>
      <Head>
        <title>Thông tin cá nhân | Manager - FEAP</title>
        <meta name="description" content="Quản lý thông tin cá nhân" />
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <ManagerLayout>
        <div style={{ padding: '2rem 0' }}>
          {/* Breadcrumb */}
          <div style={{ marginBottom: '2rem' }}>
            <Link
              href="/manager/dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#6b7280',
                textDecoration: 'none',
                fontSize: '0.875rem',
                marginBottom: '1rem'
              }}
            >
              <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
              Quay lại
            </Link>
          </div>

          {/* Content */}
          <ProfileForm user={user} onUpdate={fetchProfile} />
        </div>
      </ManagerLayout>
    </>
  );
};

export default ManagerProfilePage;
