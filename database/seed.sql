USE midnight_barrel;

INSERT INTO categories (id, name, slug, description) VALUES
(1, 'Whiskey', 'whiskey', 'Oak, smoke, rye, bourbon, and barrel-aged signatures.'),
(2, 'Vodka', 'vodka', 'Clean spirits, crisp martinis, mules, and infused pours.'),
(3, 'Beer', 'beer', 'Craft drafts, dark lagers, wheat beers, and lounge-ready bottles.'),
(4, 'Wine', 'wine', 'Velvet reds, bright whites, sparkling pours, and sangria rituals.'),
(5, 'Rum', 'rum', 'Island spice, molasses depth, tiki textures, and premium reserves.'),
(6, 'Tequila', 'tequila', 'Agave-forward classics, citrus lifts, and highland expressions.'),
(7, 'Gin', 'gin', 'Botanical highballs, tonics, martinis, and aromatic spritzes.'),
(8, 'Cocktails', 'cocktails', 'Signature mixed drinks built for late-night discovery.'),
(9, 'Mocktails', 'mocktails', 'Zero-proof drinks with layered flavor and polished presentation.'),
(10, 'Premium Specials', 'premium-specials', 'Rare bottles, house rituals, and top-shelf builds.');

INSERT INTO admins (id, name, email, password_hash) VALUES
(1, 'Midnight Admin', 'admin@midnightbarrel.com', 'scrypt:32768:8:1$RLBwtDP5DOA6i2IR$c3497e3bd661ef87a885667515f625ac00ac217405f601934cd1d3b0d777bdf8a4ed67b404f3531b849f45c63903ac867cfea94d61ebcf663c7c1f5e2b5afe40');

INSERT INTO users (id, name, email, password_hash, phone, preferred_categories, alcohol_preference, email_verified) VALUES
(1, 'Avery Stone', 'guest@midnightbarrel.com', 'scrypt:32768:8:1$hk1nACiSbTr7zAw1$ae2aca0d29111e83a136b57d4d7df097826569cbe09963227839c3dca4ec4b50904b502720a0fa0ccb8fbc2ead82ed1055bcb1cf35d12cc91aab7bb78139196a', '+1 555 0147', JSON_ARRAY('Whiskey', 'Cocktails', 'Premium Specials'), 'spirit-forward', TRUE);

