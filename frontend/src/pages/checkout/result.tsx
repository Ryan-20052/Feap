import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { CheckCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { formatPrice } from '@/utils/helpers';
import apiService from '@/services/api';
import { Order } from '@/types';

const OrderResultPage: React.FC = () => {
  const router = useRouter();
  const { status, orderId } = router.query;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.get(`/orders/${orderId}`);
      if (response.success) {
        setOrder(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch order details:', error);
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = status === 'success';

  return (
    <>
      <Head>
        <title>{isSuccess ? 'Thanh toán thành công' : 'Thanh toán thất bại'} | FEAP</title>
      </Head>

      <Header />

      <main style={{ minHeight: '60vh', padding: '4rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ maxWidth: '600px', width: '100%', textAlign: 'center', backgroundColor: 'white', padding: '3rem', borderRadius: '1rem', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}>
          {isSuccess ? (
            <>
              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', backgroundColor: '#ecfdf5', borderRadius: '50%', marginBottom: '1.5rem' }}>
                <CheckCircle style={{ width: '40px', height: '40px', color: '#10b981' }} />
              </div>
              <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem', color: '#111827' }}>Thanh toán thành công!</h1>
              <p style={{ color: '#6b7280', fontSize: '1.125rem', marginBottom: '2rem' }}>
                Cảm ơn bạn đã tin tưởng mua sắm tại FEAP. Đơn hàng của bạn đang được xử lý.
              </p>
            </>
          ) : (
            <>
              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', backgroundColor: '#fef2f2', borderRadius: '50%', marginBottom: '1.5rem' }}>
                <ShoppingBag style={{ width: '40px', height: '40px', color: '#ef4444' }} />
              </div>
              <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem', color: '#111827' }}>Thanh toán không thành công</h1>
              <p style={{ color: '#6b7280', fontSize: '1.125rem', marginBottom: '2rem' }}>
                Rất tiếc, đã có lỗi xảy ra trong quá trình thanh toán đơn hàng này.
              </p>
            </>
          )}

          {order && (
            <div style={{ textAlign: 'left', backgroundColor: '#f9fafb', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: '#6b7280' }}>Mã đơn hàng:</span>
                <span style={{ fontWeight: '600' }}>#{order.orderNumber}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: '#6b7280' }}>Tổng số tiền:</span>
                <span style={{ fontWeight: '600', color: '#2563eb' }}>{formatPrice(order.totalAmount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Trạng thái:</span>
                <span style={{ 
                  fontWeight: '600', 
                  color: order.paymentStatus === 'PAID' ? '#10b981' : '#f59e0b' 
                }}>
                  {order.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chờ thanh toán'}
                </span>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Link 
              href="/profile?tab=orders"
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
              Xem đơn hàng của tôi <ArrowRight style={{ width: '1rem', height: '1rem' }} />
            </Link>
            <Link 
              href="/"
              style={{ 
                padding: '0.75rem', 
                color: '#6b7280', 
                textDecoration: 'none', 
                fontWeight: '500' 
              }}
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default OrderResultPage;
