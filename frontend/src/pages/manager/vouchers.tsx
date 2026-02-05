import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { Plus, Search, Edit, Trash2, Tag, Calendar, TrendingUp } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ManagerLayout from '@/components/manager/ManagerLayout';
import voucherService, { Voucher } from '@/services/voucher';
import { formatPrice } from '@/utils/helpers';

const ManagerVouchersPage: React.FC = () => {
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
        <title>Vouchers | FEAP Manager</title>
      </Head>

      <ManagerLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h1 style={{ fontSize: '2.25rem', fontWeight: '800', color: '#0f172a' }}>Quản lý Voucher</h1>
              <p style={{ color: '#64748b', marginTop: '0.5rem' }}>Tạo và quản lý mã giảm giá cho cửa hàng</p>
            </div>
            <button
              onClick={() => { resetForm(); setShowModal(true); }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.625rem', padding: '0.875rem 1.75rem',
                backgroundColor: '#6366f1', color: 'white', borderRadius: '0.875rem', border: 'none',
                fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.4)'
              }}
            >
              <Plus width={20} height={20} /> Tạo Voucher mới
            </button>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '1.25rem', padding: '1.5rem', marginBottom: '2.5rem', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)', border: '1px solid #f1f5f9' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '1.5rem' }}>
              <div style={{ position: 'relative' }}>
                <Search style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', width: '1.25rem', color: '#94a3b8' }} />
                <input type="text" placeholder="Tìm mã voucher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '0.875rem 1.25rem 0.875rem 3.25rem', border: '1px solid #e2e8f0', borderRadius: '0.875rem', backgroundColor: '#f8fafc' }} />
              </div>
              <select value={filter} onChange={(e) => setFilter(e.target.value as any)} style={{ padding: '0.875rem', border: '1px solid #e2e8f0', borderRadius: '0.875rem', backgroundColor: 'white' }}>
                <option value="all">Tất cả</option>
                <option value="active">Hoạt động</option>
                <option value="inactive">Đã tắt</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>Đang tải...</div>
            ) : vouchers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: 'white', borderRadius: '1.25rem' }}>
                <Tag style={{ width: '3rem', height: '3rem', color: '#94a3b8', margin: '0 auto 1rem' }} />
                <p style={{ color: '#64748b' }}>Chưa có voucher nào</p>
              </div>
            ) : (
              vouchers.map((v) => (
                <div key={v.id} style={{ backgroundColor: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #f1f5f9', display: 'grid', gridTemplateColumns: '1fr auto', gap: '1.5rem', alignItems: 'center' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: '700', fontFamily: 'monospace' }}>{v.code}</h3>
                      <span style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700', backgroundColor: v.isActive ? '#ecfdf5' : '#f3f4f6', color: v.isActive ? '#059669' : '#4b5563' }}>
                        {v.isActive ? 'Hoạt động' : 'Tắt'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '2rem', color: '#64748b', fontSize: '0.875rem' }}>
                      <div><TrendingUp width={16} /> Giảm: <strong style={{ color: '#6366f1' }}>{formatDiscount(v)}</strong></div>
                      {v.minOrderAmount && <div>Tối thiểu: <strong>{formatPrice(v.minOrderAmount)}</strong></div>}
                      {v.usageLimit && <div>Dùng: <strong>{v.usedCount}/{v.usageLimit}</strong></div>}
                      {v.endDate && <div>Hết hạn: <strong>{new Date(v.endDate).toLocaleDateString('vi-VN')}</strong></div>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => handleEdit(v)} style={{ padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', background: 'white', color: '#6366f1', cursor: 'pointer' }}><Edit width={20}/></button>
                    <button onClick={() => handleDelete(v.id)} style={{ padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #fee2e2', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}><Trash2 width={20}/></button>
                  </div>
                </div>
              ))
            )}
          </div>

          {showModal && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
              <div style={{ backgroundColor: 'white', borderRadius: '1.5rem', padding: '2rem', maxWidth: '600px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>{editingVoucher ? 'Sửa' : 'Tạo'} Voucher</h2>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <input type="text" placeholder="Mã Voucher" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })} required style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <select value={formData.discountType} onChange={(e) => setFormData({ ...formData, discountType: e.target.value as any })} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }}>
                      <option value="PERCENTAGE">%</option>
                      <option value="FIXED_AMOUNT">Số tiền</option>
                    </select>
                    <input type="number" placeholder="Giá trị" value={formData.discountValue} onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })} required style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <input type="datetime-local" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }} />
                    <input type="datetime-local" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button type="submit" style={{ flex: 1, padding: '0.875rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>{editingVoucher ? 'Cập nhật' : 'Tạo'}</button>
                    <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '0.875rem', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>Hủy</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </ManagerLayout>
    </>
  );
};

export default ManagerVouchersPage;
