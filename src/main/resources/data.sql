-- Insert roles first (giữ lại cho tương lai nếu cần)
INSERT IGNORE INTO roles (id, name, description) VALUES 
(1, 'ROLE_USER', 'Standard user role'),
(2, 'ROLE_MANAGER', 'Manager role with product and order management'),
(3, 'ROLE_ADMIN', 'Administrator role with full system access');

-- Insert admin user (password: admin123, role: ADMIN)
INSERT IGNORE INTO users (id, username, email, password, full_name, phone, address, status, role, created_at, updated_at) VALUES 
(1, 'admin', 'admin@feap.com', 'admin123', 'System Administrator', '0123456789', 'Ha Noi, Vietnam', 'ACTIVE', 'ADMIN', NOW(), NOW());

-- Insert manager user (password: manager123, role: MANAGER)
INSERT IGNORE INTO users (id, username, email, password, full_name, phone, address, status, role, created_at, updated_at) VALUES 
(2, 'manager', 'manager@feap.com', 'manager123', 'Store Manager', '0987654321', 'Ho Chi Minh, Vietnam', 'ACTIVE', 'MANAGER', NOW(), NOW());

-- Insert test user (password: user123, role: USER)
INSERT IGNORE INTO users (id, username, email, password, full_name, phone, address, status, role, created_at, updated_at) VALUES 
(3, 'testuser', 'user@feap.com', 'user123', 'Test User', '0111222333', 'Da Nang, Vietnam', 'ACTIVE', 'USER', NOW(), NOW());

-- Insert sample products

-- SMARTPHONES CATEGORY
INSERT IGNORE INTO products (id, name, slug, description, short_description, main_image, brand, category, status, meta_title, meta_description, meta_keywords, created_at, updated_at) VALUES 
(1, 'iPhone 15 Pro Max', 'iphone-15-pro-max', 'The most advanced iPhone ever with titanium design, A17 Pro chip, and professional camera system.', 'Latest iPhone with titanium design and A17 Pro chip', '/images/iphone-15-pro-max.jpg', 'Apple', 'Smartphones', 'ACTIVE', 'iPhone 15 Pro Max - FEAP Store', 'Buy iPhone 15 Pro Max at best price. Fast delivery, genuine products.', 'iPhone, Apple, smartphone, mobile phone', NOW(), NOW()),

(2, 'Samsung Galaxy S24 Ultra', 'samsung-galaxy-s24-ultra', 'Premium Android flagship with S Pen, advanced AI features, and exceptional camera capabilities.', 'Samsung flagship with S Pen and AI features', '/images/galaxy-s24-ultra.jpg', 'Samsung', 'Smartphones', 'ACTIVE', 'Samsung Galaxy S24 Ultra - FEAP Store', 'Buy Samsung Galaxy S24 Ultra with S Pen. Best Android flagship phone.', 'Samsung, Galaxy, Android, smartphone, S Pen', NOW(), NOW()),

(3, 'iPhone 14 Pro', 'iphone-14-pro', 'iPhone 14 Pro with Dynamic Island, A16 Bionic chip, and Pro camera system with 48MP main camera.', 'iPhone 14 Pro with Dynamic Island and 48MP camera', '/images/iphone-14-pro.jpg', 'Apple', 'Smartphones', 'ACTIVE', 'iPhone 14 Pro - FEAP Store', 'Buy iPhone 14 Pro with Dynamic Island. Great value flagship phone.', 'iPhone, Apple, smartphone, Dynamic Island', NOW(), NOW()),

(4, 'Samsung Galaxy A54 5G', 'samsung-galaxy-a54-5g', 'Mid-range Samsung phone with excellent camera, long battery life, and 5G connectivity.', 'Samsung A54 with 5G and great camera', '/images/galaxy-a54.jpg', 'Samsung', 'Smartphones', 'ACTIVE', 'Samsung Galaxy A54 5G - FEAP Store', 'Buy Samsung Galaxy A54 5G. Best mid-range phone with 5G.', 'Samsung, Galaxy A54, 5G, mid-range', NOW(), NOW()),

(5, 'Xiaomi 13 Pro', 'xiaomi-13-pro', 'Flagship Xiaomi phone with Snapdragon 8 Gen 2, Leica cameras, and fast charging technology.', 'Xiaomi flagship with Leica cameras', '/images/xiaomi-13-pro.jpg', 'Xiaomi', 'Smartphones', 'ACTIVE', 'Xiaomi 13 Pro - FEAP Store', 'Buy Xiaomi 13 Pro with Leica cameras. Premium Android phone.', 'Xiaomi, flagship, Leica, Android', NOW(), NOW()),

(6, 'OPPO Find X6 Pro', 'oppo-find-x6-pro', 'Premium OPPO flagship with Hasselblad cameras, fast charging, and elegant design.', 'OPPO flagship with Hasselblad cameras', '/images/oppo-find-x6-pro.jpg', 'OPPO', 'Smartphones', 'ACTIVE', 'OPPO Find X6 Pro - FEAP Store', 'Buy OPPO Find X6 Pro with Hasselblad cameras. Premium design.', 'OPPO, Find X6, Hasselblad, premium', NOW(), NOW()),