INSERT INTO drinks
(id, name, category_id, alcohol_percentage, ingredients, description, price, rating, is_available, image_url, serving_style, calories, origin_history, featured, trending)
VALUES
(1, 'Smoked Maple Old Fashioned', 1, 38.00, 'Bourbon|Maple Demerara|Aromatic Bitters|Orange Oil|Cherry Smoke', 'A polished old fashioned with maple warmth, citrus snap, and a dramatic smoked finish.', 18.00, 4.90, TRUE, 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?auto=format&fit=crop&w=1400&q=85', 'Rocks glass over a clear cube', 185, 'Inspired by early 19th-century whiskey cocktails, this house version leans into barrel smoke and maple sweetness.', TRUE, TRUE),
(2, 'Velvet Espresso Martini', 2, 22.00, 'Vodka|Cold Brew|Coffee Liqueur|Vanilla|Sea Salt Foam', 'Silky, caffeinated, and balanced with a salted foam that keeps the finish sharp.', 17.00, 4.80, TRUE, 'https://images.unsplash.com/photo-1575023782549-62ca0d244b39?auto=format&fit=crop&w=1400&q=85', 'Chilled coupe with coffee bean garnish', 210, 'A Midnight Barrel take on the 1980s London classic created for late-night energy.', TRUE, TRUE),
(3, 'Black Lager Reserve', 3, 5.40, 'Dark Malt|Lager Yeast|Noble Hops|Filtered Water', 'A crisp dark lager with roasted malt, clean bitterness, and a satin-black pour.', 9.50, 4.50, TRUE, 'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=1400&q=85', 'Frosted pilsner glass', 160, 'Built from Central European lager traditions with a modern craft malt profile.', FALSE, TRUE),
(4, 'Bordeaux Velvet Pour', 4, 13.80, 'Cabernet Sauvignon|Merlot|Cabernet Franc', 'A generous red blend with black cherry, graphite, and a softly structured finish.', 16.00, 4.70, TRUE, 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1400&q=85', 'Large bowl stemware', 125, 'Modeled after left-bank Bordeaux blends, poured with a lounge-friendly richness.', FALSE, FALSE),
(5, 'Spiced Caribbean Highball', 5, 18.00, 'Aged Rum|Ginger Beer|Lime|Allspice Dram|Mint', 'A tall, vivid highball with rum spice, bright citrus, and a cooling mint lift.', 15.50, 4.60, TRUE, 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=1400&q=85', 'Highball glass over cracked ice', 195, 'A nod to Caribbean rum culture and the spice-forward highballs popularized in tropical bars.', FALSE, TRUE),
(6, 'Silver Agave Paloma', 6, 17.00, 'Blanco Tequila|Grapefruit|Lime|Pink Salt|Soda', 'Fresh grapefruit, mineral salt, and bright tequila in a clean sparkling profile.', 15.00, 4.70, TRUE, 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=1400&q=85', 'Salt-rimmed Collins glass', 170, 'The Paloma is a Mexican staple; this version keeps it dry, crisp, and aromatic.', TRUE, FALSE),
(7, 'Botanical Midnight G&T', 7, 16.00, 'London Dry Gin|Mediterranean Tonic|Juniper|Rosemary|Lemon Peel', 'A fragrant gin and tonic with herbaceous lift and a clean quinine finish.', 14.00, 4.50, TRUE, 'https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=1400&q=85', 'Balloon glass with large ice', 145, 'Rooted in British colonial tonic traditions, refined here with modern Mediterranean aromatics.', FALSE, FALSE),
(8, 'Barrel-Aged Negroni', 8, 24.00, 'Gin|Sweet Vermouth|Bitter Aperitivo|Oak Barrel Rest', 'A rounded Negroni with softened bitterness, orange depth, and polished oak notes.', 19.00, 4.90, TRUE, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1400&q=85', 'Rocks glass with orange coin', 190, 'The Negroni emerged in Florence in the early 20th century; barrel aging gives this version lounge texture.', TRUE, TRUE),
(9, 'Lychee Nocturne Spritz', 9, 0.00, 'Lychee|White Tea|Lime|Elderflower|Sparkling Water', 'A zero-proof spritz with floral fruit, tea tannin, and a clean sparkling close.', 11.00, 4.60, TRUE, 'https://images.unsplash.com/photo-1546171753-97d7676e4602?auto=format&fit=crop&w=1400&q=85', 'Stemless spritz glass', 95, 'Created for guests who want a crafted, adult-feeling drink without alcohol.', TRUE, FALSE),
(10, 'Gold Label Caviar Martini', 10, 28.00, 'Ultra-Premium Vodka|Dry Vermouth|Lemon Oil|Caviar Pearl Garnish', 'A top-shelf martini ritual with icy texture, citrus precision, and a savory finish.', 34.00, 5.00, TRUE, 'https://images.unsplash.com/photo-1605270012917-bf157c5a9541?auto=format&fit=crop&w=1400&q=85', 'Frozen martini glass with sidecar', 230, 'A luxury riff on the classic martini, designed as Midnight Barrel''s statement order.', TRUE, TRUE),
(11, 'Midnight Mule', 2, 14.00, 'Vodka|Ginger Beer|Charred Lime|Black Pepper Tincture', 'A colder, darker mule with ginger heat, charred citrus, and a peppery snap.', 14.50, 4.40, TRUE, 'https://images.unsplash.com/photo-1587223962930-cb7f31384c19?auto=format&fit=crop&w=1400&q=85', 'Copper mug with crushed ice', 180, 'The Moscow Mule became famous in the 1940s; this version sharpens it for a late-night bar.', FALSE, FALSE),
(12, 'Crimson Sangria Royale', 4, 11.00, 'Red Wine|Citrus|Brandy|Spiced Berry Reduction|Sparkling Float', 'A wine cocktail with berry depth, citrus brightness, and a celebratory sparkling lift.', 13.50, 4.30, TRUE, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1400&q=85', 'Wine glass over clear ice', 175, 'Sangria traces back to Spanish wine punches; this royale style adds a premium sparkling finish.', FALSE, FALSE);

INSERT INTO bar_tables (id, table_number, zone, seats, qr_token, is_active) VALUES
(1, 'T1', 'Main Lounge', 2, 'table-t1-midnight', TRUE),
(2, 'T2', 'Main Lounge', 4, 'table-t2-midnight', TRUE),
(3, 'V1', 'VIP Alcove', 4, 'table-v1-midnight', TRUE),
(4, 'B1', 'Bar Rail', 2, 'table-b1-midnight', TRUE);

INSERT INTO inventory (drink_id, quantity, unit, reorder_level) VALUES
(1, 64, 'servings', 12), (2, 58, 'servings', 12), (3, 120, 'servings', 18),
(4, 72, 'servings', 12), (5, 83, 'servings', 12), (6, 69, 'servings', 12),
(7, 88, 'servings', 12), (8, 46, 'servings', 10), (9, 91, 'servings', 12),
(10, 24, 'servings', 8), (11, 75, 'servings', 12), (12, 68, 'servings', 12);

INSERT INTO favorites (user_id, drink_id) VALUES
(1, 1), (1, 8), (1, 10);

INSERT INTO reviews (user_id, drink_id, rating, comment) VALUES
(1, 1, 5, 'Smoke, citrus, and maple land in exactly the right order.'),
(1, 8, 5, 'Smooth but still bitter enough to feel like a real Negroni.'),
(1, 9, 4, 'Zero-proof but still feels special and grown-up.');

INSERT INTO orders (id, user_id, table_id, status, payment_status, subtotal, tax, service_fee, total) VALUES
(1, 1, 1, 'completed', 'paid', 47.00, 3.76, 2.35, 53.11),
(2, 1, 3, 'served', 'paid', 34.00, 2.72, 1.70, 38.42),
(3, 1, 4, 'preparing', 'pending', 34.00, 2.72, 1.70, 38.42);

INSERT INTO order_items (order_id, drink_id, quantity, unit_price, line_total) VALUES
(1, 1, 2, 18.00, 36.00),
(1, 9, 1, 11.00, 11.00),
(2, 8, 1, 19.00, 19.00),
(2, 6, 1, 15.00, 15.00),
(3, 10, 1, 34.00, 34.00);

INSERT INTO bookings (user_id, name, email, phone, booking_date, booking_time, guests, table_type, special_requests, status) VALUES
(1, 'Avery Stone', 'guest@midnightbarrel.com', '+1 555 0147', DATE_ADD(CURDATE(), INTERVAL 2 DAY), '21:00:00', 4, 'VIP Booth', 'Celebration pour service', 'approved'),
(1, 'Avery Stone', 'guest@midnightbarrel.com', '+1 555 0147', DATE_ADD(CURDATE(), INTERVAL 5 DAY), '20:30:00', 2, 'Window Lounge', 'Quiet corner requested', 'pending');

INSERT INTO payments (user_id, order_id, amount, currency, provider, provider_order_id, provider_payment_id, receipt_number, method, status, invoice_url) VALUES
(1, 1, 53.11, 'INR', 'razorpay', 'order_demo_001', 'pay_demo_001', 'MB-0001', 'razorpay', 'paid', '/api/payments/1/invoice'),
(1, 2, 38.42, 'INR', 'razorpay', 'order_demo_002', 'pay_demo_002', 'MB-0002', 'razorpay', 'paid', '/api/payments/2/invoice');

INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_redemptions, redemptions, is_active) VALUES
('VELVET10', '10% off late-night orders', 'percent', 10.00, 50.00, 200, 0, TRUE),
('VIP750', 'Flat 750 INR off premium table service', 'flat', 750.00, 5000.00, 40, 0, TRUE);

INSERT INTO notifications (user_id, title, message, type, is_read) VALUES
(1, 'Welcome to Midnight Barrel', 'Your profile is active and ready for bookings.', 'account', FALSE),
(1, 'Tonight''s feature', 'Barrel-Aged Negroni is trending in the lounge.', 'marketing', FALSE),
(NULL, 'House notice', 'Live jazz starts at 9 PM in the main lounge.', 'broadcast', FALSE);

INSERT INTO loyalty_points (user_id, points, reason, reference_type, reference_id) VALUES
(1, 53, 'Order #1 reward', 'order', 1),
(1, 38, 'Order #2 reward', 'order', 2),
(1, 38, 'Order #3 reward', 'order', 3);

INSERT INTO chatbot_logs (user_id, mood, message, response) VALUES
(1, 'celebration', 'I want something premium and smooth.', 'For a celebration mood, I would pour Gold Label Caviar Martini, Barrel-Aged Negroni, and Bordeaux Velvet Pour.');
