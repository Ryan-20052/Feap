import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Package, Clock, Truck, CheckCircle, XCircle, Eye, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Loading from '@/components/common/Loading';
import { formatPrice } from '@/utils/helpers';
import apiService from '@/services/api';
import { Order } from '@/types';

const OrdersPage: React.FC = () => {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  useEffect(() => {
    fetchOrders();
  }, [currentPage, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        size: '10',
        sortBy: 'createdAt',
        sortDir: 'desc'
      });

      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await apiService.get(`/orders/my?${params.toString()}`) as any;
      
      if (response.success && response.data) {
        setOrders(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
        setTotalElements(response.data.totalElements || 0);
      } else {
        toast.error('Có lỗi xảy ra khi tải danh sách đơn hàng');
      }
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 401) {
        toast.error('Vui lòng đăng nhập để xem đơn hàng');
        router.push('/login');
      } else {
        toast.error('Có lỗi xảy ra khi tải danh sách đơn hàng');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM':
        return <Clock style={{ width: '1rem', height: '1rem', color: '#f59e0b' }} />;
      case 'PACKING':
        return <Package style={{ width: '1rem', height: '1rem', color: '#3b82f6' }} />;
      case 'SHIPPING':
        return <Truck style={{ width: '1rem', height: '1rem', color: '#8b5cf6' }} />;
      case 'SUCCESS':
        return <CheckCircle style={{ width: '1rem', height: '1rem', color: '#10b981' }} />;
      case 'CANCELLED':
        return <XCircle style={{ width: '1rem', height: '1rem', color: '#ef4444' }} />;
      default:
        return <Clock style={{ width: '1rem', height: '1rem', color: '#6b7280' }} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM':
        return 'Chờ xác nhận';
      case 'PACKING':
        return 'Đang đóng gói';
      case 'SHIPPING':
        return 'Đang giao hàng';
      case 'SUCCESS':
        return 'Đã giao hàng';
      case 'CANCELLED':
        return 'Đã hủy';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING_CONFIRM':
        return '#f59e0b';
      case 'PACKING':
        return '#3b82f6';
      case 'SHIPPING':
        return '#8b5cf6';
      case 'SUCCESS':
        return '#10b981';
      case 'CANCELLED':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const filteredOrders = orders.filter(order =>
    order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.shippingName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && currentPage === 0) {
    return <Loading />;
  }

  return (
    <>
      <Head>
        <title>Đơn hàng của tôi | FEAP - Fast and Cheap</title>
        <meta name="description" content="Quản lý và theo dõi đơn hàng của bạn tại FEAP" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Breadcrumb */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Trang chủ</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <span style={{ color: '#111827', fontWeight: '500' }}>Đơn hàng của tôi</span>
            </nav>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' }}>
            Đơn hàng của tôi ({totalElements} đơn hàng)
          </h1>

          {/* Filters */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.5rem',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            marginBottom: '2rem'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', alignItems: 'end' }}>
              {/* Search */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Tìm kiếm đơn hàng
                </label>
                <div style={{ position: 'relative' }}>
                  <Search style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '1.25rem',
                    height: '1.25rem',
                    color: '#9ca3af'
                  }} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Tìm theo mã đơn hàng hoặc tên người nhận"
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Trạng thái
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(0);
                  }}
                  style={{
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    minWidth: '200px'
                  }}
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="PENDING_CONFIRM">Chờ xác nhận</option>
                  <option value="PACKING">Đang đóng gói</option>
                  <option value="SHIPPING">Đang giao hàng</option>
                  <option value="SUCCESS">Đã giao hàng</option>
                  <option value="CANCELLED">Đã hủy</option>
                </select>
              </div>
            </div>
          </div>

          {/* Orders List */}
          {filteredOrders.length === 0 ? (
            <div style={{
              backgroundColor: 'white',
              borderRadius: '0.5rem',
              padding: '4rem 2rem',
              textAlign: 'center',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <Package style={{
                width: '4rem',
                height: '4rem',
                color: '#d1d5db',
                margin: '0 auto 1rem'
              }} />
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                {searchTerm || statusFilter ? 'Không tìm thấy đơn hàng' : 'Chưa có đơn hàng nào'}
              </h2>
              <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
                {searchTerm || statusFilter 
                  ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm'
                  : 'Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm ngay!'
                }
              </p>
              {!searchTerm && !statusFilter && (
                <Link
                  href="/products"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    fontWeight: '500'
                  }}
                >
                  Khám phá sản phẩm
                </Link>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '0.5rem',
                    padding: '1.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #e5e7eb'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '1rem'
                  }}>
                    <div>
                      <h3 style={{
                        fontSize: '1.125rem',
                        fontWeight: '600',
                        color: '#111827',
                        marginBottom: '0.25rem'
                      }}>
                        Đơn hàng #{order.orderNumber}
                      </h3>
                      <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                        Đặt hàng: {new Date(order.createdAt).toLocaleString('vi-VN')}
                      </p>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {getStatusIcon(order.status)}
                      <span style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '9999px',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        backgroundColor: `${getStatusColor(order.status)}20`,
                        color: getStatusColor(order.status)
                      }}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem',
                    marginBottom: '1rem',
                    padding: '1rem',
                    backgroundColor: '#f9fafb',
                    borderRadius: '0.375rem'
                  }}>
                    <div>
                      <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Người nhận:</span>
                      <div style={{ fontWeight: '500' }}>{order.shippingName}</div>
                    </div>
                    
                    <div>
                      <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Số điện thoại:</span>
                      <div style={{ fontWeight: '500' }}>{order.shippingPhone}</div>
                    </div>
                    
                    <div>
                      <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Phương thức thanh toán:</span>
                      <div style={{ fontWeight: '500' }}>
                        {order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : 'VNPay'}
                      </div>
                    </div>
                    
                    <div>
                      <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Tổng tiền:</span>
                      <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#2563eb' }}>
                        {formatPrice(order.totalAmount)}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {order.orderItems?.length || 0} sản phẩm
                    </div>
                    
                    <Link
                      href={`/orders/${order.id}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1rem',
                        backgroundColor: '#2563eb',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem',
                        fontWeight: '500'
                      }}
                    >
                      <Eye style={{ width: '1rem', height: '1rem' }} />
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '2rem'
            }}>
              <button
                onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0 || loading}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  backgroundColor: currentPage === 0 ? '#f3f4f6' : 'white',
                  color: currentPage === 0 ? '#9ca3af' : '#374151',
                  cursor: currentPage === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                Trước
              </button>
              
              <span style={{ padding: '0.5rem 1rem', color: '#6b7280' }}>
                Trang {currentPage + 1} / {totalPages}
              </span>
              
              <button
                onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                disabled={currentPage >= totalPages - 1 || loading}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  backgroundColor: currentPage >= totalPages - 1 ? '#f3f4f6' : 'white',
                  color: currentPage >= totalPages - 1 ? '#9ca3af' : '#374151',
                  cursor: currentPage >= totalPages - 1 ? 'not-allowed' : 'pointer'
                }}
              >
                Sau
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default OrdersPage;