-- LAPTOPS CATEGORY
(7, 'MacBook Pro 16-inch M3', 'macbook-pro-16-m3', 'Professional laptop with M3 chip, stunning Liquid Retina XDR display, and all-day battery life.', 'MacBook Pro with M3 chip for professionals', '/images/macbook-pro-16-m3.jpg', 'Apple', 'Laptops', 'ACTIVE', 'MacBook Pro 16-inch M3 - FEAP Store', 'Buy MacBook Pro 16-inch with M3 chip. Perfect for professionals and creators.', 'MacBook, Apple, laptop, M3 chip, professional', NOW(), NOW()),

(8, 'MacBook Air 15-inch M2', 'macbook-air-15-m2', 'Thin and light MacBook Air with M2 chip, perfect for everyday tasks and portability.', 'MacBook Air 15-inch with M2 chip', '/images/macbook-air-15-m2.jpg', 'Apple', 'Laptops', 'ACTIVE', 'MacBook Air 15-inch M2 - FEAP Store', 'Buy MacBook Air 15-inch with M2 chip. Thin, light, and powerful.', 'MacBook Air, Apple, M2, thin, light', NOW(), NOW()),

(9, 'Dell XPS 13 Plus', 'dell-xps-13-plus', 'Premium Windows laptop with 12th Gen Intel Core processors and stunning InfinityEdge display.', 'Dell XPS 13 Plus with Intel 12th Gen', '/images/dell-xps-13-plus.jpg', 'Dell', 'Laptops', 'ACTIVE', 'Dell XPS 13 Plus - FEAP Store', 'Buy Dell XPS 13 Plus. Premium Windows laptop with Intel 12th Gen.', 'Dell, XPS, Windows, Intel, premium', NOW(), NOW()),

(10, 'HP Spectre x360 14', 'hp-spectre-x360-14', '2-in-1 convertible laptop with OLED display, Intel Evo platform, and premium build quality.', 'HP Spectre x360 with OLED display', '/images/hp-spectre-x360-14.jpg', 'HP', 'Laptops', 'ACTIVE', 'HP Spectre x360 14 - FEAP Store', 'Buy HP Spectre x360 14 with OLED display. Premium 2-in-1 laptop.', 'HP, Spectre, x360, OLED, 2-in-1', NOW(), NOW()),

(11, 'Lenovo ThinkPad X1 Carbon', 'lenovo-thinkpad-x1-carbon', 'Business laptop with legendary ThinkPad keyboard, robust security, and lightweight design.', 'ThinkPad X1 Carbon for business', '/images/thinkpad-x1-carbon.jpg', 'Lenovo', 'Laptops', 'ACTIVE', 'Lenovo ThinkPad X1 Carbon - FEAP Store', 'Buy ThinkPad X1 Carbon. Best business laptop with security features.', 'Lenovo, ThinkPad, business, security, lightweight', NOW(), NOW()),

(12, 'ASUS ROG Zephyrus G14', 'asus-rog-zephyrus-g14', 'Gaming laptop with AMD Ryzen 9, RTX 4070, and AniMe Matrix LED display on the lid.', 'ASUS ROG gaming laptop with RTX 4070', '/images/asus-rog-g14.jpg', 'ASUS', 'Laptops', 'ACTIVE', 'ASUS ROG Zephyrus G14 - FEAP Store', 'Buy ASUS ROG Zephyrus G14. Powerful gaming laptop with RTX 4070.', 'ASUS, ROG, gaming, RTX 4070, AMD Ryzen', NOW(), NOW()),

-- TABLETS CATEGORY
(13, 'iPad Pro 12.9-inch M2', 'ipad-pro-12-9-m2', 'Most advanced iPad with M2 chip, Liquid Retina XDR display, and Apple Pencil support.', 'iPad Pro with M2 chip and XDR display', '/images/ipad-pro-12-9-m2.jpg', 'Apple', 'Tablets', 'ACTIVE', 'iPad Pro 12.9-inch M2 - FEAP Store', 'Buy iPad Pro 12.9-inch with M2 chip. Professional tablet for creators.', 'iPad Pro, Apple, M2, tablet, XDR display', NOW(), NOW()),

(14, 'iPad Air 5th Gen', 'ipad-air-5th-gen', 'Versatile iPad with M1 chip, perfect balance of performance and portability.', 'iPad Air with M1 chip', '/images/ipad-air-5th.jpg', 'Apple', 'Tablets', 'ACTIVE', 'iPad Air 5th Gen - FEAP Store', 'Buy iPad Air 5th Gen with M1 chip. Perfect balance of power and price.', 'iPad Air, Apple, M1, tablet, versatile', NOW(), NOW()),

(15, 'Samsung Galaxy Tab S9 Ultra', 'samsung-galaxy-tab-s9-ultra', 'Premium Android tablet with S Pen, large AMOLED display, and desktop-class performance.', 'Samsung Galaxy Tab S9 Ultra with S Pen', '/images/galaxy-tab-s9-ultra.jpg', 'Samsung', 'Tablets', 'ACTIVE', 'Samsung Galaxy Tab S9 Ultra - FEAP Store', 'Buy Galaxy Tab S9 Ultra with S Pen. Premium Android tablet.', 'Samsung, Galaxy Tab, S Pen, Android, tablet', NOW(), NOW()),

