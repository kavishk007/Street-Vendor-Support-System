-- ============================================================
-- Street Vendor Support System — Seed Data
-- ============================================================

USE street_vendor_db;

-- ============================================================
-- VENDORS (8 street food vendors)
-- ============================================================
INSERT INTO vendors (vendor_name) VALUES
    ('Sharma Ji Ka Dhaba'),
    ('Raju Chaat Corner'),
    ('Amma South Indian'),
    ('Khan Biryani House'),
    ('Guddu Juice Bar'),
    ('Pappu Momos'),
    ('Lakshmi Tiffin Centre'),
    ('Baba Kulfi & Ice Cream');

-- ============================================================
-- VENDOR CONTACTS
-- ============================================================
INSERT INTO vendor_contact (vendor_id, contact_number) VALUES
    (1, '9876543210'),
    (1, '9876543211'),
    (2, '9887766554'),
    (3, '9112233445'),
    (3, '9112233446'),
    (4, '9998877665'),
    (5, '9776655443'),
    (6, '9665544332'),
    (6, '9665544333'),
    (7, '9554433221'),
    (8, '9443322110');

-- ============================================================
-- PRODUCTS (20 street food items)
-- ============================================================
INSERT INTO products (product_name, description, category) VALUES
    ('Chole Bhature',        'Spicy chickpea curry with deep-fried bread',       'North Indian'),
    ('Pani Puri',            'Crispy puris filled with tangy water and filling',  'Chaat'),
    ('Masala Dosa',          'Crispy crepe with spiced potato filling',           'South Indian'),
    ('Chicken Biryani',      'Fragrant basmati rice with tender chicken',         'Biryani'),
    ('Mango Lassi',          'Creamy mango yogurt smoothie',                      'Beverages'),
    ('Veg Momos',            'Steamed dumplings with mixed vegetables',           'Chinese'),
    ('Idli Sambar',          'Steamed rice cakes with lentil soup',               'South Indian'),
    ('Paneer Tikka',         'Grilled cottage cheese with spices',                'North Indian'),
    ('Fresh Sugarcane Juice', 'Cold-pressed sugarcane with lime and ginger',      'Beverages'),
    ('Chicken Momos',        'Steamed chicken dumplings with chutney',            'Chinese'),
    ('Aloo Tikki',           'Crispy spiced potato patties with chutneys',        'Chaat'),
    ('Mutton Biryani',       'Slow-cooked mutton in aromatic rice',               'Biryani'),
    ('Filter Coffee',        'Traditional South Indian drip coffee',              'Beverages'),
    ('Samosa',               'Crispy pastry filled with spiced potatoes',         'Snacks'),
    ('Kulfi Falooda',        'Traditional Indian ice cream with vermicelli',      'Desserts'),
    ('Bhel Puri',            'Puffed rice mixed with chutneys and vegetables',    'Chaat'),
    ('Medu Vada',            'Crispy lentil doughnuts served with coconut chutney', 'South Indian'),
    ('Egg Roll',             'Paratha wrapped egg with onions and sauces',        'Rolls'),
    ('Tandoori Chai',        'Smoky flavored tea served in earthen pot',          'Beverages'),
    ('Rabri Malaiyyo',       'Fluffy saffron milk foam dessert',                  'Desserts');

-- ============================================================
-- VENDOR_PRODUCT MAPPING (which vendor sells what, at what price)
-- ============================================================
INSERT INTO vendor_product (vendor_id, product_id, price, availability_status) VALUES
    -- Sharma Ji Ka Dhaba
    (1, 1,  80.00,  'available'),   -- Chole Bhature
    (1, 8,  120.00, 'available'),   -- Paneer Tikka
    (1, 14, 20.00,  'available'),   -- Samosa
    (1, 18, 50.00,  'available'),   -- Egg Roll
    -- Raju Chaat Corner
    (2, 2,  40.00,  'available'),   -- Pani Puri
    (2, 11, 50.00,  'available'),   -- Aloo Tikki
    (2, 16, 45.00,  'available'),   -- Bhel Puri
    (2, 14, 15.00,  'available'),   -- Samosa (cheaper here!)
    -- Amma South Indian
    (3, 3,  70.00,  'available'),   -- Masala Dosa
    (3, 7,  50.00,  'available'),   -- Idli Sambar
    (3, 13, 30.00,  'available'),   -- Filter Coffee
    (3, 17, 40.00,  'available'),   -- Medu Vada
    -- Khan Biryani House
    (4, 4,  180.00, 'available'),   -- Chicken Biryani
    (4, 12, 220.00, 'available'),   -- Mutton Biryani
    (4, 8,  150.00, 'available'),   -- Paneer Tikka
    -- Guddu Juice Bar
    (5, 5,  60.00,  'available'),   -- Mango Lassi
    (5, 9,  30.00,  'available'),   -- Sugarcane Juice
    (5, 19, 25.00,  'available'),   -- Tandoori Chai
    -- Pappu Momos
    (6, 6,  60.00,  'available'),   -- Veg Momos
    (6, 10, 80.00,  'available'),   -- Chicken Momos
    (6, 18, 60.00,  'available'),   -- Egg Roll
    -- Lakshmi Tiffin Centre
    (7, 3,  60.00,  'available'),   -- Masala Dosa (cheaper)
    (7, 7,  40.00,  'available'),   -- Idli Sambar
    (7, 17, 35.00,  'available'),   -- Medu Vada
    (7, 13, 25.00,  'available'),   -- Filter Coffee
    -- Baba Kulfi & Ice Cream
    (8, 15, 70.00,  'available'),   -- Kulfi Falooda
    (8, 20, 80.00,  'available'),   -- Rabri Malaiyyo
    (8, 5,  50.00,  'available');   -- Mango Lassi

