import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { paymentService } from '@/services/payment';
import { toast } from 'react-hot-toast';

const PaymentCallback = () => {
    const router = useRouter();
    const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!router.isReady) return;

        const { status: queryStatus, message: queryMessage, vnp_ResponseCode, orderId, vnp_TxnRef } = router.query;

        // If backend already redirected with a status
        if (queryStatus) {
            setStatus(queryStatus as 'loading' | 'success' | 'failed');
            setMessage(queryMessage as string || (queryStatus === 'success' ? 'Thanh toán thành công!' : 'Thanh toán thất bại.'));
            if (queryStatus === 'success') toast.success('Thanh toán thành công!');
            return;
        }

        const verifyPayment = async () => {
             try {
                 console.log("VNPay Callback Params:", router.query);

                 // Check if payment was successful on VNPay side (00 = Success)
                 if (vnp_ResponseCode && vnp_ResponseCode !== '00') {
                     setStatus('failed');
                     setMessage('Thanh toán không thành công hoặc bị hủy tại cổng thanh toán.');
                     return;
                 }

                 if (!orderId && !vnp_TxnRef) {
                     setStatus('failed');
                     setMessage('Không tìm thấy thông tin đơn hàng.');
                     return;
                 }

                 // Verify with backend
                 await paymentService.verifyVNPayCallback(router.query);
                 
                 setStatus('success');
                 setMessage('Thanh toán thành công!');
                 toast.success('Thanh toán thành công!');
             } catch (error: any) {
                 console.error("Payment verification error:", error);
                 setStatus('failed');
                 setMessage(error.response?.data?.message || 'Xác minh thanh toán thất bại.');
             }
        };

        verifyPayment();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [router.isReady, router.query]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
             <Head>
                <title>Kết quả thanh toán - Feap</title>
             </Head>
             
             <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8 text-center">
                 {status === 'loading' && (
                     <div className="flex flex-col items-center">
                         <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600 mx-auto mb-4"></div>
                         <h2 className="text-xl font-semibold text-gray-800">Đang xử lý thanh toán...</h2>
                         <p className="text-gray-500 mt-2">Vui lòng không tắt trình duyệt.</p>
                     </div>
                 )}

                 {status === 'success' && (
                     <div className="flex flex-col items-center">
                         <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                             <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                             </svg>
                         </div>
                         <h2 className="text-2xl font-bold text-gray-800 mb-2">Thanh toán thành công!</h2>
                         <p className="text-gray-600 mb-6">{message}</p>
                         <div className="space-y-3 w-full">
                             <Link href="/orders/my" className="block w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700 transition duration-300 font-medium shadow-md">
                                 Xem đơn hàng của tôi
                             </Link>
                             <Link href="/" className="block w-full bg-gray-100 text-gray-700 py-3 rounded-md hover:bg-gray-200 transition duration-300 font-medium">
                                 Về trang chủ
                             </Link>
                         </div>
                     </div>
                 )}

                 {status === 'failed' && (
                     <div className="flex flex-col items-center">
                         <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                             <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                             </svg>
                         </div>
                         <h2 className="text-2xl font-bold text-gray-800 mb-2">Thanh toán thất bại</h2>
                         <p className="text-gray-600 mb-6">{message}</p>
                         <div className="space-y-3 w-full">
                              {/* If canceled, maybe allow trying again? But check router query to see if we have orderId to maybe redirect to payment page again or checkout?
                                  Usually redirect to checkout is safe. */}
                              <Link href="/checkout" className="block w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700 transition duration-300 font-medium shadow-md">
                                 Thử lại
                             </Link>
                             <Link href="/" className="block w-full bg-gray-100 text-gray-700 py-3 rounded-md hover:bg-gray-200 transition duration-300 font-medium">
                                 Về trang chủ
                             </Link>
                         </div>
                     </div>
                 )}
             </div>
        </div>
    );
};

export default PaymentCallback;