(16, 'Microsoft Surface Pro 9', 'microsoft-surface-pro-9', '2-in-1 tablet with laptop performance, detachable keyboard, and Surface Pen support.', 'Surface Pro 9 2-in-1 tablet', '/images/surface-pro-9.jpg', 'Microsoft', 'Tablets', 'ACTIVE', 'Microsoft Surface Pro 9 - FEAP Store', 'Buy Surface Pro 9. 2-in-1 tablet with laptop performance.', 'Microsoft, Surface Pro, 2-in-1, Windows, tablet', NOW(), NOW()),

-- HEADPHONES CATEGORY
(17, 'AirPods Pro 2nd Gen', 'airpods-pro-2nd-gen', 'Premium wireless earbuds with Active Noise Cancellation, Spatial Audio, and MagSafe charging.', 'AirPods Pro with ANC and Spatial Audio', '/images/airpods-pro-2nd.jpg', 'Apple', 'Headphones', 'ACTIVE', 'AirPods Pro 2nd Gen - FEAP Store', 'Buy AirPods Pro 2nd Gen with Active Noise Cancellation.', 'AirPods Pro, Apple, wireless, ANC, earbuds', NOW(), NOW()),

(18, 'Sony WH-1000XM5', 'sony-wh-1000xm5', 'Industry-leading noise canceling headphones with exceptional sound quality and 30-hour battery.', 'Sony premium noise canceling headphones', '/images/sony-wh-1000xm5.jpg', 'Sony', 'Headphones', 'ACTIVE', 'Sony WH-1000XM5 - FEAP Store', 'Buy Sony WH-1000XM5. Best noise canceling headphones.', 'Sony, WH-1000XM5, noise canceling, headphones', NOW(), NOW()),

(19, 'Bose QuietComfort 45', 'bose-quietcomfort-45', 'Comfortable over-ear headphones with world-class noise cancellation and balanced sound.', 'Bose QuietComfort with noise cancellation', '/images/bose-qc45.jpg', 'Bose', 'Headphones', 'ACTIVE', 'Bose QuietComfort 45 - FEAP Store', 'Buy Bose QuietComfort 45. Comfortable noise canceling headphones.', 'Bose, QuietComfort, noise canceling, comfortable', NOW(), NOW()),

(20, 'Sennheiser Momentum 4', 'sennheiser-momentum-4', 'Audiophile wireless headphones with exceptional sound quality and 60-hour battery life.', 'Sennheiser audiophile headphones', '/images/sennheiser-momentum-4.jpg', 'Sennheiser', 'Headphones', 'ACTIVE', 'Sennheiser Momentum 4 - FEAP Store', 'Buy Sennheiser Momentum 4. Audiophile wireless headphones.', 'Sennheiser, Momentum, audiophile, wireless', NOW(), NOW()),

-- SMARTWATCHES CATEGORY
(21, 'Apple Watch Series 9', 'apple-watch-series-9', 'Most advanced Apple Watch with S9 chip, Double Tap gesture, and comprehensive health tracking.', 'Apple Watch Series 9 with S9 chip', '/images/apple-watch-series-9.jpg', 'Apple', 'Smartwatches', 'ACTIVE', 'Apple Watch Series 9 - FEAP Store', 'Buy Apple Watch Series 9 with S9 chip and Double Tap gesture.', 'Apple Watch, Series 9, smartwatch, health', NOW(), NOW()),

(22, 'Samsung Galaxy Watch 6', 'samsung-galaxy-watch-6', 'Premium Android smartwatch with comprehensive health monitoring and long battery life.', 'Samsung Galaxy Watch 6 smartwatch', '/images/galaxy-watch-6.jpg', 'Samsung', 'Smartwatches', 'ACTIVE', 'Samsung Galaxy Watch 6 - FEAP Store', 'Buy Samsung Galaxy Watch 6. Premium Android smartwatch.', 'Samsung, Galaxy Watch, Android, smartwatch', NOW(), NOW()),

(23, 'Garmin Fenix 7', 'garmin-fenix-7', 'Rugged GPS smartwatch for outdoor adventures with multi-GNSS support and solar charging.', 'Garmin Fenix 7 GPS smartwatch', '/images/garmin-fenix-7.jpg', 'Garmin', 'Smartwatches', 'ACTIVE', 'Garmin Fenix 7 - FEAP Store', 'Buy Garmin Fenix 7. Rugged GPS smartwatch for adventures.', 'Garmin, Fenix, GPS, outdoor, rugged', NOW(), NOW()),

-- GAMING CATEGORY
(24, 'PlayStation 5', 'playstation-5', 'Next-gen gaming console with ultra-high speed SSD, ray tracing, and 3D audio technology.', 'PlayStation 5 next-gen console', '/images/playstation-5.jpg', 'Sony', 'Gaming', 'ACTIVE', 'PlayStation 5 - FEAP Store', 'Buy PlayStation 5. Next-gen gaming console with ray tracing.', 'PlayStation 5, PS5, Sony, gaming, console', NOW(), NOW()),

(25, 'Xbox Series X', 'xbox-series-x', 'Most powerful Xbox ever with 4K gaming, Quick Resume, and backward compatibility.', 'Xbox Series X powerful console', '/images/xbox-series-x.jpg', 'Microsoft', 'Gaming', 'ACTIVE', 'Xbox Series X - FEAP Store', 'Buy Xbox Series X. Most powerful Xbox with 4K gaming.', 'Xbox Series X, Microsoft, gaming, 4K, console', NOW(), NOW()),

