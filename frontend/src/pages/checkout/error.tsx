import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

const CheckoutErrorPage: React.FC = () => {
  const router = useRouter();
  const { message, orderId } = router.query;

  return (
    <>
      <Head>
        <title>Lỗi thanh toán | FEAP</title>
      </Head>

      <Header />

      <main style={{ minHeight: '60vh', padding: '4rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ maxWidth: '600px', width: '100%', textAlign: 'center', backgroundColor: 'white', padding: '3rem', borderRadius: '1rem', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', backgroundColor: '#fef2f2', borderRadius: '50%', marginBottom: '1.5rem' }}>
            <AlertCircle style={{ width: '40px', height: '40px', color: '#ef4444' }} />
          </div>
          
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem', color: '#111827' }}>Đã có lỗi xảy ra</h1>
          
          <p style={{ color: '#6b7280', fontSize: '1.125rem', marginBottom: '2rem' }}>
            {message || 'Rất tiếc, chúng tôi không thể xử lý thanh toán của bạn lúc này.'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {orderId && (
              <Link 
                href={`/profile?tab=orders&highlight=${orderId}`}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '0.5rem', 
                  padding: '0.75rem', 
                  backgroundColor: '#2563eb', 
                  color: 'white', 
                  borderRadius: '0.5rem', 
                  textDecoration: 'none', 
                  fontWeight: '500' 
                }}
              >
                Thử thanh toán lại đơn hàng
              </Link>
            )}
            
            <Link 
              href="/checkout"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '0.5rem', 
                padding: '0.75rem', 
                border: '1px solid #d1d5db',
                color: '#374151', 
                borderRadius: '0.5rem', 
                textDecoration: 'none', 
                fontWeight: '500' 
              }}
            >
              <ArrowLeft style={{ width: '1rem', height: '1rem' }} /> Quay lại trang thanh toán
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default CheckoutErrorPage;
