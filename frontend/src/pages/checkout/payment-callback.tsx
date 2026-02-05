import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Loading from '@/components/common/Loading';
import apiService from '@/services/api';

const PaymentCallbackPage: React.FC = () => {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'failed' | 'pending'>('loading');
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState<string>('');

  useEffect(() => {
    const handleVNPayCallback = async () => {
      try {
        // Get all query parameters from VNPay callback
        const { orderId: id } = router.query;

        if (!id) {
          setStatus('failed');
          setMessage('Không tìm thấy mã đơn hàng');
          return;
        }

        setOrderId(id as string);

        // Collect all VNPay parameters from query string
        const allParams: { [key: string]: string } = {};
        Object.keys(router.query).forEach(key => {
          if (router.query[key]) {
            allParams[key] = router.query[key] as string;
          }
        });

        const vnp_ResponseCode = allParams['vnp_ResponseCode'];

        // Early check for response code
        if (vnp_ResponseCode === '01' || vnp_ResponseCode === '02') {
          // User cancelled or transaction failed at bank
          setStatus('failed');
          setMessage('Thanh toán bị hủy hoặc thất bại. Vui lòng thử lại.');
          toast.error('Thanh toán bị hủy. Vui lòng thử lại.');
          return;
        }

        if (vnp_ResponseCode !== '00') {
          // Other error codes
          setStatus('failed');
          setMessage(`Lỗi thanh toán: ${vnp_ResponseCode}`);
          toast.error(`Lỗi thanh toán: ${vnp_ResponseCode}`);
          return;
        }

        // 00 = Success - verify with backend (send all parameters for signature validation)
        const response = await apiService.post('/payment/vnpay-callback', allParams) as any;

        if (response.success) {
          setStatus('success');
          setMessage('Thanh toán thành công! Đơn hàng của bạn đang được xử lý.');
          toast.success('Thanh toán thành công');
          
          // Redirect to order details after 3 seconds
          setTimeout(() => {
            router.push(`/orders/${id}`);
          }, 3000);
        } else {
          setStatus('failed');
          setMessage(response.message || 'Xác minh thanh toán thất bại');
          toast.error('Xác minh thanh toán thất bại');
        }
      } catch (error: any) {
        console.error('Payment callback error:', error);
        setStatus('failed');
        setMessage('Có lỗi xảy ra khi xử lý thanh toán');
        toast.error('Có lỗi xảy ra khi xử lý thanh toán');
      }
    };

    if (router.isReady) {
      handleVNPayCallback();
    }
  }, [router.isReady, router.query]);

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      case 'pending':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-600" />;
      case 'failed':
        return <XCircle className="w-16 h-16 text-red-600" />;
      case 'pending':
        return <Clock className="w-16 h-16 text-yellow-600" />;
      default:
        return <Clock className="w-16 h-16 text-gray-600" />;
    }
  };

  return (
    <>
      <Head>
        <title>Kết quả thanh toán | FEAP - Fast and Cheap</title>
        <meta name="description" content="Kết quả thanh toán VNPay" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb', display: 'flex', alignItems: 'center' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem', width: '100%' }}>
          {status === 'loading' ? (
            <Loading />
          ) : (
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '0.5rem',
                padding: '2rem',
                textAlign: 'center',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
              }}
            >
              {/* Status Icon */}
              <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>
                {getStatusIcon()}
              </div>

              {/* Status Title */}
              <h1
                style={{
                  fontSize: '1.875rem',
                  fontWeight: 'bold',
                  marginBottom: '1rem',
                  color: status === 'success' ? '#059669' : status === 'failed' ? '#dc2626' : '#92400e'
                }}
              >
                {status === 'success'
                  ? 'Thanh toán thành công'
                  : status === 'failed'
                  ? 'Thanh toán thất bại'
                  : 'Đang xử lý'}
              </h1>

              {/* Message */}
              <p
                style={{
                  fontSize: '1rem',
                  color: '#6b7280',
                  marginBottom: '1.5rem'
                }}
              >
                {message}
              </p>

              {/* Order ID */}
              {orderId && (
                <div
                  style={{
                    backgroundColor: '#f3f4f6',
                    padding: '1rem',
                    borderRadius: '0.375rem',
                    marginBottom: '1.5rem'
                  }}
                >
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                    Mã đơn hàng
                  </p>
                  <p style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>
                    {orderId}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                {status === 'success' ? (
                  <>
                    <Link
                      href={`/orders/${orderId}`}
                      style={{
                        display: 'inline-block',
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#10b981',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '0.375rem',
                        fontWeight: '500',
                        fontSize: '0.875rem'
                      }}
                    >
                      Xem chi tiết đơn hàng
                    </Link>
                    <Link
                      href="/orders"
                      style={{
                        display: 'inline-block',
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#6b7280',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '0.375rem',
                        fontWeight: '500',
                        fontSize: '0.875rem'
                      }}
                    >
                      Xem tất cả đơn hàng
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/checkout"
                      style={{
                        display: 'inline-block',
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '0.375rem',
                        fontWeight: '500',
                        fontSize: '0.875rem'
                      }}
                    >
                      Quay lại thanh toán
                    </Link>
                    <Link
                      href="/cart"
                      style={{
                        display: 'inline-block',
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#6b7280',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '0.375rem',
                        fontWeight: '500',
                        fontSize: '0.875rem'
                      }}
                    >
                      Xem giỏ hàng
                    </Link>
                  </>
                )}
              </div>

              {/* Help */}
              <div
                style={{
                  marginTop: '2rem',
                  paddingTop: '2rem',
                  borderTop: '1px solid #e5e7eb'
                }}
              >
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  Cần giúp đỡ?
                </p>
                <Link
                  href="/contact"
                  style={{
                    color: '#2563eb',
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    fontWeight: '500'
                  }}
                >
                  Liên hệ hỗ trợ
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default PaymentCallbackPage;
