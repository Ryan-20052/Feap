import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { 
  Search, Filter, Eye, Edit, Plus, Package, 
  AlertTriangle, CheckCircle, XCircle, ChevronLeft, 
  ChevronRight, RefreshCw, Warehouse, Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import Loading from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { adminService } from '@/services/admin';
import { exportProductsToCSV } from '@/utils/exportUtils';
import { formatPrice, getImagePlaceholder, getSafeImageUrl } from '@/utils/helpers';
import { Product } from '@/types';

const AdminProductsPage: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize] = useState(12);

  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [newStock, setNewStock] = useState(0);

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) {
      router.push('/login?redirect=/admin/products');
      return;
    }
    const hasAdminAccess = user?.roles?.some(role => 
      role.name === 'ROLE_ADMIN' || role.name === 'ROLE_MANAGER'
    );
    if (!hasAdminAccess) {
      toast.error('Bạn không có quyền truy cập trang này');
      router.push('/');
      return;
    }
    fetchProducts();
  }, [isHydrated, isAuthenticated, user, router, currentPage, statusFilter, categoryFilter, searchTerm]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await adminService.getProductsForAdmin({
        page: currentPage,
        size: pageSize,
        sortBy: 'createdAt',
        sortDir: 'desc',
        status: statusFilter || undefined,
        keyword: searchTerm || undefined
      });
      if (response.success && response.data) {
        setProducts(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
        setTotalElements(response.data.totalElements || 0);
      }
    } catch (error: any) {
      toast.error('Có lỗi xảy ra khi tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (productId: number, newStatus: string) => {
    try {
      setUpdating(productId);
      const response = await adminService.updateProductStatus(productId, newStatus);
      if (response.success) {
        toast.success('Cập nhật trạng thái thành công');
        fetchProducts();
      }
    } catch (error: any) {
      toast.error('Có lỗi xảy ra khi cập nhật');
    } finally {
      setUpdating(null);
    }
  };

  const handleStockUpdate = async () => {
    if (!selectedVariant) return;
    try {
      const response = await adminService.updateVariantStock(selectedVariant.id, newStock);
      if (response.success) {
        toast.success('Cập nhật tồn kho thành công');
        setShowStockModal(false);
        fetchProducts();
      }
    } catch (error: any) {
      toast.error('Lỗi cập nhật tồn kho');
    }
  };

  const categories = ['Smartphones', 'Laptops', 'Tablets', 'Headphones', 'Smartwatches', 'Gaming', 'Accessories'];

  if (loading && products.length === 0) {
    return <AdminLayout><Loading /></AdminLayout>;
  }

  return (
    <>
      <Head><title>Sản phẩm | FEAP Admin</title></Head>
      <AdminLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Quản lý sản phẩm</h1>
              <p style={{ color: '#64748b' }}>Quản lý kho hàng và hiển thị sản phẩm</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => exportProductsToCSV(products)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                <Download width={18} /> Xuất Excel
              </button>
              <button onClick={() => router.push('/admin/products/new')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', backgroundColor: '#6366f1', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                <Plus width={18} /> Thêm mới
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px 200px auto', gap: '1rem', marginBottom: '2rem', backgroundColor: 'white', padding: '1rem', borderRadius: '1rem', border: '1px solid #f1f5f9' }}>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: '1rem', color: '#94a3b8' }} />
              <input type="text" placeholder="Tìm sản phẩm..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '0.625rem 1rem 0.625rem 2.5rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', backgroundColor: '#f8fafc' }} />
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: '0.625rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', backgroundColor: '#f8fafc' }}>
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang bán</option>
              <option value="INACTIVE">Ngừng bán</option>
              <option value="OUT_OF_STOCK">Hết hàng</option>
            </select>
            <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={{ padding: '0.625rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', backgroundColor: '#f8fafc' }}>
               <option value="">Tất cả danh mục</option>
               {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={() => { setSearchTerm(''); setStatusFilter(''); setCategoryFilter(''); }} style={{ color: '#6366f1', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer' }}>Xóa lọc</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {products.map(product => (
              <div key={product.id} style={{ backgroundColor: 'white', borderRadius: '1.25rem', border: '1px solid #f1f5f9', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', height: '180px' }}>
                  <Image src={getSafeImageUrl(product.mainImage, 300, 200)} alt={product.name} fill style={{ objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', padding: '0.25rem 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700', backgroundColor: 'rgba(255,255,255,0.9)', color: '#0f172a' }}>
                    {product.brand}
                  </div>
                </div>
                <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem', height: '2.5rem', overflow: 'hidden' }}>{product.name}</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '1.125rem', fontWeight: '800', color: '#6366f1' }}>{formatPrice(product.variants?.[0]?.price || 0)}</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: product.status === 'ACTIVE' ? '#10b981' : '#ef4444' }}>{product.status}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                    <button onClick={() => router.push(`/admin/products/${product.id}/edit`)} style={{ flex: 1, padding: '0.5rem', borderRadius: '0.75rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>Sửa</button>
                    <button onClick={() => router.push(`/products/${product.slug}`)} style={{ padding: '0.5rem', borderRadius: '0.75rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', cursor: 'pointer' }}><Eye width={16} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2.5rem' }}>
              <button onClick={() => setCurrentPage(p => Math.max(0, p - 1))} disabled={currentPage === 0} style={{ padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', background: 'white', cursor: 'pointer' }}>
                <ChevronLeft width={20} />
              </button>
              <span style={{ fontWeight: '700' }}>{currentPage + 1} / {totalPages}</span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))} disabled={currentPage >= totalPages - 1} style={{ padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', background: 'white', cursor: 'pointer' }}>
                <ChevronRight width={20} />
              </button>
            </div>
          )}
        </div>
      </AdminLayout>
    </>
  );
};

export default AdminProductsPage;