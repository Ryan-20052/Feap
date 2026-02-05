import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { Plus, Search, Edit, Trash2, Tag, Calendar, TrendingUp } from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import voucherService, { Voucher } from '@/services/voucher';
import { formatPrice } from '@/utils/helpers';

const AdminVouchersPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [formData, setFormData] = useState({
    code: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED_AMOUNT',
    discountValue: '',
    minOrderAmount: '',
    maxDiscountAmount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
    isActive: true,
  });

  useEffect(() => {
    fetchVouchers();
  }, [page, filter, searchTerm]);

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      const isActive = filter === 'all' ? undefined : filter === 'active';
      const response = await voucherService.getVouchers(page, 10, searchTerm, isActive);
      
      if (response.success) {
        setVouchers(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
      }
    } catch (error: any) {
      console.error('Failed to fetch vouchers:', error);
      toast.error('Có lỗi xảy ra khi tải danh sách voucher');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const payload = {
        code: formData.code.toUpperCase(),
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue) || 0,
        minOrderAmount: formData.minOrderAmount ? parseFloat(formData.minOrderAmount) : undefined,
        maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : undefined,
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
        isActive: formData.isActive,
      };

      if (editingVoucher) {
        await voucherService.updateVoucher(editingVoucher.id, payload);
        toast.success('Cập nhật voucher thành công!');
      } else {
        await voucherService.createVoucher(payload);
        toast.success('Tạo voucher thành công!');
      }

      setShowModal(false);
      resetForm();
      fetchVouchers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleEdit = (voucher: Voucher) => {
    setEditingVoucher(voucher);
    setFormData({
      code: voucher.code,
      discountType: voucher.discountType,
      discountValue: voucher.discountValue.toString(),
      minOrderAmount: voucher.minOrderAmount?.toString() || '',
      maxDiscountAmount: voucher.maxDiscountAmount?.toString() || '',
      startDate: voucher.startDate ? voucher.startDate.substring(0, 16) : '',
      endDate: voucher.endDate ? voucher.endDate.substring(0, 16) : '',
      usageLimit: voucher.usageLimit?.toString() || '',
      isActive: voucher.isActive,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa voucher này?')) return;
    
    try {
      await voucherService.deleteVoucher(id);
      toast.success('Xóa voucher thành công!');
      fetchVouchers();
    } catch (error: any) {
      toast.error('Có lỗi xảy ra khi xóa voucher');
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      discountType: 'PERCENTAGE',
      discountValue: '',
      minOrderAmount: '',
      maxDiscountAmount: '',
      startDate: '',
      endDate: '',
      usageLimit: '',
      isActive: true,
    });
    setEditingVoucher(null);
  };

  const formatDiscount = (voucher: Voucher) => {
    if (voucher.discountType === 'PERCENTAGE') {
      return `${voucher.discountValue}%`;
    }
    return formatPrice(voucher.discountValue);
  };

  return (
    <>
      <Head>
        <title>Quản lý Voucher | FEAP Admin</title>
      </Head>

      <AdminLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h1 style={{ fontSize: '2.25rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.025em' }}>
                Quản lý Voucher
              </h1>
              <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '1.125rem' }}>
                Tạo và quản lý mã giảm giá cho khách hàng
              </p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.625rem',
                padding: '0.875rem 1.75rem',
                backgroundColor: '#6366f1',
                color: 'white',
                borderRadius: '0.875rem',
                border: 'none',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.4)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#4f46e5'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6366f1'}
            >
              <Plus style={{ width: '1.25rem', height: '1.25rem' }} />
              Tạo Voucher Mới
            </button>
          </div>

          {/* Filters */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1.25rem',
            padding: '1.5rem',
            marginBottom: '2.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            border: '1px solid #f1f5f9'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '1.5rem' }}>
              <div style={{ position: 'relative' }}>
                <Search style={{
                  position: 'absolute',
                  left: '1.25rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '1.25rem',
                  height: '1.25rem',
                  color: '#94a3b8'
                }} />
                <input
                  type="text"
                  placeholder="Tìm kiếm mã voucher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1.25rem 0.875rem 3.25rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.875rem',
                    fontSize: '1rem',
                    backgroundColor: '#f8fafc'
                  }}
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                style={{
                  padding: '0.875rem 1.25rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '0.875rem',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  backgroundColor: 'white'
                }}
              >
                <option value="all">Tất cả</option>
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Đã tắt</option>
              </select>
            </div>
          </div>

          {/* Vouchers List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>Đang tải...</div>
            ) : vouchers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: 'white', borderRadius: '1.25rem' }}>
                <Tag style={{ width: '3rem', height: '3rem', color: '#94a3b8', margin: '0 auto 1rem' }} />
                <p style={{ color: '#64748b' }}>Chưa có voucher nào</p>
              </div>
            ) : (
              vouchers.map((voucher) => (
                <div
                  key={voucher.id}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '1.25rem',
                    padding: '1.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                    border: '1px solid #f1f5f9',
                    display: 'grid',
                    gridTemplateColumns: '1fr auto',
                    gap: '1.5rem',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#0f172a', fontFamily: 'monospace' }}>
                        {voucher.code}
                      </h3>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        backgroundColor: voucher.isActive ? '#ecfdf5' : '#f3f4f6',
                        color: voucher.isActive ? '#059669' : '#4b5563'
                      }}>
                        {voucher.isActive ? 'Hoạt động' : 'Đã tắt'}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '2rem', color: '#64748b', fontSize: '0.875rem' }}>
                      <div>
                        <TrendingUp style={{ width: '1rem', height: '1rem', display: 'inline', marginRight: '0.5rem' }} />
                        Giảm: <strong style={{ color: '#6366f1' }}>{formatDiscount(voucher)}</strong>
                      </div>
                      {voucher.minOrderAmount && (
                        <div>Đơn tối thiểu: <strong>{formatPrice(voucher.minOrderAmount)}</strong></div>
                      )}
                      {voucher.usageLimit && (
                        <div>Đã dùng: <strong>{voucher.usedCount}/{voucher.usageLimit}</strong></div>
                      )}
                      {voucher.endDate && (
                        <div>
                          <Calendar style={{ width: '1rem', height: '1rem', display: 'inline', marginRight: '0.5rem' }} />
                          Hết hạn: <strong>{new Date(voucher.endDate).toLocaleDateString('vi-VN')}</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={() => handleEdit(voucher)}
                      style={{
                        padding: '0.75rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        backgroundColor: 'white',
                        cursor: 'pointer',
                        color: '#6366f1'
                      }}
                    >
                      <Edit style={{ width: '1.25rem', height: '1.25rem' }} />
                    </button>
                    <button
                      onClick={() => handleDelete(voucher.id)}
                      style={{
                        padding: '0.75rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #fee2e2',
                        backgroundColor: '#fef2f2',
                        cursor: 'pointer',
                        color: '#ef4444'
                      }}
                    >
                      <Trash2 style={{ width: '1.25rem', height: '1.25rem' }} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Modal */}
          {showModal && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000
            }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '1.5rem',
                padding: '2rem',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '90vh',
                overflow: 'auto'
              }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>
                  {editingVoucher ? 'Chỉnh sửa Voucher' : 'Tạo Voucher Mới'}
                </h2>

                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Mã Voucher</label>
                      <input
                        type="text"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #e2e8f0',
                          borderRadius: '0.5rem',
                          fontFamily: 'monospace',
                          fontSize: '1.125rem'
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Loại giảm giá</label>
                        <select
                          value={formData.discountType}
                          onChange={(e) => setFormData({ ...formData, discountType: e.target.value as any })}
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '0.5rem'
                          }}
                        >
                          <option value="PERCENTAGE">Phần trăm (%)</option>
                          <option value="FIXED_AMOUNT">Số tiền cố định (VNĐ)</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Giá trị giảm</label>
                        <input
                          type="number"
                          value={formData.discountValue}
                          onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                          required
                          min="0"
                          step="0.01"
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '0.5rem'
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Đơn tối thiểu</label>
                        <input
                          type="number"
                          value={formData.minOrderAmount}
                          onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                          min="0"
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '0.5rem'
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Giảm tối đa</label>
                        <input
                          type="number"
                          value={formData.maxDiscountAmount}
                          onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })}
                          min="0"
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '0.5rem'
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Ngày bắt đầu</label>
                        <input
                          type="datetime-local"
                          value={formData.startDate}
                          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '0.5rem'
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Ngày kết thúc</label>
                        <input
                          type="datetime-local"
                          value={formData.endDate}
                          onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '0.5rem'
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Giới hạn sử dụng</label>
                      <input
                        type="number"
                        value={formData.usageLimit}
                        onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                        min="0"
                        placeholder="Không giới hạn"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #e2e8f0',
                          borderRadius: '0.5rem'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        id="isActive"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        style={{ width: '1.25rem', height: '1.25rem' }}
                      />
                      <label htmlFor="isActive" style={{ fontWeight: '600' }}>Kích hoạt ngay</label>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                      <button
                        type="submit"
                        style={{
                          flex: 1,
                          padding: '0.875rem',
                          backgroundColor: '#6366f1',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.75rem',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        {editingVoucher ? 'Cập nhật' : 'Tạo mới'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowModal(false);
                          resetForm();
                        }}
                        style={{
                          flex: 1,
                          padding: '0.875rem',
                          backgroundColor: '#f1f5f9',
                          color: '#64748b',
                          border: 'none',
                          borderRadius: '0.75rem',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </AdminLayout>
    </>
  );
};

export default AdminVouchersPage;
