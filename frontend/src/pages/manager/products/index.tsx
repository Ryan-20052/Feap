import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { Plus, Search, Eye, Edit, EyeOff, Package as PackageIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ManagerLayout from '@/components/manager/ManagerLayout';
import apiService from '@/services/api';
import managerService from '@/services/manager';
import { formatPrice, getImagePlaceholder, getSafeImageUrl } from '@/utils/helpers';
import { Product } from '@/types';


const ManagerProducts: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'out_of_stock' | 'hidden'>('all');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login?redirect=/manager/products');
      return;
    }

    fetchProducts();
  }, [page]);

  useEffect(() => {
    applyFilters();
  }, [products, searchTerm, filter]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      // Construct query with filters
      let query = `/manager/products?page=${page}&size=20`;
      
      // If filtering by status that maps to backend enum
      if (filter === 'active') query += `&status=ACTIVE`;
      if (filter === 'hidden') query += `&status=INACTIVE`;
      // 'out_of_stock' usually handled by frontend filter or separate param, 
      // but getProductsForAdmin takes generic status.
      // For searching, we pass keyword
      if (searchTerm) query += `&keyword=${encodeURIComponent(searchTerm)}`;

      const response = await apiService.get(query) as any;
      if (response.success) {
        setProducts(response.data.content || []);
        setTotalPages(response.data.totalPages || 0);
      }
    } catch (error: any) {
      console.error('Failed to fetch products:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        toast.error('Bạn không có quyền truy cập');
        router.push('/');
      } else {
        toast.error('Có lỗi xảy ra khi tải sản phẩm');
      }
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.variants.some(v => v.sku.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply filter
    switch (filter) {
      case 'active':
        filtered = filtered.filter(p => p.isActive);
        break;
      case 'out_of_stock':
        filtered = filtered.filter(p => 
          p.variants.every(v => v.stockQuantity - v.reservedQuantity <= 0)
        );
        break;
      case 'hidden':
        filtered = filtered.filter(p => !p.isActive);
        break;
    }

    setFilteredProducts(filtered);
  };

  const handleToggleVisibility = async (productId: number, currentStatus: boolean) => {
    try {
      const response = await managerService.updateProductVisibility(productId, !currentStatus);
      if (response.success) {
        toast.success(currentStatus ? 'Đã ẩn sản phẩm' : 'Đã hiện sản phẩm');
        fetchProducts();
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const getTotalStock = (product: Product) => {
    return product.variants?.reduce((sum, v) => sum + (v.stockQuantity - v.reservedQuantity), 0) || 0;
  };

  const getMinPrice = (product: Product) => {
    if (!product.variants || product.variants.length === 0) return 0;
    return Math.min(...product.variants.map(v => v.price));
  };

  const getPrimaryImage = (product: Product) => {
    return getSafeImageUrl(product.mainImage, 200, 200);
  };

  if (loading) {
    return (
      <ManagerLayout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '3rem', 
              height: '3rem', 
              border: '4px solid #e5e7eb', 
              borderTopColor: '#6366f1',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1rem'
            }} />
            <p style={{ color: '#6b7280' }}>Đang tải...</p>
          </div>
        </div>
      </ManagerLayout>
    );
  }

  return (
    <>
      <Head>
        <title>Quản lý Sản phẩm | FEAP Manager</title>
      </Head>

      <ManagerLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h1 style={{ fontSize: '2.25rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.025em' }}>
                Danh sách sản phẩm
              </h1>
              <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '1.125rem' }}>
                Quản lý kho hàng và trạng thái hiển thị của các sản phẩm.
              </p>
            </div>
            <Link
              href="/manager/products/new"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.625rem',
                padding: '0.875rem 1.75rem',
                backgroundColor: '#6366f1',
                color: 'white',
                borderRadius: '0.875rem',
                textDecoration: 'none',
                fontWeight: '600',
                boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.4)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#4f46e5';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(99, 102, 241, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#6366f1';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(99, 102, 241, 0.4)';
              }}
            >
              <Plus style={{ width: '1.25rem', height: '1.25rem' }} />
              Thêm sản phẩm mới
            </Link>
          </div>

          {/* Filters Bar */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1.25rem',
            padding: '1.5rem',
            marginBottom: '2.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            border: '1px solid #f1f5f9'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '1.5rem', alignItems: 'center' }}>
              {/* Search */}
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
                  placeholder="Tìm kiếm sản phẩm, SKU, thương hiệu..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1.25rem 0.875rem 3.25rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.875rem',
                    fontSize: '1rem',
                    backgroundColor: '#f8fafc',
                    transition: 'all 0.2s'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#6366f1';
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.backgroundColor = '#f8fafc';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </div>

              {/* Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1.25rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.875rem',
                    fontSize: '1rem',
                    cursor: 'pointer',
                    backgroundColor: 'white',
                    appearance: 'none',
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 1rem center',
                    backgroundSize: '1.25rem'
                  }}
                >
                  <option value="all">Tất cả sản phẩm</option>
                  <option value="active">Đang hiển thị</option>
                  <option value="out_of_stock">Hết hàng</option>
                  <option value="hidden">Đã ẩn</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {filteredProducts.length === 0 ? (
              <div style={{
                backgroundColor: 'white',
                borderRadius: '1.5rem',
                padding: '5rem 2rem',
                textAlign: 'center',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                border: '1px solid #f1f5f9'
              }}>
                <div style={{
                  width: '5rem',
                  height: '5rem',
                  backgroundColor: '#f1f5f9',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem'
                }}>
                  <PackageIcon style={{ width: '2.5rem', height: '2.5rem', color: '#94a3b8' }} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>
                  Không tìm thấy sản phẩm
                </h3>
                <p style={{ color: '#64748b' }}>Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc của bạn.</p>
              </div>
            ) : (
              filteredProducts.map((product) => {
                const totalStock = getTotalStock(product);
                const isOutOfStock = totalStock <= 0;
                
                return (
                  <div
                    key={product.id}
                    style={{
                      backgroundColor: 'white',
                      borderRadius: '1.25rem',
                      padding: '1.25rem',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                      border: '1px solid #f1f5f9',
                      display: 'grid',
                      gridTemplateColumns: '120px 1fr auto',
                      gap: '1.75rem',
                      alignItems: 'center',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      opacity: product.isActive ? 1 : 0.75
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 12px 20px -10px rgba(0, 0, 0, 0.1)';
                      e.currentTarget.style.borderColor = '#e2e8f0';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
                      e.currentTarget.style.borderColor = '#f1f5f9';
                    }}
                  >
                    {/* Image */}
                    <div style={{ position: 'relative', width: '120px', height: '120px', borderRadius: '1rem', overflow: 'hidden', backgroundColor: '#f8fafc' }}>
                      <Image
                        src={getPrimaryImage(product)}
                        alt={product.name}
                        fill
                        style={{
                          objectFit: 'cover'
                        }}
                      />
                    </div>

                    {/* Info */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div>
                        <p style={{ fontSize: '0.75rem', fontWeight: '700', color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                          {product.brand} • {product.category}
                        </p>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>
                          {product.name}
                        </h3>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>Giá từ</span>
                          <span style={{ fontSize: '1.125rem', fontWeight: '800', color: '#0f172a' }}>
                            {formatPrice(getMinPrice(product))}
                          </span>
                        </div>
                        
                        <div style={{ width: '1px', height: '2rem', backgroundColor: '#e2e8f0' }} />
                        
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>Tồn kho</span>
                          <span style={{ 
                            fontSize: '1rem', 
                            fontWeight: '700', 
                            color: isOutOfStock ? '#ef4444' : '#10b981'
                          }}>
                            {totalStock} <span style={{ fontSize: '0.75rem' }}>đơn vị</span>
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '0.5rem' }}>
                          <span style={{
                            padding: '0.375rem 0.875rem',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            backgroundColor: product.isActive ? '#ecfdf5' : '#f3f4f6',
                            color: product.isActive ? '#059669' : '#4b5563',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.375rem',
                            border: `1px solid ${product.isActive ? '#d1fae5' : '#e5e7eb'}`
                          }}>
                            {product.isActive ? <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} /> : <EyeOff style={{ width: '0.75rem', height: '0.75rem' }} />}
                            {product.isActive ? 'Đang bán' : 'Đã ẩn'}
                          </span>
                          
                          {isOutOfStock && (
                            <span style={{
                              padding: '0.375rem 0.875rem',
                              borderRadius: '9999px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              backgroundColor: '#fff7ed',
                              color: '#ea580c',
                              border: '1px solid #ffedd5',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.375rem'
                            }}>
                              <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#f97316' }} />
                              Hết hàng
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <Link
                        href={`/products/${product.slug}`}
                        target="_blank"
                        style={{
                          width: '2.75rem',
                          height: '2.75rem',
                          borderRadius: '0.75rem',
                          backgroundColor: '#f8fafc',
                          color: '#64748b',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textDecoration: 'none',
                          transition: 'all 0.2s',
                          border: '1px solid #e2e8f0'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'white';
                          e.currentTarget.style.color = '#6366f1';
                          e.currentTarget.style.borderColor = '#6366f1';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#f8fafc';
                          e.currentTarget.style.color = '#64748b';
                          e.currentTarget.style.borderColor = '#e2e8f0';
                        }}
                        title="Xem ngoài cửa hàng"
                      >
                        <Eye style={{ width: '1.25rem', height: '1.25rem' }} />
                      </Link>
                      
                      <Link
                        href={`/manager/products/${product.id}`}
                        style={{
                          width: '2.75rem',
                          height: '2.75rem',
                          borderRadius: '0.75rem',
                          backgroundColor: 'rgba(99, 102, 241, 0.05)',
                          color: '#6366f1',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textDecoration: 'none',
                          transition: 'all 0.2s',
                          border: '1px solid rgba(99, 102, 241, 0.1)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#6366f1';
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.05)';
                          e.currentTarget.style.color = '#6366f1';
                        }}
                        title="Chỉnh sửa sản phẩm"
                      >
                        <Edit style={{ width: '1.25rem', height: '1.25rem' }} />
                      </Link>
                      
                      <button
                        onClick={() => handleToggleVisibility(product.id, product.isActive)}
                        style={{
                          width: '2.75rem',
                          height: '2.75rem',
                          borderRadius: '0.75rem',
                          backgroundColor: product.isActive ? 'rgba(239, 68, 68, 0.05)' : 'rgba(16, 185, 129, 0.05)',
                          color: product.isActive ? '#ef4444' : '#10b981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s',
                          border: `1px solid ${product.isActive ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)'}`,
                          cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = product.isActive ? '#ef4444' : '#10b981';
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = product.isActive ? 'rgba(239, 68, 68, 0.05)' : 'rgba(16, 185, 129, 0.05)';
                          e.currentTarget.style.color = product.isActive ? '#ef4444' : '#10b981';
                        }}
                        title={product.isActive ? 'Ẩn sản phẩm' : 'Hiện sản phẩm'}
                      >
                        {product.isActive ? (
                          <EyeOff style={{ width: '1.25rem', height: '1.25rem' }} />
                        ) : (
                          <Eye style={{ width: '1.25rem', height: '1.25rem' }} />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '1rem',
              marginTop: '3.5rem',
              paddingBottom: '2rem'
            }}>
              <button
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                style={{
                  padding: '0.75rem 1.25rem',
                  borderRadius: '0.75rem',
                  backgroundColor: page === 0 ? '#f1f5f9' : 'white',
                  color: page === 0 ? '#94a3b8' : '#0f172a',
                  border: '1px solid #e2e8f0',
                  cursor: page === 0 ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (page !== 0) {
                    e.currentTarget.style.borderColor = '#6366f1';
                    e.currentTarget.style.color = '#6366f1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (page !== 0) {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.color = '#0f172a';
                  }
                }}
              >
                ← Trang trước
              </button>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '0.75rem',
                border: '1px solid #e2e8f0',
                fontSize: '0.875rem',
                fontWeight: '600'
              }}>
                <span style={{ color: '#6366f1' }}>{page + 1}</span>
                <span style={{ color: '#94a3b8' }}>/</span>
                <span style={{ color: '#0f172a' }}>{totalPages}</span>
              </div>
              
              <button
                onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                disabled={page >= totalPages - 1}
                style={{
                  padding: '0.75rem 1.25rem',
                  borderRadius: '0.75rem',
                  backgroundColor: page >= totalPages - 1 ? '#f1f5f9' : 'white',
                  color: page >= totalPages - 1 ? '#94a3b8' : '#0f172a',
                  border: '1px solid #e2e8f0',
                  cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (page < totalPages - 1) {
                    e.currentTarget.style.borderColor = '#6366f1';
                    e.currentTarget.style.color = '#6366f1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (page < totalPages - 1) {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.color = '#0f172a';
                  }
                }}
              >
                Trang sau →
              </button>
            </div>
          )}
        </div>

        <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </ManagerLayout>
    </>
  );
};

export default ManagerProducts;
