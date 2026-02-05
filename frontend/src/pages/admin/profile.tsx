import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import ProfileForm from '@/components/common/ProfileForm';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { profileService } from '@/services/profile';
import { User } from '@/types';

const AdminProfilePage: React.FC = () => {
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
      role.name === 'ROLE_ADMIN'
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
    return <Loading />;
  }

  if (!user) {
    return (
      <>
        <Header />
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p>Không thể tải thông tin cá nhân</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Thông tin cá nhân | Admin - FEAP</title>
        <meta name="description" content="Quản lý thông tin cá nhân" />
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Header */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem 1rem' }}>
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
              <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
              Quay lại Dashboard
            </Link>
          </div>
        </div>

        {/* Content */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <ProfileForm user={user} onUpdate={fetchProfile} />
        </div>
      </main>

      <Footer />
    </>
  );
};

export default AdminProfilePage;
