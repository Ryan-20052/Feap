import React, { useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import { ArrowRight, Star, Shield, Truck, Headphones } from 'lucide-react';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Loading, { ProductListSkeleton } from '@/components/common/Loading';
import { useAuthStore } from '@/store/authStore';
import { productService } from '@/services/products';
import { formatPrice, getImagePlaceholder, getSafeImageUrl } from '@/utils/helpers';
import { Product } from '@/types';

const HomePage: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const { data: featuredProducts, isLoading } = useQuery(
    'featured-products',
    () => productService.getFeaturedProducts(8),
    {
      select: (data) => data.data || [],
    }
  );

  useEffect(() => {
    if (isHydrated && isAuthenticated && user) {
      if (user.roles?.some(role => role.name === 'ROLE_ADMIN')) {
        router.push('/admin');
      }
    }
  }, [isHydrated, isAuthenticated, user, router]);

  const features = [
    {
      icon: Shield,
      title: 'Bảo hành chính hãng',
      description: 'Tất cả sản phẩm đều có bảo hành chính hãng từ nhà sản xuất',
    },
    {
      icon: Truck,
      title: 'Giao hàng nhanh',
      description: 'Giao hàng trong 24h tại TP.HCM và 2-3 ngày toàn quốc',
    },
    {
      icon: Headphones,
      title: 'Hỗ trợ 24/7',
      description: 'Đội ngũ tư vấn chuyên nghiệp sẵn sàng hỗ trợ bạn mọi lúc',
    },
  ];

  const categories = [
    {
      name: 'Smartphones',
      image: getImagePlaceholder(300, 200),
      href: '/products?category=Smartphones',
    },
    {
      name: 'Laptops',
      image: getImagePlaceholder(300, 200),
      href: '/products?category=Laptops',
    },
    {
      name: 'Tablets',
      image: getImagePlaceholder(300, 200),
      href: '/products?category=Tablets',
    },
    {
      name: 'Accessories',
      image: getImagePlaceholder(300, 200),
      href: '/products?category=Accessories',
    },
  ];

  return (
    <>
      <Head>
        <title>FEAP - Fast and Cheap | Cửa hàng công nghệ hàng đầu</title>
        <meta
          name="description"
          content="FEAP - Nền tảng thương mại điện tử hàng đầu chuyên cung cấp các sản phẩm công nghệ chất lượng cao với giá cả phải chăng. Mua sắm smartphone, laptop, tablet và phụ kiện công nghệ."
        />
        <meta
          name="keywords"
          content="FEAP, smartphone, laptop, tablet, công nghệ, điện thoại, máy tính, phụ kiện"
        />
        <meta property="og:title" content="FEAP - Fast and Cheap" />
        <meta
          property="og:description"
          content="Cửa hàng công nghệ hàng đầu với sản phẩm chất lượng và giá cả phải chăng"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={process.env.NEXT_PUBLIC_SITE_URL} />
      </Head>

      <Header />

      <main>
        {/* Hero Section */}
        <section style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #3f84f3ff 0%, #025ed6ff 100%)',
          color: 'white',
          padding: '5rem 0'
        }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '3rem',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h1 style={{
                  fontSize: 'clamp(2rem, 5vw, 4rem)',
                  fontWeight: 'bold',
                  lineHeight: '1.2',
                  margin: 0
                }}>
                  Fast & Cheap
                  <span style={{
                    display: 'block',
                    fontSize: 'clamp(1.2rem, 3vw, 2rem)',
                    fontWeight: 'normal',
                    marginTop: '0.5rem',
                    opacity: 0.9
                  }}>
                    Công nghệ trong tầm tay
                  </span>
                </h1>
                <p style={{
                  fontSize: 'clamp(1rem, 2vw, 1.25rem)',
                  opacity: 0.9,
                  lineHeight: '1.6',
                  margin: 0
                }}>
                  Khám phá bộ sưu tập sản phẩm công nghệ hàng đầu với giá cả phải chăng. 
                  Chất lượng cao, giao hàng nhanh, bảo hành chính hãng.
                </p>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem'
                }}>
                  <Link
                    href="/products"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.75rem 1.5rem',
                      backgroundColor: 'white',
                      color: '#2563eb',
                      fontSize: '1rem',
                      fontWeight: '500',
                      borderRadius: '0.5rem',
                      textDecoration: 'none',
                      transition: 'background-color 0.2s',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Mua sắm ngay
                    <ArrowRight style={{ marginLeft: '0.5rem', width: '1.25rem', height: '1.25rem' }} />
                  </Link>
                  <Link
                    href="/about"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.75rem 1.5rem',
                      backgroundColor: 'transparent',
                      color: 'white',
                      fontSize: '1rem',
                      fontWeight: '500',
                      borderRadius: '0.5rem',
                      textDecoration: 'none',
                      border: '1px solid white',
                      transition: 'all 0.2s'
                    }}
                  >
                    Tìm hiểu thêm
                  </Link>
                </div>
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'relative', zIndex: 10 }}>
                  <Image
                    src={getSafeImageUrl('', 600, 400)}
                    alt="FEAP Hero"
                    width={600}
                    height={400}
                    priority
                    style={{
                      borderRadius: '0.5rem',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                      width: '100%',
                      height: 'auto'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section style={{ padding: '4rem 0', backgroundColor: 'white' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2 style={{
                fontSize: '1.875rem',
                fontWeight: 'bold',
                color: '#111827',
                marginBottom: '1rem'
              }}>
                Tại sao chọn FEAP?
              </h2>
              <p style={{
                fontSize: '1.125rem',
                color: '#6b7280',
                maxWidth: '32rem',
                margin: '0 auto'
              }}>
                Chúng tôi cam kết mang đến trải nghiệm mua sắm tốt nhất với những ưu điểm vượt trội
              </p>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '2rem'
            }}>
              {features.map((feature, index) => (
                <div
                  key={index}
                  style={{
                    textAlign: 'center',
                    padding: '1.5rem',
                    borderRadius: '0.5rem',
                    transition: 'box-shadow 0.2s'
                  }}
                >
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '4rem',
                    height: '4rem',
                    backgroundColor: '#dbeafe',
                    borderRadius: '50%',
                    marginBottom: '1rem'
                  }}>
                    <feature.icon style={{ width: '2rem', height: '2rem', color: '#2563eb' }} />
                  </div>
                  <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '0.5rem'
                  }}>
                    {feature.title}
                  </h3>
                  <p style={{ color: '#6b7280' }}>{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section style={{ padding: '4rem 0', backgroundColor: '#f9fafb' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2 style={{
                fontSize: '1.875rem',
                fontWeight: 'bold',
                color: '#111827',
                marginBottom: '1rem'
              }}>
                Danh mục sản phẩm
              </h2>
              <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
                Khám phá các danh mục sản phẩm đa dạng của chúng tôi
              </p>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.5rem'
            }}>
              {categories.map((category, index) => (
                <Link
                  key={index}
                  href={category.href}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: '0.5rem',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    textDecoration: 'none',
                    display: 'block',
                    transition: 'box-shadow 0.2s'
                  }}
                >
                  <div style={{ aspectRatio: '3/2' }}>
                    <Image
                      src={category.image}
                      alt={category.name}
                      width={300}
                      height={200}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.3s'
                      }}
                    />
                  </div>
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                    transition: 'background-color 0.3s'
                  }}></div>
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <h3 style={{
                      color: 'white',
                      fontSize: '1.25rem',
                      fontWeight: '600',
                      textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                    }}>
                      {category.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products Section */}
        <section style={{ padding: '4rem 0', backgroundColor: 'white' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '3rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <h2 style={{
                  fontSize: '1.875rem',
                  fontWeight: 'bold',
                  color: '#111827',
                  marginBottom: '1rem'
                }}>
                  Sản phẩm nổi bật
                </h2>
                <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
                  Những sản phẩm được yêu thích nhất tại FEAP
                </p>
              </div>
              <Link
                href="/products"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.5rem 1rem',
                  backgroundColor: 'transparent',
                  color: '#2563eb',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  borderRadius: '0.375rem',
                  textDecoration: 'none',
                  border: '1px solid #2563eb',
                  transition: 'all 0.2s'
                }}
              >
                Xem tất cả
                <ArrowRight style={{ marginLeft: '0.5rem', width: '1rem', height: '1rem' }} />
              </Link>
            </div>

            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div style={{
                  width: '2rem',
                  height: '2rem',
                  border: '2px solid #f3f3f3',
                  borderTop: '2px solid #2563eb',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  margin: '0 auto'
                }}></div>
                <p style={{ marginTop: '1rem', color: '#6b7280' }}>Đang tải sản phẩm...</p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1.5rem'
              }}>
                {featuredProducts?.map((product: Product) => (
                  <div key={product.id} style={{
                    backgroundColor: 'white',
                    borderRadius: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    padding: '1rem',
                    transition: 'box-shadow 0.2s'
                  }}>
                    <Link href={`/products/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <div style={{ position: 'relative', marginBottom: '1rem' }}>
                        <Image
                          src={getSafeImageUrl(product.mainImage || '', 300, 300)}
                          alt={product.name}
                          width={300}
                          height={300}
                          style={{
                            width: '100%',
                            height: '12rem',
                            objectFit: 'cover',
                            borderRadius: '0.5rem'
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
                            fontSize: '0.875rem',
                            fontWeight: '500'
                          }}>
                            Sale
                          </span>
                        )}
                      </div>
                      <h3 style={{
                        fontWeight: '600',
                        fontSize: '1.125rem',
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
                        marginBottom: '0.75rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {product.shortDescription}
                      </p>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{
                            fontSize: '1.25rem',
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
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link href="/products" style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.75rem 1.5rem',
                backgroundColor: '#2563eb',
                color: 'white',
                fontSize: '0.875rem',
                fontWeight: '500',
                borderRadius: '0.375rem',
                textDecoration: 'none',
                transition: 'background-color 0.2s'
              }}>
                Xem tất cả sản phẩm
              </Link>
            </div>
          </div>
        </section>

        {/* Newsletter Section */}
        <section style={{
          padding: '4rem 0',
          backgroundColor: '#111827',
          color: 'white'
        }}>
          <div style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 1rem',
            textAlign: 'center'
          }}>
            <h2 style={{
              fontSize: '1.875rem',
              fontWeight: 'bold',
              marginBottom: '1rem'
            }}>
              Đăng ký nhận tin tức mới nhất
            </h2>
            <p style={{
              fontSize: '1.125rem',
              color: '#d1d5db',
              marginBottom: '2rem',
              maxWidth: '32rem',
              margin: '0 auto 2rem'
            }}>
              Nhận thông tin về sản phẩm mới, khuyến mãi đặc biệt và các tin tức công nghệ hàng đầu
            </p>
            <form style={{
              maxWidth: '28rem',
              margin: '0 auto',
              display: 'flex',
              gap: '1rem',
              flexWrap: 'wrap'
            }}>
              <input
                type="email"
                placeholder="Nhập email của bạn"
                style={{
                  flex: 1,
                  minWidth: '200px',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.5rem',
                  color: '#111827',
                  border: 'none',
                  fontSize: '1rem'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  borderRadius: '0.375rem',
                  border: 'none',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background-color 0.2s'
                }}
              >
                Đăng ký
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
      
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default HomePage;