(26, 'Nintendo Switch OLED', 'nintendo-switch-oled', 'Hybrid gaming console with vibrant OLED screen, perfect for gaming at home or on the go.', 'Nintendo Switch with OLED screen', '/images/nintendo-switch-oled.jpg', 'Nintendo', 'Gaming', 'ACTIVE', 'Nintendo Switch OLED - FEAP Store', 'Buy Nintendo Switch OLED. Hybrid console with vibrant screen.', 'Nintendo Switch, OLED, hybrid, portable, gaming', NOW(), NOW()),

-- ACCESSORIES CATEGORY
(27, 'MagSafe Charger', 'magsafe-charger', 'Wireless charger for iPhone with magnetic alignment and fast 15W charging.', 'MagSafe wireless charger for iPhone', '/images/magsafe-charger.jpg', 'Apple', 'Accessories', 'ACTIVE', 'MagSafe Charger - FEAP Store', 'Buy MagSafe Charger. Wireless charging for iPhone with magnetic alignment.', 'MagSafe, wireless charger, iPhone, Apple', NOW(), NOW()),

(28, 'Anker PowerBank 20000mAh', 'anker-powerbank-20000', 'High-capacity portable charger with fast charging and multiple device support.', 'Anker 20000mAh portable charger', '/images/anker-powerbank-20000.jpg', 'Anker', 'Accessories', 'ACTIVE', 'Anker PowerBank 20000mAh - FEAP Store', 'Buy Anker PowerBank 20000mAh. High-capacity portable charger.', 'Anker, PowerBank, portable charger, 20000mAh', NOW(), NOW()),

(29, 'Logitech MX Master 3S', 'logitech-mx-master-3s', 'Advanced wireless mouse with precision tracking, customizable buttons, and ergonomic design.', 'Logitech MX Master 3S wireless mouse', '/images/logitech-mx-master-3s.jpg', 'Logitech', 'Accessories', 'ACTIVE', 'Logitech MX Master 3S - FEAP Store', 'Buy Logitech MX Master 3S. Advanced wireless mouse for productivity.', 'Logitech, MX Master, wireless mouse, productivity', NOW(), NOW()),

(30, 'Magic Keyboard for iPad', 'magic-keyboard-ipad', 'Premium keyboard case for iPad with trackpad, backlit keys, and floating design.', 'Magic Keyboard case for iPad', '/images/magic-keyboard-ipad.jpg', 'Apple', 'Accessories', 'ACTIVE', 'Magic Keyboard for iPad - FEAP Store', 'Buy Magic Keyboard for iPad. Premium keyboard case with trackpad.', 'Magic Keyboard, iPad, Apple, keyboard case', NOW(), NOW());

