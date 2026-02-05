import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { Search, Filter, Grid, List, Star, ChevronDown, X } from 'lucide-react';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { formatPrice, getImagePlaceholder, getSafeImageUrl } from '@/utils/helpers';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from 'react-query';
import { productService } from '@/services/products';
import { Product } from '@/types';

const ProductsPage: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  
  useEffect(() => {
    if (isHydrated && isAuthenticated && user) {
      if (user.roles?.some(role => role.name === 'ROLE_ADMIN')) {
        router.push('/admin');
      }
    }
  }, [isHydrated, isAuthenticated, user, router]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000000]);

  // Get query params
  useEffect(() => {
    const { category, brand, search, sort } = router.query;
    if (category) setSelectedCategory(category as string);
    if (brand) setSelectedBrand(brand as string);
    if (search) setSearchTerm(search as string);
    if (sort) setSortBy(sort as string);
  }, [router.query]);

  // Fetch categories and brands
  const { data: categoriesResponse } = useQuery('categories', productService.getCategories);
  const { data: brandsResponse } = useQuery('brands', productService.getBrands);
  
  const categories = categoriesResponse?.data || [];
  const brands = brandsResponse?.data || [];

  // Fetch products with filters
  const { data: productsData, isLoading } = useQuery(
    ['products', { searchTerm, selectedCategory, selectedBrand, sortBy }],
    () => productService.getProducts({
      search: searchTerm,
      category: selectedCategory,
      brand: selectedBrand,
      sort: sortBy,
      size: 20
    }),
    {
      keepPreviousData: true
    }
  );

  const products = productsData?.data?.products || [];
  const totalProducts = productsData?.data?.total || 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateURL();
  };

  const updateURL = () => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedBrand) params.set('brand', selectedBrand);
    if (sortBy !== 'name') params.set('sort', sortBy);
    
    router.push(`/products?${params.toString()}`, undefined, { shallow: true });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedBrand('');
    setSortBy('name');
    setPriceRange([0, 100000000]);
    router.push('/products', undefined, { shallow: true });
  };

  const hasActiveFilters = searchTerm || selectedCategory || selectedBrand || 
    priceRange[0] > 0 || priceRange[1] < 100000000;

  const sortOptions = [
    { value: 'name', label: 'Tên A-Z' },
    { value: 'price_asc', label: 'Giá thấp đến cao' },
    { value: 'price_desc', label: 'Giá cao đến thấp' },
    { value: 'newest', label: 'Mới nhất' },
    { value: 'popular', label: 'Phổ biến nhất' }
  ];

  return (
    <>
      <Head>
        <title>Sản phẩm | FEAP - Fast and Cheap</title>
        <meta name="description" content="Khám phá bộ sưu tập sản phẩm công nghệ đa dạng tại FEAP với giá cả phải chăng" />
      </Head>

      <Header />

      <main style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Breadcrumb */}
        <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Trang chủ</Link>
              <span style={{ color: '#d1d5db' }}>/</span>
              <span style={{ color: '#111827', fontWeight: '500' }}>Sản phẩm</span>
            </nav>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          {/* Header Section */}
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
              Sản phẩm
            </h1>
            <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>
              Khám phá bộ sưu tập sản phẩm công nghệ đa dạng với chất lượng cao
            </p>
          </div>

          {/* Search and Filters */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '0.5rem', 
            padding: '1.5rem', 
            marginBottom: '2rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} style={{ marginBottom: '1.5rem' }}>
              <div style={{ position: 'relative' }}>
                <Search style={{ 
                  position: 'absolute', 
                  left: '1rem', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  width: '1.25rem', 
                  height: '1.25rem', 
                  color: '#9ca3af' 
                }} />
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem 0.75rem 3rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    position: 'absolute',
                    right: '0.5rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    padding: '0.5rem 1rem',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    cursor: 'pointer'
                  }}
                >
                  Tìm kiếm
                </button>
              </div>
            </form>

            {/* Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#f3f4f6',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                cursor: 'pointer',
                marginBottom: showFilters ? '1.5rem' : '0'
              }}
            >
              <Filter style={{ width: '1rem', height: '1rem' }} />
              Bộ lọc ({hasActiveFilters ? 'Có' : 'Không'})
              <ChevronDown style={{ 
                width: '1rem', 
                height: '1rem',
                transform: showFilters ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s'
              }} />
            </button>

            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div style={{ 
                display: 'flex', 
                flexWrap: 'wrap', 
                gap: '0.5rem', 
                marginBottom: '1rem' 
              }}>
                {searchTerm && (
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    backgroundColor: '#eff6ff',
                    color: '#1e40af',
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem'
                  }}>
                    Tìm kiếm: "{searchTerm}"
                    <X 
                      style={{ width: '0.75rem', height: '0.75rem', cursor: 'pointer' }}
                      onClick={() => setSearchTerm('')}
                    />
                  </span>
                )}
                {selectedCategory && (
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    backgroundColor: '#f0fdf4',
                    color: '#166534',
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem'
                  }}>
                    Danh mục: {selectedCategory}
                    <X 
                      style={{ width: '0.75rem', height: '0.75rem', cursor: 'pointer' }}
                      onClick={() => setSelectedCategory('')}
                    />
                  </span>
                )}
                {selectedBrand && (
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    backgroundColor: '#fef3c7',
                    color: '#92400e',
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem'
                  }}>
                    Thương hiệu: {selectedBrand}
                    <X 
                      style={{ width: '0.75rem', height: '0.75rem', cursor: 'pointer' }}
                      onClick={() => setSelectedBrand('')}
                    />
                  </span>
                )}
                <button
                  onClick={clearFilters}
                  style={{
                    padding: '0.25rem 0.5rem',
                    backgroundColor: '#fee2e2',
                    color: '#dc2626',
                    border: 'none',
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  Xóa tất cả
                </button>
              </div>
            )}

            {/* Filters */}
            {showFilters && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                padding: '1rem',
                backgroundColor: '#f9fafb',
                borderRadius: '0.5rem'
              }}>
                {/* Category Filter */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Danh mục
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="">Tất cả danh mục</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Brand Filter */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Thương hiệu
                  </label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="">Tất cả thương hiệu</option>
                    {brands.map(brand => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                </div>

                {/* Sort Filter */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                    Sắp xếp
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* View Mode and Results */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              Hiển thị {products.length} trên {totalProducts} sản phẩm
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Xem:</span>
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  padding: '0.5rem',
                  backgroundColor: viewMode === 'grid' ? '#2563eb' : '#f3f4f6',
                  color: viewMode === 'grid' ? 'white' : '#6b7280',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer'
                }}
              >
                <Grid style={{ width: '1rem', height: '1rem' }} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                style={{
                  padding: '0.5rem',
                  backgroundColor: viewMode === 'list' ? '#2563eb' : '#f3f4f6',
                  color: viewMode === 'list' ? 'white' : '#6b7280',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer'
                }}
              >
                <List style={{ width: '1rem', height: '1rem' }} />
              </button>
            </div>
          </div>

          {/* Products Grid/List */}
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '4rem 0' }}>
              <div style={{ 
                width: '3rem', height: '3rem', border: '4px solid #f3f3f3', borderTopColor: '#2563eb', 
                borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' 
              }} />
              <p style={{ color: '#6b7280' }}>Đang tải sản phẩm...</p>
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0' }}>
              <p style={{ fontSize: '1.125rem', color: '#6b7280', marginBottom: '1rem' }}>
                Không tìm thấy sản phẩm nào
              </p>
              <button
                onClick={clearFilters}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: viewMode === 'grid' 
                ? 'repeat(auto-fill, minmax(280px, 1fr))' 
                : '1fr',
              gap: '1.5rem'
            }}>
              {products.map((product: Product) => (
                <div key={product.id} style={{
                  backgroundColor: 'white',
                  borderRadius: '0.5rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                  overflow: 'hidden',
                  transition: 'box-shadow 0.2s',
                  display: viewMode === 'list' ? 'flex' : 'block'
                }}>
                  <Link href={`/products/${product.slug}`} style={{ 
                    textDecoration: 'none', 
                    color: 'inherit',
                    display: viewMode === 'list' ? 'flex' : 'block',
                    width: '100%'
                  }}>
                    <div style={{ 
                      position: 'relative',
                      width: viewMode === 'list' ? '200px' : '100%',
                      flexShrink: 0
                    }}>
                      <Image
                        src={getSafeImageUrl(product.mainImage || '', 300, 300)}
                        alt={product.name}
                        width={300}
                        height={300}
                        style={{
                          width: '100%',
                          height: viewMode === 'list' ? '150px' : '200px',
                          objectFit: 'cover'
                        }}
                      />
                      {product.variants?.[0]?.comparePrice && (
                        <span style={{
                          position: 'absolute',
                          top: '0.5rem',
                          right: '0.5rem',
                          backgroundColor: '#ef4444',
                          color: 'white',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '0.25rem',
                          fontSize: '0.75rem',
                          fontWeight: '500'
                        }}>
                          Sale
                        </span>
                      )}
                    </div>
                    
                    <div style={{ 
                      padding: '1rem',
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}>
                      <div>
                        <h3 style={{
                          fontWeight: '600',
                          fontSize: viewMode === 'list' ? '1.25rem' : '1.125rem',
                          marginBottom: '0.5rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {product.name}
                        </h3>
                        
                        <p style={{
                          color: '#6b7280',
                          fontSize: '0.875rem',
                          marginBottom: '1rem',
                          display: '-webkit-box',
                          WebkitLineClamp: viewMode === 'list' ? 3 : 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {product.shortDescription}
                        </p>
                      </div>
                      
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 'auto'
                      }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{
                            fontSize: viewMode === 'list' ? '1.5rem' : '1.25rem',
                            fontWeight: 'bold',
                            color: '#2563eb'
                          }}>
                            {formatPrice(product.variants?.[0]?.price || 0)}
                          </span>
                          {product.variants?.[0]?.comparePrice && (
                            <span style={{
                              fontSize: '0.875rem',
                              color: '#6b7280',
                              textDecoration: 'line-through'
                            }}>
                              {formatPrice(product.variants[0].comparePrice)}
                            </span>
                          )}
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Star style={{
                              width: '1rem',
                              height: '1rem',
                              color: '#fbbf24',
                              fill: 'currentColor'
                            }} />
                            <span style={{
                              fontSize: '0.875rem',
                              color: '#6b7280',
                              marginLeft: '0.25rem'
                            }}>
                              4.8
                            </span>
                          </div>
                          
                          <span style={{
                            fontSize: '0.75rem',
                            color: '#6b7280',
                            backgroundColor: '#f3f4f6',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '0.25rem'
                          }}>
                            {product.brand}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default ProductsPage;