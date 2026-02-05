import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import ProfileForm from '@/components/common/ProfileForm';
import Loading from '@/components/common/Loading';
import { profileService } from '@/services/profile';
import { User } from '@/types';

const ProfilePage: React.FC = () => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await profileService.getProfile();
      
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        toast.error('Kh�ng th? t?i th�ng tin ngu?i d�ng');
        router.push('/login');
      }
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      if (error.response?.status === 401) {
        toast.error('Vui l�ng dang nh?p d? xem th�ng tin c� nh�n');
        router.push('/login');
      } else {
        toast.error('C� l?i x?y ra khi t?i th�ng tin ngu?i d�ng');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Th�ng tin c� nh�n | FEAP - Fast and Cheap</title>
        <meta name="description" content="Qu?n l� th�ng tin c� nh�n c?a b?n t?i FEAP" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Breadcrumb */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Trang ch?</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <span style={{ color: '#111827', fontWeight: '500' }}>Th�ng tin c� nh�n</span>
            </nav>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <ProfileForm user={user} onUpdate={fetchProfile} />
        </div>
      </main>

      <Footer />
    </>
  );
};

export default ProfilePage;