-- ============================================================
-- CUSTOMERS
-- ============================================================
INSERT INTO customers (user_id, full_name, email, phone) VALUES
    ('rahul_01',   'Rahul Verma',    'rahul@email.com',   '9001234567'),
    ('priya_02',   'Priya Singh',    'priya@email.com',   '9002345678'),
    ('arjun_03',   'Arjun Patel',    'arjun@email.com',   '9003456789'),
    ('sneha_04',   'Sneha Gupta',    'sneha@email.com',   '9004567890'),
    ('vikram_05',  'Vikram Reddy',   'vikram@email.com',  '9005678901');

-- ============================================================
-- ADDRESSES
-- ============================================================
INSERT INTO address (customer_id, address_label, address_details, city, state, pincode) VALUES
    (1, 'Home',   '42, Lajpat Nagar, Block C',       'New Delhi',  'Delhi',       '110024'),
    (1, 'Office', '15, Connaught Place, Floor 3',     'New Delhi',  'Delhi',       '110001'),
    (2, 'Home',   '88, MG Road, Near City Mall',      'Bengaluru',  'Karnataka',   '560001'),
    (3, 'Home',   '23, CG Road, Navrangpura',         'Ahmedabad',  'Gujarat',     '380009'),
    (3, 'PG',     '7, University Road, Hostel B',     'Ahmedabad',  'Gujarat',     '380015'),
    (4, 'Home',   '55, Park Street, Flat 4A',         'Kolkata',    'West Bengal', '700016'),
    (5, 'Home',   '12, Jubilee Hills, Road No. 5',    'Hyderabad',  'Telangana',   '500033');

-- ============================================================
-- SAMPLE ORDERS
-- ============================================================
INSERT INTO orders (order_date, status, total_amount, customer_id, address_id) VALUES
    ('2026-04-10 12:30:00', 'delivered',  260.00, 1, 1),
    ('2026-04-12 19:15:00', 'delivered',  175.00, 2, 3),
    ('2026-04-14 13:00:00', 'confirmed',  350.00, 3, 4),
    ('2026-04-15 20:45:00', 'preparing',  120.00, 1, 2),
    ('2026-04-16 11:00:00', 'pending',    200.00, 4, 6);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
INSERT INTO order_item (order_id, vendor_product_id, quantity, unit_price) VALUES
    -- Order 1: Rahul orders Chole Bhature + Paneer Tikka from Sharma Ji + Pani Puri from Raju
    (1, 1,  2, 80.00),    -- 2x Chole Bhature = 160
    (1, 5,  1, 40.00),    -- 1x Pani Puri = 40
    (1, 16, 1, 60.00),    -- 1x Veg Momos = 60
    -- Order 2: Priya orders Masala Dosa + Filter Coffee from Amma
    (2, 9,  1, 70.00),    -- 1x Masala Dosa = 70
    (2, 11, 1, 30.00),    -- 1x Filter Coffee = 30
    (2, 15, 1, 70.00),    -- 1x Kulfi Falooda = 70 (from Baba)
    -- Order 3: Arjun orders Biryani combo
    (3, 13, 1, 180.00),   -- 1x Chicken Biryani = 180
    (3, 14, 1, 220.00),   -- 1x Mutton Biryani = 220 (for friend, takeaway)
    -- Order 4: Rahul quick lunch
    (4, 5,  2, 40.00),    -- 2x Pani Puri = 80
    (4, 6,  1, 50.00),    -- 1x Aloo Tikki = 50 (adjusted total slightly for demonstration)
    -- Order 5: Sneha order
    (5, 19, 2, 60.00),    -- 2x Veg Momos = 120
    (5, 20, 1, 80.00);    -- 1x Chicken Momos = 80

-- ============================================================
-- INVENTORY
-- ============================================================
INSERT INTO inventory (vendor_product_id, stock_quantity) VALUES
    (1,  50),   (2,  30),   (3,  100),  (4,  40),
    (5,  200),  (6,  100),  (7,  150),  (8,  80),
    (9,  60),   (10, 80),   (11, 70),   (12, 50),
    (13, 25),   (14, 20),   (15, 35),
    (16, 40),   (17, 45),   (18, 60),
    (19, 80),   (20, 90),   (21, 55),
    (22, 70),   (23, 90),   (24, 65),   (25, 50),
    (26, 40),   (27, 35),   (28, 55);

-- ============================================================
-- ORDER_VENDOR (5NF — which vendors involved in each order)
-- ============================================================
INSERT INTO order_vendor (order_id, vendor_id) VALUES
    (1, 1),   -- Order 1 involves Sharma Ji
    (1, 2),   -- Order 1 involves Raju Chaat
    (1, 6),   -- Order 1 involves Pappu Momos
    (2, 3),   -- Order 2 involves Amma South Indian
    (2, 8),   -- Order 2 involves Baba Kulfi
    (3, 4),   -- Order 3 involves Khan Biryani
    (4, 2),   -- Order 4 involves Raju Chaat
    (5, 6);   -- Order 5 involves Pappu Momos
