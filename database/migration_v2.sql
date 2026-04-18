-- ============================================================
-- NearBuy — Migration V2
-- Adds: vendor_id on users, payments, new vendors/products
-- ============================================================

USE street_vendor_db;

-- ── 1. Add vendor_id to users table ──
ALTER TABLE users ADD COLUMN vendor_id INT NULL DEFAULT NULL;
ALTER TABLE users ADD CONSTRAINT fk_user_vendor
    FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id)
    ON DELETE SET NULL ON UPDATE CASCADE;

-- ── 2. Payments table ──
CREATE TABLE IF NOT EXISTS payments (
    payment_id      INT AUTO_INCREMENT PRIMARY KEY,
    order_id        INT NOT NULL,
    customer_id     INT NOT NULL,
    amount          DECIMAL(12, 2) NOT NULL,
    payment_method  ENUM('upi', 'card', 'netbanking', 'wallet', 'cod') NOT NULL DEFAULT 'cod',
    payment_status  ENUM('pending', 'processing', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    transaction_ref VARCHAR(100),
    paid_at         DATETIME,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_pay_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_pay_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_pay_order ON payments(order_id);
CREATE INDEX idx_pay_customer ON payments(customer_id);

-- ── 3. Vendor earnings table ──
CREATE TABLE IF NOT EXISTS vendor_earnings (
    earning_id      INT AUTO_INCREMENT PRIMARY KEY,
    vendor_id       INT NOT NULL,
    order_id        INT NOT NULL,
    amount          DECIMAL(12, 2) NOT NULL,
    status          ENUM('pending', 'settled') DEFAULT 'pending',
    settled_at      DATETIME,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_earn_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id) ON DELETE CASCADE,
    CONSTRAINT fk_earn_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── 4. Add more vendors (diverse categories) ──
INSERT INTO vendors (vendor_name) VALUES
    ('TechZone Electronics'),
    ('Fashionista Boutique'),
    ('Green Grocers'),
    ('Daily Needs Store'),
    ('BookWorm Corner'),
    ('Fresh Pharmacy'),
    ('HomeStyle Decor');

-- ── 5. Add diverse products ──
INSERT INTO products (product_name, description, category) VALUES
    -- Electronics
    ('USB-C Charging Cable',     'Fast-charging 1m braided cable',              'Electronics'),
    ('Bluetooth Earbuds',        'True wireless earbuds with noise cancellation','Electronics'),
    ('Phone Screen Protector',   'Tempered glass for all phone models',         'Electronics'),
    ('Power Bank 10000mAh',      'Slim portable charger with dual USB',         'Electronics'),
    -- Fashion
    ('Cotton Kurta',             'Handloom cotton kurta, all sizes',            'Fashion'),
    ('Silk Dupatta',             'Pure silk dupatta with block print',          'Fashion'),
    ('Canvas Tote Bag',          'Eco-friendly reusable shopping bag',          'Fashion'),
    -- Groceries
    ('Organic Basmati Rice 1kg', 'Premium aged basmati rice',                   'Groceries'),
    ('Cold-Pressed Mustard Oil', '500ml pure mustard oil',                      'Groceries'),
    ('Farm Fresh Eggs (12pcs)',  'Free-range farm eggs',                        'Groceries'),
    ('Mixed Dal Pack 1kg',       'Blend of 5 premium lentils',                  'Groceries'),
    -- Daily Needs
    ('Hand Sanitizer 500ml',     'Alcohol-based sanitizer with aloe vera',      'Daily Needs'),
    ('Organic Soap Bar (3pk)',   'Natural handmade soap set',                   'Daily Needs'),
    ('LED Bulb 12W (2pk)',       'Energy saving bright white LED bulbs',        'Daily Needs'),
    -- Books
    ('The Alchemist',            'Paulo Coelho bestseller, paperback',          'Books'),
    ('Atomic Habits',            'James Clear, build better habits',            'Books'),
    -- Pharmacy
    ('Vitamin C Tablets (60)',   'Daily immunity booster',                      'Health'),
    ('First Aid Kit',            'Complete 50-piece emergency kit',             'Health'),
    -- Home Decor
    ('Scented Candle Set (3)',   'Lavender, vanilla, and jasmine',              'Home'),
    ('Jute Table Runner',        'Handwoven natural jute, 6ft',                'Home');

-- ── 6. Map new products to new vendors ──
INSERT INTO vendor_product (vendor_id, product_id, price, availability_status) VALUES
    -- TechZone Electronics (vendor 9)
    (9,  21, 199.00,  'available'),
    (9,  22, 1499.00, 'available'),
    (9,  23, 149.00,  'available'),
    (9,  24, 899.00,  'available'),
    -- Fashionista Boutique (vendor 10)
    (10, 25, 799.00,  'available'),
    (10, 26, 1299.00, 'available'),
    (10, 27, 349.00,  'available'),
    -- Green Grocers (vendor 11)
    (11, 28, 180.00,  'available'),
    (11, 29, 120.00,  'available'),
    (11, 30, 90.00,   'available'),
    (11, 31, 160.00,  'available'),
    -- Daily Needs Store (vendor 12)
    (12, 32, 149.00,  'available'),
    (12, 33, 199.00,  'available'),
    (12, 34, 249.00,  'available'),
    -- BookWorm Corner (vendor 13)
    (13, 35, 299.00,  'available'),
    (13, 36, 399.00,  'available'),
    -- Fresh Pharmacy (vendor 14)
    (14, 37, 350.00,  'available'),
    (14, 38, 599.00,  'available'),
    -- HomeStyle Decor (vendor 15)
    (15, 39, 499.00,  'available'),
    (15, 40, 649.00,  'available');

-- ── 7. Add contact numbers for new vendors ──
INSERT INTO vendor_contact (vendor_id, contact_number) VALUES
    (9,  '9100010001'),
    (9,  '9100010002'),
    (10, '9200020001'),
    (11, '9300030001'),
    (11, '9300030002'),
    (12, '9400040001'),
    (13, '9500050001'),
    (14, '9600060001'),
    (15, '9700070001');

-- ── 8. Add inventory for new vendor products ──
INSERT INTO inventory (vendor_product_id, stock_quantity) VALUES
    (29, 100), (30, 50), (31, 200), (32, 75),
    (33, 40), (34, 25), (35, 120),
    (36, 300), (37, 150), (38, 200), (39, 180),
    (40, 250), (41, 100), (42, 80),
    (43, 60), (44, 45),
    (45, 90), (46, 30),
    (47, 70), (48, 35);

-- ── 9. Add sample payments for existing orders ──
INSERT INTO payments (order_id, customer_id, amount, payment_method, payment_status, transaction_ref, paid_at) VALUES
    (1, 1, 260.00, 'upi', 'completed', 'TXN_NB_20260410_001', '2026-04-10 12:35:00'),
    (2, 2, 175.00, 'card', 'completed', 'TXN_NB_20260412_002', '2026-04-12 19:20:00'),
    (3, 3, 350.00, 'upi', 'completed', 'TXN_NB_20260414_003', '2026-04-14 13:05:00'),
    (4, 1, 120.00, 'wallet', 'completed', 'TXN_NB_20260415_004', '2026-04-15 20:50:00'),
    (5, 4, 200.00, 'cod', 'pending', NULL, NULL);

-- ── 10. Add vendor earnings for existing orders ──
INSERT INTO vendor_earnings (vendor_id, order_id, amount, status, settled_at) VALUES
    (1, 1, 160.00, 'settled', '2026-04-11 10:00:00'),
    (2, 1,  40.00, 'settled', '2026-04-11 10:00:00'),
    (6, 1,  60.00, 'settled', '2026-04-11 10:00:00'),
    (3, 2, 100.00, 'settled', '2026-04-13 10:00:00'),
    (8, 2,  70.00, 'settled', '2026-04-13 10:00:00'),
    (4, 3, 350.00, 'settled', '2026-04-15 10:00:00'),
    (2, 4, 120.00, 'pending', NULL),
    (6, 5, 200.00, 'pending', NULL);