-- Insert product variants for iPhone 15 Pro Max
INSERT IGNORE INTO product_variants (id, sku, product_id, price, compare_price, cost_price, color, storage, stock_quantity, reserved_quantity, variant_image, status, created_at, updated_at) VALUES 
(1, 'IP15PM-256-NT', 1, 29990000, 32990000, 25000000, 'Natural Titanium', '256GB', 50, 0, '/images/iphone-15-pro-max-natural.jpg', 'ACTIVE', NOW(), NOW()),
(2, 'IP15PM-256-BT', 1, 29990000, 32990000, 25000000, 'Blue Titanium', '256GB', 30, 0, '/images/iphone-15-pro-max-blue.jpg', 'ACTIVE', NOW(), NOW()),
(3, 'IP15PM-512-NT', 1, 34990000, 37990000, 30000000, 'Natural Titanium', '512GB', 25, 0, '/images/iphone-15-pro-max-natural.jpg', 'ACTIVE', NOW(), NOW()),
(4, 'IP15PM-1TB-NT', 1, 39990000, 42990000, 35000000, 'Natural Titanium', '1TB', 15, 0, '/images/iphone-15-pro-max-natural.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Samsung Galaxy S24 Ultra
(5, 'GS24U-256-TG', 2, 26990000, 29990000, 22000000, 'Titanium Gray', '256GB', 40, 0, '/images/galaxy-s24-ultra-gray.jpg', 'ACTIVE', NOW(), NOW()),
(6, 'GS24U-256-TV', 2, 26990000, 29990000, 22000000, 'Titanium Violet', '256GB', 35, 0, '/images/galaxy-s24-ultra-violet.jpg', 'ACTIVE', NOW(), NOW()),
(7, 'GS24U-512-TG', 2, 31990000, 34990000, 27000000, 'Titanium Gray', '512GB', 20, 0, '/images/galaxy-s24-ultra-gray.jpg', 'ACTIVE', NOW(), NOW()),
(8, 'GS24U-1TB-TG', 2, 36990000, 39990000, 32000000, 'Titanium Gray', '1TB', 10, 0, '/images/galaxy-s24-ultra-gray.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for iPhone 14 Pro
(9, 'IP14P-128-DB', 3, 24990000, 27990000, 20000000, 'Deep Blue', '128GB', 30, 0, '/images/iphone-14-pro-blue.jpg', 'ACTIVE', NOW(), NOW()),
(10, 'IP14P-256-DB', 3, 27990000, 30990000, 23000000, 'Deep Blue', '256GB', 25, 0, '/images/iphone-14-pro-blue.jpg', 'ACTIVE', NOW(), NOW()),
(11, 'IP14P-256-SB', 3, 27990000, 30990000, 23000000, 'Space Black', '256GB', 20, 0, '/images/iphone-14-pro-black.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Samsung Galaxy A54 5G
(12, 'GA54-128-AW', 4, 9990000, 11990000, 8000000, 'Awesome White', '128GB', 50, 0, '/images/galaxy-a54-white.jpg', 'ACTIVE', NOW(), NOW()),
(13, 'GA54-128-AB', 4, 9990000, 11990000, 8000000, 'Awesome Black', '128GB', 45, 0, '/images/galaxy-a54-black.jpg', 'ACTIVE', NOW(), NOW()),
(14, 'GA54-256-AW', 4, 11990000, 13990000, 9500000, 'Awesome White', '256GB', 30, 0, '/images/galaxy-a54-white.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Xiaomi 13 Pro
(15, 'X13P-256-CB', 5, 19990000, 22990000, 16000000, 'Ceramic Black', '256GB', 25, 0, '/images/xiaomi-13-pro-black.jpg', 'ACTIVE', NOW(), NOW()),
(16, 'X13P-256-CW', 5, 19990000, 22990000, 16000000, 'Ceramic White', '256GB', 20, 0, '/images/xiaomi-13-pro-white.jpg', 'ACTIVE', NOW(), NOW()),
(17, 'X13P-512-CB', 5, 23990000, 26990000, 19000000, 'Ceramic Black', '512GB', 15, 0, '/images/xiaomi-13-pro-black.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for OPPO Find X6 Pro
(18, 'OFX6P-256-DB', 6, 22990000, 25990000, 18000000, 'Desert Brown', '256GB', 20, 0, '/images/oppo-find-x6-brown.jpg', 'ACTIVE', NOW(), NOW()),
(19, 'OFX6P-256-GB', 6, 22990000, 25990000, 18000000, 'Glacial Blue', '256GB', 18, 0, '/images/oppo-find-x6-blue.jpg', 'ACTIVE', NOW(), NOW()),
(20, 'OFX6P-512-DB', 6, 26990000, 29990000, 21000000, 'Desert Brown', '512GB', 12, 0, '/images/oppo-find-x6-brown.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for MacBook Pro 16-inch M3
(21, 'MBP16M3-512-SG', 7, 59990000, 64990000, 50000000, 'Space Gray', '512GB', 20, 0, '/images/macbook-pro-16-space-gray.jpg', 'ACTIVE', NOW(), NOW()),
(22, 'MBP16M3-512-SV', 7, 59990000, 64990000, 50000000, 'Silver', '512GB', 15, 0, '/images/macbook-pro-16-silver.jpg', 'ACTIVE', NOW(), NOW()),
(23, 'MBP16M3-1TB-SG', 7, 69990000, 74990000, 60000000, 'Space Gray', '1TB', 12, 0, '/images/macbook-pro-16-space-gray.jpg', 'ACTIVE', NOW(), NOW()),
(24, 'MBP16M3-2TB-SG', 7, 79990000, 84990000, 70000000, 'Space Gray', '2TB', 8, 0, '/images/macbook-pro-16-space-gray.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for MacBook Air 15-inch M2
(25, 'MBA15M2-256-MN', 8, 32990000, 35990000, 28000000, 'Midnight', '256GB', 25, 0, '/images/macbook-air-15-midnight.jpg', 'ACTIVE', NOW(), NOW()),
(26, 'MBA15M2-256-SL', 8, 32990000, 35990000, 28000000, 'Silver', '256GB', 20, 0, '/images/macbook-air-15-silver.jpg', 'ACTIVE', NOW(), NOW()),
(27, 'MBA15M2-512-MN', 8, 37990000, 40990000, 32000000, 'Midnight', '512GB', 15, 0, '/images/macbook-air-15-midnight.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Dell XPS 13 Plus
(28, 'DXP13P-512-PT', 9, 42990000, 45990000, 36000000, 'Platinum', '512GB', 18, 0, '/images/dell-xps-13-platinum.jpg', 'ACTIVE', NOW(), NOW()),
(29, 'DXP13P-512-GR', 9, 42990000, 45990000, 36000000, 'Graphite', '512GB', 15, 0, '/images/dell-xps-13-graphite.jpg', 'ACTIVE', NOW(), NOW()),
(30, 'DXP13P-1TB-PT', 9, 49990000, 52990000, 42000000, 'Platinum', '1TB', 10, 0, '/images/dell-xps-13-platinum.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for HP Spectre x360 14
(31, 'HSX360-512-NB', 10, 38990000, 41990000, 33000000, 'Nightfall Black', '512GB', 20, 0, '/images/hp-spectre-black.jpg', 'ACTIVE', NOW(), NOW()),
(32, 'HSX360-512-PG', 10, 38990000, 41990000, 33000000, 'Poseidon Blue', '512GB', 15, 0, '/images/hp-spectre-blue.jpg', 'ACTIVE', NOW(), NOW()),
(33, 'HSX360-1TB-NB', 10, 44990000, 47990000, 38000000, 'Nightfall Black', '1TB', 12, 0, '/images/hp-spectre-black.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Lenovo ThinkPad X1 Carbon
(34, 'LTX1C-512-BK', 11, 45990000, 48990000, 39000000, 'Black', '512GB', 22, 0, '/images/thinkpad-x1-black.jpg', 'ACTIVE', NOW(), NOW()),
(35, 'LTX1C-1TB-BK', 11, 52990000, 55990000, 45000000, 'Black', '1TB', 15, 0, '/images/thinkpad-x1-black.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for ASUS ROG Zephyrus G14
(36, 'AROG14-512-EC', 12, 39990000, 42990000, 34000000, 'Eclipse Gray', '512GB', 18, 0, '/images/asus-rog-g14-gray.jpg', 'ACTIVE', NOW(), NOW()),
(37, 'AROG14-1TB-EC', 12, 46990000, 49990000, 40000000, 'Eclipse Gray', '1TB', 12, 0, '/images/asus-rog-g14-gray.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for iPad Pro 12.9-inch M2
(38, 'IPP129M2-128-SG', 13, 26990000, 29990000, 22000000, 'Space Gray', '128GB', 25, 0, '/images/ipad-pro-12-space-gray.jpg', 'ACTIVE', NOW(), NOW()),
(39, 'IPP129M2-256-SG', 13, 30990000, 33990000, 26000000, 'Space Gray', '256GB', 20, 0, '/images/ipad-pro-12-space-gray.jpg', 'ACTIVE', NOW(), NOW()),
(40, 'IPP129M2-512-SG', 13, 36990000, 39990000, 31000000, 'Space Gray', '512GB', 15, 0, '/images/ipad-pro-12-space-gray.jpg', 'ACTIVE', NOW(), NOW()),
(41, 'IPP129M2-256-SV', 13, 30990000, 33990000, 26000000, 'Silver', '256GB', 18, 0, '/images/ipad-pro-12-silver.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for iPad Air 5th Gen
(42, 'IPA5-64-SG', 14, 14990000, 16990000, 12000000, 'Space Gray', '64GB', 30, 0, '/images/ipad-air-5-space-gray.jpg', 'ACTIVE', NOW(), NOW()),
(43, 'IPA5-256-SG', 14, 18990000, 20990000, 15000000, 'Space Gray', '256GB', 25, 0, '/images/ipad-air-5-space-gray.jpg', 'ACTIVE', NOW(), NOW()),
(44, 'IPA5-256-BL', 14, 18990000, 20990000, 15000000, 'Blue', '256GB', 20, 0, '/images/ipad-air-5-blue.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Samsung Galaxy Tab S9 Ultra
(45, 'GTS9U-256-BG', 15, 28990000, 31990000, 24000000, 'Beige', '256GB', 20, 0, '/images/galaxy-tab-s9-beige.jpg', 'ACTIVE', NOW(), NOW()),
(46, 'GTS9U-512-BG', 15, 33990000, 36990000, 28000000, 'Beige', '512GB', 15, 0, '/images/galaxy-tab-s9-beige.jpg', 'ACTIVE', NOW(), NOW()),
(47, 'GTS9U-256-GR', 15, 28990000, 31990000, 24000000, 'Graphite', '256GB', 18, 0, '/images/galaxy-tab-s9-graphite.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Microsoft Surface Pro 9
(48, 'MSP9-256-PT', 16, 24990000, 27990000, 20000000, 'Platinum', '256GB', 22, 0, '/images/surface-pro-9-platinum.jpg', 'ACTIVE', NOW(), NOW()),
(49, 'MSP9-512-PT', 16, 29990000, 32990000, 25000000, 'Platinum', '512GB', 18, 0, '/images/surface-pro-9-platinum.jpg', 'ACTIVE', NOW(), NOW()),
(50, 'MSP9-256-GR', 16, 24990000, 27990000, 20000000, 'Graphite', '256GB', 20, 0, '/images/surface-pro-9-graphite.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for AirPods Pro 2nd Gen
(51, 'APP2-WH', 17, 6490000, 7490000, 5200000, 'White', NULL, 100, 0, '/images/airpods-pro-2-white.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Sony WH-1000XM5
(52, 'SWH1000XM5-BK', 18, 8990000, 9990000, 7200000, 'Black', NULL, 50, 0, '/images/sony-wh-1000xm5-black.jpg', 'ACTIVE', NOW(), NOW()),
(53, 'SWH1000XM5-SV', 18, 8990000, 9990000, 7200000, 'Silver', NULL, 40, 0, '/images/sony-wh-1000xm5-silver.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Bose QuietComfort 45
(54, 'BQC45-BK', 19, 7990000, 8990000, 6400000, 'Black', NULL, 45, 0, '/images/bose-qc45-black.jpg', 'ACTIVE', NOW(), NOW()),
(55, 'BQC45-WH', 19, 7990000, 8990000, 6400000, 'White', NULL, 35, 0, '/images/bose-qc45-white.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Sennheiser Momentum 4
(56, 'SM4-BK', 20, 9490000, 10490000, 7600000, 'Black', NULL, 30, 0, '/images/sennheiser-momentum-4-black.jpg', 'ACTIVE', NOW(), NOW()),
(57, 'SM4-WH', 20, 9490000, 10490000, 7600000, 'White', NULL, 25, 0, '/images/sennheiser-momentum-4-white.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Apple Watch Series 9
(58, 'AWS9-41-AL-SP', 21, 9990000, 10990000, 8000000, 'Silver', '41mm', 40, 0, '/images/apple-watch-s9-silver-41.jpg', 'ACTIVE', NOW(), NOW()),
(59, 'AWS9-45-AL-SP', 21, 10990000, 11990000, 8800000, 'Silver', '45mm', 35, 0, '/images/apple-watch-s9-silver-45.jpg', 'ACTIVE', NOW(), NOW()),
(60, 'AWS9-41-AL-MN', 21, 9990000, 10990000, 8000000, 'Midnight', '41mm', 38, 0, '/images/apple-watch-s9-midnight-41.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Samsung Galaxy Watch 6
(61, 'SGW6-40-GR', 22, 6990000, 7990000, 5600000, 'Graphite', '40mm', 45, 0, '/images/galaxy-watch-6-graphite-40.jpg', 'ACTIVE', NOW(), NOW()),
(62, 'SGW6-44-GR', 22, 7490000, 8490000, 6000000, 'Graphite', '44mm', 40, 0, '/images/galaxy-watch-6-graphite-44.jpg', 'ACTIVE', NOW(), NOW()),
(63, 'SGW6-40-SV', 22, 6990000, 7990000, 5600000, 'Silver', '40mm', 42, 0, '/images/galaxy-watch-6-silver-40.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Garmin Fenix 7
(64, 'GF7-SL', 23, 15990000, 17990000, 12800000, 'Slate Gray', '47mm', 25, 0, '/images/garmin-fenix-7-slate.jpg', 'ACTIVE', NOW(), NOW()),
(65, 'GF7-CB', 23, 15990000, 17990000, 12800000, 'Carbon Gray', '47mm', 20, 0, '/images/garmin-fenix-7-carbon.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for PlayStation 5
(66, 'PS5-STD', 24, 12990000, 14990000, 10400000, 'White', NULL, 30, 0, '/images/playstation-5-white.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Xbox Series X
(67, 'XSX-BK', 25, 12490000, 13990000, 10000000, 'Black', NULL, 25, 0, '/images/xbox-series-x-black.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Nintendo Switch OLED
(68, 'NSW-OLED-WH', 26, 8990000, 9990000, 7200000, 'White', NULL, 50, 0, '/images/nintendo-switch-oled-white.jpg', 'ACTIVE', NOW(), NOW()),
(69, 'NSW-OLED-NE', 26, 8990000, 9990000, 7200000, 'Neon', NULL, 45, 0, '/images/nintendo-switch-oled-neon.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for MagSafe Charger
(70, 'MSC-WH', 27, 1190000, 1390000, 950000, 'White', NULL, 100, 0, '/images/magsafe-charger-white.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Anker PowerBank 20000mAh
(71, 'APB20K-BK', 28, 1490000, 1690000, 1200000, 'Black', '20000mAh', 80, 0, '/images/anker-powerbank-black.jpg', 'ACTIVE', NOW(), NOW()),
(72, 'APB20K-WH', 28, 1490000, 1690000, 1200000, 'White', '20000mAh', 70, 0, '/images/anker-powerbank-white.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Logitech MX Master 3S
(73, 'LMX3S-BK', 29, 2490000, 2790000, 2000000, 'Black', NULL, 60, 0, '/images/logitech-mx-master-3s-black.jpg', 'ACTIVE', NOW(), NOW()),
(74, 'LMX3S-GR', 29, 2490000, 2790000, 2000000, 'Graphite', NULL, 50, 0, '/images/logitech-mx-master-3s-graphite.jpg', 'ACTIVE', NOW(), NOW()),

-- Insert product variants for Magic Keyboard for iPad
(75, 'MKI-WH', 30, 7990000, 8990000, 6400000, 'White', NULL, 40, 0, '/images/magic-keyboard-ipad-white.jpg', 'ACTIVE', NOW(), NOW()),
(76, 'MKI-BK', 30, 7990000, 8990000, 6400000, 'Black', NULL, 35, 0, '/images/magic-keyboard-ipad-black.jpg', 'ACTIVE', NOW(), NOW());

-- Insert product images
INSERT IGNORE INTO product_images (product_id, image_url) VALUES 
-- iPhone 15 Pro Max
(1, '/images/iphone-15-pro-max-1.jpg'),
(1, '/images/iphone-15-pro-max-2.jpg'),
(1, '/images/iphone-15-pro-max-3.jpg'),
-- Samsung Galaxy S24 Ultra
(2, '/images/galaxy-s24-ultra-1.jpg'),
(2, '/images/galaxy-s24-ultra-2.jpg'),
(2, '/images/galaxy-s24-ultra-3.jpg'),
-- iPhone 14 Pro
(3, '/images/iphone-14-pro-1.jpg'),
(3, '/images/iphone-14-pro-2.jpg'),
(3, '/images/iphone-14-pro-3.jpg'),
-- Samsung Galaxy A54 5G
(4, '/images/galaxy-a54-1.jpg'),
(4, '/images/galaxy-a54-2.jpg'),
(4, '/images/galaxy-a54-3.jpg'),
-- Xiaomi 13 Pro
(5, '/images/xiaomi-13-pro-1.jpg'),
(5, '/images/xiaomi-13-pro-2.jpg'),
(5, '/images/xiaomi-13-pro-3.jpg'),
-- OPPO Find X6 Pro
(6, '/images/oppo-find-x6-pro-1.jpg'),
(6, '/images/oppo-find-x6-pro-2.jpg'),
(6, '/images/oppo-find-x6-pro-3.jpg'),
-- MacBook Pro 16-inch M3
(7, '/images/macbook-pro-16-1.jpg'),
(7, '/images/macbook-pro-16-2.jpg'),
(7, '/images/macbook-pro-16-3.jpg'),
-- MacBook Air 15-inch M2
(8, '/images/macbook-air-15-1.jpg'),
(8, '/images/macbook-air-15-2.jpg'),
(8, '/images/macbook-air-15-3.jpg'),
-- Dell XPS 13 Plus
(9, '/images/dell-xps-13-plus-1.jpg'),
(9, '/images/dell-xps-13-plus-2.jpg'),
(9, '/images/dell-xps-13-plus-3.jpg'),
-- HP Spectre x360 14
(10, '/images/hp-spectre-x360-1.jpg'),
(10, '/images/hp-spectre-x360-2.jpg'),
(10, '/images/hp-spectre-x360-3.jpg'),
-- Lenovo ThinkPad X1 Carbon
(11, '/images/thinkpad-x1-carbon-1.jpg'),
(11, '/images/thinkpad-x1-carbon-2.jpg'),
(11, '/images/thinkpad-x1-carbon-3.jpg'),
-- ASUS ROG Zephyrus G14
(12, '/images/asus-rog-g14-1.jpg'),
(12, '/images/asus-rog-g14-2.jpg'),
(12, '/images/asus-rog-g14-3.jpg'),
-- iPad Pro 12.9-inch M2
(13, '/images/ipad-pro-12-9-1.jpg'),
(13, '/images/ipad-pro-12-9-2.jpg'),
(13, '/images/ipad-pro-12-9-3.jpg'),
-- iPad Air 5th Gen
(14, '/images/ipad-air-5-1.jpg'),
(14, '/images/ipad-air-5-2.jpg'),
(14, '/images/ipad-air-5-3.jpg'),
-- Samsung Galaxy Tab S9 Ultra
(15, '/images/galaxy-tab-s9-ultra-1.jpg'),
(15, '/images/galaxy-tab-s9-ultra-2.jpg'),
(15, '/images/galaxy-tab-s9-ultra-3.jpg'),
-- Microsoft Surface Pro 9
(16, '/images/surface-pro-9-1.jpg'),
(16, '/images/surface-pro-9-2.jpg'),
(16, '/images/surface-pro-9-3.jpg'),
-- AirPods Pro 2nd Gen
(17, '/images/airpods-pro-2-1.jpg'),
(17, '/images/airpods-pro-2-2.jpg'),
(17, '/images/airpods-pro-2-3.jpg'),
-- Sony WH-1000XM5
(18, '/images/sony-wh-1000xm5-1.jpg'),
(18, '/images/sony-wh-1000xm5-2.jpg'),
(18, '/images/sony-wh-1000xm5-3.jpg'),
-- Bose QuietComfort 45
(19, '/images/bose-qc45-1.jpg'),
(19, '/images/bose-qc45-2.jpg'),
(19, '/images/bose-qc45-3.jpg'),
-- Sennheiser Momentum 4
(20, '/images/sennheiser-momentum-4-1.jpg'),
(20, '/images/sennheiser-momentum-4-2.jpg'),
(20, '/images/sennheiser-momentum-4-3.jpg'),
-- Apple Watch Series 9
(21, '/images/apple-watch-s9-1.jpg'),
(21, '/images/apple-watch-s9-2.jpg'),
(21, '/images/apple-watch-s9-3.jpg'),
-- Samsung Galaxy Watch 6
(22, '/images/galaxy-watch-6-1.jpg'),
(22, '/images/galaxy-watch-6-2.jpg'),
(22, '/images/galaxy-watch-6-3.jpg'),
-- Garmin Fenix 7
(23, '/images/garmin-fenix-7-1.jpg'),
(23, '/images/garmin-fenix-7-2.jpg'),
(23, '/images/garmin-fenix-7-3.jpg'),
-- PlayStation 5
(24, '/images/playstation-5-1.jpg'),
(24, '/images/playstation-5-2.jpg'),
(24, '/images/playstation-5-3.jpg'),
-- Xbox Series X
(25, '/images/xbox-series-x-1.jpg'),
(25, '/images/xbox-series-x-2.jpg'),
(25, '/images/xbox-series-x-3.jpg'),
-- Nintendo Switch OLED
(26, '/images/nintendo-switch-oled-1.jpg'),
(26, '/images/nintendo-switch-oled-2.jpg'),
(26, '/images/nintendo-switch-oled-3.jpg'),
-- MagSafe Charger
(27, '/images/magsafe-charger-1.jpg'),
(27, '/images/magsafe-charger-2.jpg'),
-- Anker PowerBank 20000mAh
(28, '/images/anker-powerbank-1.jpg'),
(28, '/images/anker-powerbank-2.jpg'),
-- Logitech MX Master 3S
(29, '/images/logitech-mx-master-3s-1.jpg'),
(29, '/images/logitech-mx-master-3s-2.jpg'),
-- Magic Keyboard for iPad
(30, '/images/magic-keyboard-ipad-1.jpg'),
(30, '/images/magic-keyboard-ipad-2.jpg');