import { Product } from '@/types';

export const mockProducts: Product[] = [
  // SMARTPHONES
  {
    id: 1,
    name: 'iPhone 15 Pro Max',
    slug: 'iphone-15-pro-max',
    description: 'The most advanced iPhone ever with titanium design, A17 Pro chip, and professional camera system.',
    shortDescription: 'Latest iPhone with titanium design and A17 Pro chip',
    mainImage: '/images/iphone-15-pro-max.jpg',
    images: ['/images/iphone-15-pro-max-1.jpg', '/images/iphone-15-pro-max-2.jpg'],
    brand: 'Apple',
    category: 'Smartphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 1,
        sku: 'IP15PM-256-NT',
        price: 29990000,
        comparePrice: 32990000,
        costPrice: 25000000,
        color: 'Natural Titanium',
        storage: '256GB',
        stockQuantity: 50,
        reservedQuantity: 0,
        variantImage: '/images/iphone-15-pro-max-natural.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    name: 'Samsung Galaxy S24 Ultra',
    slug: 'samsung-galaxy-s24-ultra',
    description: 'Premium Android flagship with S Pen, advanced AI features, and exceptional camera capabilities.',
    shortDescription: 'Samsung flagship with S Pen and AI features',
    mainImage: '/images/galaxy-s24-ultra.jpg',
    images: ['/images/galaxy-s24-ultra-1.jpg', '/images/galaxy-s24-ultra-2.jpg'],
    brand: 'Samsung',
    category: 'Smartphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 2,
        sku: 'GS24U-256-TG',
        price: 26990000,
        comparePrice: 29990000,
        costPrice: 22000000,
        color: 'Titanium Gray',
        storage: '256GB',
        stockQuantity: 40,
        reservedQuantity: 0,
        variantImage: '/images/galaxy-s24-ultra-gray.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 3,
    name: 'iPhone 14 Pro',
    slug: 'iphone-14-pro',
    description: 'iPhone 14 Pro with Dynamic Island, A16 Bionic chip, and Pro camera system with 48MP main camera.',
    shortDescription: 'iPhone 14 Pro with Dynamic Island and 48MP camera',
    mainImage: '/images/iphone-14-pro.jpg',
    images: ['/images/iphone-14-pro-1.jpg', '/images/iphone-14-pro-2.jpg'],
    brand: 'Apple',
    category: 'Smartphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 3,
        sku: 'IP14P-128-DB',
        price: 24990000,
        comparePrice: 27990000,
        costPrice: 20000000,
        color: 'Deep Blue',
        storage: '128GB',
        stockQuantity: 30,
        reservedQuantity: 0,
        variantImage: '/images/iphone-14-pro-blue.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 4,
    name: 'Samsung Galaxy A54 5G',
    slug: 'samsung-galaxy-a54-5g',
    description: 'Mid-range Samsung phone with excellent camera, long battery life, and 5G connectivity.',
    shortDescription: 'Samsung A54 with 5G and great camera',
    mainImage: '/images/galaxy-a54.jpg',
    images: ['/images/galaxy-a54-1.jpg', '/images/galaxy-a54-2.jpg'],
    brand: 'Samsung',
    category: 'Smartphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 4,
        sku: 'GA54-128-AW',
        price: 9990000,
        comparePrice: 11990000,
        costPrice: 8000000,
        color: 'Awesome White',
        storage: '128GB',
        stockQuantity: 50,
        reservedQuantity: 0,
        variantImage: '/images/galaxy-a54-white.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 5,
    name: 'Xiaomi 13 Pro',
    slug: 'xiaomi-13-pro',
    description: 'Flagship Xiaomi phone with Snapdragon 8 Gen 2, Leica cameras, and fast charging technology.',
    shortDescription: 'Xiaomi flagship with Leica cameras',
    mainImage: '/images/xiaomi-13-pro.jpg',
    images: ['/images/xiaomi-13-pro-1.jpg', '/images/xiaomi-13-pro-2.jpg'],
    brand: 'Xiaomi',
    category: 'Smartphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 5,
        sku: 'X13P-256-CB',
        price: 19990000,
        comparePrice: 22990000,
        costPrice: 16000000,
        color: 'Ceramic Black',
        storage: '256GB',
        stockQuantity: 25,
        reservedQuantity: 0,
        variantImage: '/images/xiaomi-13-pro-black.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 6,
    name: 'OPPO Find X6 Pro',
    slug: 'oppo-find-x6-pro',
    description: 'Premium OPPO flagship with Hasselblad cameras, fast charging, and elegant design.',
    shortDescription: 'OPPO flagship with Hasselblad cameras',
    mainImage: '/images/oppo-find-x6-pro.jpg',
    images: ['/images/oppo-find-x6-pro-1.jpg', '/images/oppo-find-x6-pro-2.jpg'],
    brand: 'OPPO',
    category: 'Smartphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 6,
        sku: 'OFX6P-256-DB',
        price: 22990000,
        comparePrice: 25990000,
        costPrice: 18000000,
        color: 'Desert Brown',
        storage: '256GB',
        stockQuantity: 20,
        reservedQuantity: 0,
        variantImage: '/images/oppo-find-x6-brown.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },

  // LAPTOPS
  {
    id: 7,
    name: 'MacBook Pro 16-inch M3',
    slug: 'macbook-pro-16-m3',
    description: 'Professional laptop with M3 chip, stunning Liquid Retina XDR display, and all-day battery life.',
    shortDescription: 'MacBook Pro with M3 chip for professionals',
    mainImage: '/images/macbook-pro-16-m3.jpg',
    images: ['/images/macbook-pro-16-1.jpg', '/images/macbook-pro-16-2.jpg'],
    brand: 'Apple',
    category: 'Laptops',
    status: 'ACTIVE',
    variants: [
      {
        id: 7,
        sku: 'MBP16M3-512-SG',
        price: 59990000,
        comparePrice: 64990000,
        costPrice: 50000000,
        color: 'Space Gray',
        storage: '512GB',
        stockQuantity: 20,
        reservedQuantity: 0,
        variantImage: '/images/macbook-pro-16-space-gray.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 8,
    name: 'MacBook Air 15-inch M2',
    slug: 'macbook-air-15-m2',
    description: 'Thin and light MacBook Air with M2 chip, perfect for everyday tasks and portability.',
    shortDescription: 'MacBook Air 15-inch with M2 chip',
    mainImage: '/images/macbook-air-15-m2.jpg',
    images: ['/images/macbook-air-15-1.jpg', '/images/macbook-air-15-2.jpg'],
    brand: 'Apple',
    category: 'Laptops',
    status: 'ACTIVE',
    variants: [
      {
        id: 8,
        sku: 'MBA15M2-256-MN',
        price: 32990000,
        comparePrice: 35990000,
        costPrice: 28000000,
        color: 'Midnight',
        storage: '256GB',
        stockQuantity: 25,
        reservedQuantity: 0,
        variantImage: '/images/macbook-air-15-midnight.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 9,
    name: 'Dell XPS 13 Plus',
    slug: 'dell-xps-13-plus',
    description: 'Premium Windows laptop with 12th Gen Intel Core processors and stunning InfinityEdge display.',
    shortDescription: 'Dell XPS 13 Plus with Intel 12th Gen',
    mainImage: '/images/dell-xps-13-plus.jpg',
    images: ['/images/dell-xps-13-plus-1.jpg', '/images/dell-xps-13-plus-2.jpg'],
    brand: 'Dell',
    category: 'Laptops',
    status: 'ACTIVE',
    variants: [
      {
        id: 9,
        sku: 'DXP13P-512-PT',
        price: 42990000,
        comparePrice: 45990000,
        costPrice: 36000000,
        color: 'Platinum',
        storage: '512GB',
        stockQuantity: 18,
        reservedQuantity: 0,
        variantImage: '/images/dell-xps-13-platinum.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 10,
    name: 'HP Spectre x360 14',
    slug: 'hp-spectre-x360-14',
    description: '2-in-1 convertible laptop with OLED display, Intel Evo platform, and premium build quality.',
    shortDescription: 'HP Spectre x360 with OLED display',
    mainImage: '/images/hp-spectre-x360-14.jpg',
    images: ['/images/hp-spectre-x360-1.jpg', '/images/hp-spectre-x360-2.jpg'],
    brand: 'HP',
    category: 'Laptops',
    status: 'ACTIVE',
    variants: [
      {
        id: 10,
        sku: 'HSX360-512-NB',
        price: 38990000,
        comparePrice: 41990000,
        costPrice: 33000000,
        color: 'Nightfall Black',
        storage: '512GB',
        stockQuantity: 20,
        reservedQuantity: 0,
        variantImage: '/images/hp-spectre-black.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 11,
    name: 'Lenovo ThinkPad X1 Carbon',
    slug: 'lenovo-thinkpad-x1-carbon',
    description: 'Business laptop with legendary ThinkPad keyboard, robust security, and lightweight design.',
    shortDescription: 'ThinkPad X1 Carbon for business',
    mainImage: '/images/thinkpad-x1-carbon.jpg',
    images: ['/images/thinkpad-x1-carbon-1.jpg', '/images/thinkpad-x1-carbon-2.jpg'],
    brand: 'Lenovo',
    category: 'Laptops',
    status: 'ACTIVE',
    variants: [
      {
        id: 11,
        sku: 'LTX1C-512-BK',
        price: 45990000,
        comparePrice: 48990000,
        costPrice: 39000000,
        color: 'Black',
        storage: '512GB',
        stockQuantity: 22,
        reservedQuantity: 0,
        variantImage: '/images/thinkpad-x1-black.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 12,
    name: 'ASUS ROG Zephyrus G14',
    slug: 'asus-rog-zephyrus-g14',
    description: 'Gaming laptop with AMD Ryzen 9, RTX 4070, and AniMe Matrix LED display on the lid.',
    shortDescription: 'ASUS ROG gaming laptop with RTX 4070',
    mainImage: '/images/asus-rog-g14.jpg',
    images: ['/images/asus-rog-g14-1.jpg', '/images/asus-rog-g14-2.jpg'],
    brand: 'ASUS',
    category: 'Laptops',
    status: 'ACTIVE',
    variants: [
      {
        id: 12,
        sku: 'AROG14-512-EC',
        price: 39990000,
        comparePrice: 42990000,
        costPrice: 34000000,
        color: 'Eclipse Gray',
        storage: '512GB',
        stockQuantity: 18,
        reservedQuantity: 0,
        variantImage: '/images/asus-rog-g14-gray.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },

  // TABLETS
  {
    id: 13,
    name: 'iPad Pro 12.9-inch M2',
    slug: 'ipad-pro-12-9-m2',
    description: 'Most advanced iPad with M2 chip, Liquid Retina XDR display, and Apple Pencil support.',
    shortDescription: 'iPad Pro with M2 chip and XDR display',
    mainImage: '/images/ipad-pro-12-9-m2.jpg',
    images: ['/images/ipad-pro-12-9-1.jpg', '/images/ipad-pro-12-9-2.jpg'],
    brand: 'Apple',
    category: 'Tablets',
    status: 'ACTIVE',
    variants: [
      {
        id: 13,
        sku: 'IPP129M2-128-SG',
        price: 26990000,
        comparePrice: 29990000,
        costPrice: 22000000,
        color: 'Space Gray',
        storage: '128GB',
        stockQuantity: 25,
        reservedQuantity: 0,
        variantImage: '/images/ipad-pro-12-space-gray.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 14,
    name: 'iPad Air 5th Gen',
    slug: 'ipad-air-5th-gen',
    description: 'Versatile iPad with M1 chip, perfect balance of performance and portability.',
    shortDescription: 'iPad Air with M1 chip',
    mainImage: '/images/ipad-air-5th.jpg',
    images: ['/images/ipad-air-5-1.jpg', '/images/ipad-air-5-2.jpg'],
    brand: 'Apple',
    category: 'Tablets',
    status: 'ACTIVE',
    variants: [
      {
        id: 14,
        sku: 'IPA5-64-SG',
        price: 14990000,
        comparePrice: 16990000,
        costPrice: 12000000,
        color: 'Space Gray',
        storage: '64GB',
        stockQuantity: 30,
        reservedQuantity: 0,
        variantImage: '/images/ipad-air-5-space-gray.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 15,
    name: 'Samsung Galaxy Tab S9 Ultra',
    slug: 'samsung-galaxy-tab-s9-ultra',
    description: 'Premium Android tablet with S Pen, large AMOLED display, and desktop-class performance.',
    shortDescription: 'Samsung Galaxy Tab S9 Ultra with S Pen',
    mainImage: '/images/galaxy-tab-s9-ultra.jpg',
    images: ['/images/galaxy-tab-s9-ultra-1.jpg', '/images/galaxy-tab-s9-ultra-2.jpg'],
    brand: 'Samsung',
    category: 'Tablets',
    status: 'ACTIVE',
    variants: [
      {
        id: 15,
        sku: 'GTS9U-256-BG',
        price: 28990000,
        comparePrice: 31990000,
        costPrice: 24000000,
        color: 'Beige',
        storage: '256GB',
        stockQuantity: 20,
        reservedQuantity: 0,
        variantImage: '/images/galaxy-tab-s9-beige.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 16,
    name: 'Microsoft Surface Pro 9',
    slug: 'microsoft-surface-pro-9',
    description: '2-in-1 tablet with laptop performance, detachable keyboard, and Surface Pen support.',
    shortDescription: 'Surface Pro 9 2-in-1 tablet',
    mainImage: '/images/surface-pro-9.jpg',
    images: ['/images/surface-pro-9-1.jpg', '/images/surface-pro-9-2.jpg'],
    brand: 'Microsoft',
    category: 'Tablets',
    status: 'ACTIVE',
    variants: [
      {
        id: 16,
        sku: 'MSP9-256-PT',
        price: 24990000,
        comparePrice: 27990000,
        costPrice: 20000000,
        color: 'Platinum',
        storage: '256GB',
        stockQuantity: 22,
        reservedQuantity: 0,
        variantImage: '/images/surface-pro-9-platinum.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },

  // HEADPHONES
  {
    id: 17,
    name: 'AirPods Pro 2nd Gen',
    slug: 'airpods-pro-2nd-gen',
    description: 'Premium wireless earbuds with Active Noise Cancellation, Spatial Audio, and MagSafe charging.',
    shortDescription: 'AirPods Pro with ANC and Spatial Audio',
    mainImage: '/images/airpods-pro-2nd.jpg',
    images: ['/images/airpods-pro-2-1.jpg', '/images/airpods-pro-2-2.jpg'],
    brand: 'Apple',
    category: 'Headphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 17,
        sku: 'APP2-WH',
        price: 6490000,
        comparePrice: 7490000,
        costPrice: 5200000,
        color: 'White',
        storage: undefined,
        stockQuantity: 100,
        reservedQuantity: 0,
        variantImage: '/images/airpods-pro-2-white.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 18,
    name: 'Sony WH-1000XM5',
    slug: 'sony-wh-1000xm5',
    description: 'Industry-leading noise canceling headphones with exceptional sound quality and 30-hour battery.',
    shortDescription: 'Sony premium noise canceling headphones',
    mainImage: '/images/sony-wh-1000xm5.jpg',
    images: ['/images/sony-wh-1000xm5-1.jpg', '/images/sony-wh-1000xm5-2.jpg'],
    brand: 'Sony',
    category: 'Headphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 18,
        sku: 'SWH1000XM5-BK',
        price: 8990000,
        comparePrice: 9990000,
        costPrice: 7200000,
        color: 'Black',
        storage: undefined,
        stockQuantity: 50,
        reservedQuantity: 0,
        variantImage: '/images/sony-wh-1000xm5-black.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 19,
    name: 'Bose QuietComfort 45',
    slug: 'bose-quietcomfort-45',
    description: 'Comfortable over-ear headphones with world-class noise cancellation and balanced sound.',
    shortDescription: 'Bose QuietComfort with noise cancellation',
    mainImage: '/images/bose-qc45.jpg',
    images: ['/images/bose-qc45-1.jpg', '/images/bose-qc45-2.jpg'],
    brand: 'Bose',
    category: 'Headphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 19,
        sku: 'BQC45-BK',
        price: 7990000,
        comparePrice: 8990000,
        costPrice: 6400000,
        color: 'Black',
        storage: undefined,
        stockQuantity: 45,
        reservedQuantity: 0,
        variantImage: '/images/bose-qc45-black.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 20,
    name: 'Sennheiser Momentum 4',
    slug: 'sennheiser-momentum-4',
    description: 'Audiophile wireless headphones with exceptional sound quality and 60-hour battery life.',
    shortDescription: 'Sennheiser audiophile headphones',
    mainImage: '/images/sennheiser-momentum-4.jpg',
    images: ['/images/sennheiser-momentum-4-1.jpg', '/images/sennheiser-momentum-4-2.jpg'],
    brand: 'Sennheiser',
    category: 'Headphones',
    status: 'ACTIVE',
    variants: [
      {
        id: 20,
        sku: 'SM4-BK',
        price: 9490000,
        comparePrice: 10490000,
        costPrice: 7600000,
        color: 'Black',
        storage: undefined,
        stockQuantity: 30,
        reservedQuantity: 0,
        variantImage: '/images/sennheiser-momentum-4-black.jpg',
        status: 'ACTIVE',
        product: {} as Product,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
];

export const mockCategories = [
  'Smartphones',
  'Laptops', 
  'Tablets',
  'Headphones',
  'Smartwatches',
  'Gaming',
  'Accessories'
];

export const mockBrands = [
  'Apple',
  'Samsung',
  'Xiaomi',
  'OPPO',
  'Dell',
  'HP',
  'Lenovo',
  'ASUS',
  'Microsoft',
  'Sony',
  'Bose',
  'Sennheiser',
  'Garmin',
  'Nintendo'
];