import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowLeft, Save, Plus, Trash2, Package, Image as ImageIcon, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ManagerLayout from '@/components/manager/ManagerLayout';
import apiService from '@/services/api';
import managerService from '@/services/manager';

interface VariantForm {
  id?: number;
  sku: string;
  price: number;
  comparePrice: number;
  costPrice: number;
  stockQuantity: number;
  color: string;
  storage: string;
  size: string;
  variantImage: string;
}

const EditProduct: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    brand: '',
    category: '',
    shortDescription: '',
    description: '',
    mainImage: '',
    isActive: true,
    metaTitle: '',
    metaDescription: '',
    metaKeywords: ''
  });

  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<VariantForm[]>([]);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await managerService.getById(Number(id));
      if (response.success) {
        const product = response.data;
        setFormData({
          name: product.name,
          slug: product.slug,
          brand: product.brand || '',
          category: product.category || '',
          shortDescription: product.shortDescription || '',
          description: product.description || '',
          mainImage: product.mainImage || '',
          isActive: product.isActive,
          metaTitle: product.metaTitle || '',
          metaDescription: product.metaDescription || '',
          metaKeywords: product.metaKeywords || ''
        });
        setImages(product.images ? Array.from(product.images) : []);
        setVariants(product.variants.map((v: any) => ({
          id: v.id,
          sku: v.sku,
          price: v.price,
          comparePrice: v.comparePrice || 0,
          costPrice: v.costPrice || 0,
          stockQuantity: v.stockQuantity,
          color: v.color || '',
          storage: v.storage || '',
          size: v.size || '',
          variantImage: v.variantImage || ''
        })));
      }
    } catch (error) {
      toast.error('Không thể tải thông tin sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as any;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleAddImage = () => {
    setImages([...images, '']);
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...images];
    newImages[index] = value;
    setImages(newImages);
  };

  const handleAddVariant = () => {
    setVariants([...variants, {
      sku: '',
      price: 0,
      comparePrice: 0,
      costPrice: 0,
      stockQuantity: 0,
      color: '',
      storage: '',
      size: '',
      variantImage: ''
    }]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length > 1) {
      setVariants(variants.filter((_, i) => i !== index));
    } else {
      toast.error('Phải có ít nhất một biến thể');
    }
  };

  const handleVariantChange = (index: number, name: keyof VariantForm, value: any) => {
    const newVariants = [...variants];
    newVariants[index] = {
      ...newVariants[index],
      [name]: value
    };
    setVariants(newVariants);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    if (!formData.name || !formData.slug || !formData.category) {
      toast.error('Vui lòng điền các trường bắt buộc');
      return;
    }

    if (variants.some(v => !v.sku || v.price <= 0)) {
      toast.error('Vui lòng điền đầy đủ SKU và giá cho tất cả biến thể');
      return;
    }

    try {
      setSubmitting(true);
      const productData = {
        ...formData,
        images: images.filter(img => img.trim() !== ''),
        variants: variants.map(v => ({
          ...v,
          comparePrice: v.comparePrice > 0 ? v.comparePrice : null,
          costPrice: v.costPrice > 0 ? v.costPrice : null,
        }))
      };

      const response = await managerService.updateProduct(Number(id), productData);
      if (response.success) {
        toast.success('Đã cập nhật sản phẩm thành công!');
        fetchProduct();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật sản phẩm');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ManagerLayout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <div style={{ 
            width: '3rem', 
            height: '3rem', 
            border: '4px solid #e5e7eb', 
            borderTopColor: '#6366f1',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
        </div>
      </ManagerLayout>
    );
  }

  return (
    <>
      <Head>
        <title>Sửa Sản phẩm | FEAP Manager</title>
      </Head>

      <ManagerLayout>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <Link
              href="/manager/products"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#64748b',
                textDecoration: 'none',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
              Quay lại danh sách
            </Link>
            
            <Link
              href={`/products/${formData.slug}`}
              target="_blank"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#6366f1',
                textDecoration: 'none',
                fontSize: '0.875rem',
                fontWeight: '600'
              }}
            >
              <Eye style={{ width: '1rem', height: '1rem' }} />
              Xem trên shop
            </Link>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <div>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.025em' }}>
                  Chỉnh sửa sản phẩm
                </h1>
                <p style={{ color: '#64748b', marginTop: '0.25rem' }}>ID: #{id} • {formData.name}</p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.625rem',
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#6366f1',
                  color: 'white',
                  borderRadius: '0.75rem',
                  border: 'none',
                  fontWeight: '600',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.4)',
                  opacity: submitting ? 0.7 : 1,
                  transition: 'all 0.2s'
                }}
              >
                <Save style={{ width: '1.25rem', height: '1.25rem' }} />
                {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
              {/* Left Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* Basic Info */}
                <section style={{ backgroundColor: 'white', borderRadius: '1.25rem', padding: '2rem', border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Package style={{ width: '1.25rem', height: '1.25rem', color: '#6366f1' }} />
                    Thông tin cơ bản
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Tên sản phẩm *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.9375rem' }}
                      />
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Slug (URL) *</label>
                      <input
                        type="text"
                        name="slug"
                        value={formData.slug}
                        onChange={handleInputChange}
                        required
                        style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.9375rem', backgroundColor: '#f8fafc' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Thương hiệu</label>
                        <input
                          type="text"
                          name="brand"
                          value={formData.brand}
                          onChange={handleInputChange}
                          style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.9375rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Danh mục *</label>
                        <input
                          type="text"
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          required
                          style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.9375rem' }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Mô tả ngắn</label>
                      <textarea
                        name="shortDescription"
                        value={formData.shortDescription}
                        onChange={handleInputChange}
                        rows={2}
                        style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.9375rem', resize: 'vertical' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Mô tả chi tiết</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows={6}
                        style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.9375rem', resize: 'vertical' }}
                      />
                    </div>
                  </div>
                </section>

                {/* Variants Management */}
                <section style={{ backgroundColor: 'white', borderRadius: '1.25rem', padding: '2rem', border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Package style={{ width: '1.25rem', height: '1.25rem', color: '#6366f1' }} />
                      Biến thể & Kho hàng
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#f1f5f9',
                        color: '#6366f1',
                        border: 'none',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <Plus style={{ width: '1rem', height: '1rem' }} />
                      Thêm biến thể
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {variants.map((variant, index) => (
                      <div key={index} style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '1rem', position: 'relative' }}>
                        {variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(index)}
                            style={{ position: 'absolute', top: '1rem', right: '1rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}
                          >
                            <Trash2 style={{ width: '1rem', height: '1rem' }} />
                          </button>
                        )}
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.25rem', textTransform: 'uppercase' }}>SKU *</label>
                            <input
                              type="text"
                              value={variant.sku}
                              onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
                              required
                              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Giá bán *</label>
                            <input
                              type="number"
                              value={variant.price}
                              onChange={(e) => handleVariantChange(index, 'price', parseFloat(e.target.value))}
                              required
                              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}
                            />
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Màu sắc</label>
                            <input
                              type="text"
                              value={variant.color}
                              onChange={(e) => handleVariantChange(index, 'color', e.target.value)}
                              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Bộ nhớ</label>
                            <input
                              type="text"
                              value={variant.storage}
                              onChange={(e) => handleVariantChange(index, 'storage', e.target.value)}
                              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Kho hàng *</label>
                            <input
                              type="number"
                              value={variant.stockQuantity}
                              onChange={(e) => handleVariantChange(index, 'stockQuantity', parseInt(e.target.value))}
                              required
                              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* Images */}
                <section style={{ backgroundColor: 'white', borderRadius: '1.25rem', padding: '2rem', border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ImageIcon style={{ width: '1.25rem', height: '1.25rem', color: '#6366f1' }} />
                    Hình ảnh
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Ảnh chính (URL)</label>
                      <input
                        type="text"
                        name="mainImage"
                        value={formData.mainImage}
                        onChange={handleInputChange}
                        style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>
                        Ảnh bổ sung
                        <button
                          type="button"
                          onClick={handleAddImage}
                          disabled={images.length >= 5}
                          style={{ color: '#6366f1', background: 'none', border: 'none', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer', opacity: images.length >= 5 ? 0.5 : 1 }}
                        >
                          + Thêm ảnh
                        </button>
                      </label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {images.map((img, idx) => (
                          <div key={idx} style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                              type="text"
                              value={img}
                              onChange={(e) => handleImageChange(idx, e.target.value)}
                              style={{ flex: 1, padding: '0.625rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.8125rem' }}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              style={{ color: '#64748b', background: 'none', border: 'none', cursor: 'pointer' }}
                            >
                              <Trash2 style={{ width: '1rem', height: '1rem' }} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Settings */}
                <section style={{ backgroundColor: 'white', borderRadius: '1.25rem', padding: '2rem', border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '1.5rem' }}>Thiết lập</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <input
                      type="checkbox"
                      id="isActive"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                      style={{ width: '1.25rem', height: '1.25rem', accentColor: '#6366f1' }}
                    />
                    <label htmlFor="isActive" style={{ fontSize: '0.9375rem', fontWeight: '600', color: '#334155' }}>Hiển thị ngoài cửa hàng</label>
                  </div>
                </section>

                {/* SEO */}
                <section style={{ backgroundColor: '#f8fafc', borderRadius: '1.25rem', padding: '2rem', border: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#475569', marginBottom: '1.25rem' }}>Tối ưu SEO</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.25rem' }}>Tiêu đề trang</label>
                      <input
                        type="text"
                        name="metaTitle"
                        value={formData.metaTitle}
                        onChange={handleInputChange}
                        style={{ width: '100%', padding: '0.625rem', borderRadius: '0.75rem', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#64748b', marginBottom: '0.25rem' }}>Mô tả SEO</label>
                      <textarea
                        name="metaDescription"
                        value={formData.metaDescription}
                        onChange={handleInputChange}
                        rows={3}
                        style={{ width: '100%', padding: '0.625rem', borderRadius: '0.75rem', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
                      />
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </form>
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

export default EditProduct;
