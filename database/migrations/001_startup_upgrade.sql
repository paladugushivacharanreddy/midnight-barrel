USE midnight_barrel;

ALTER TABLE users
  ADD COLUMN alcohol_preference VARCHAR(80) NULL AFTER preferred_categories,
  ADD COLUMN email_verified BOOLEAN DEFAULT FALSE AFTER alcohol_preference,
  ADD COLUMN verification_token VARCHAR(160) NULL AFTER email_verified,
  ADD COLUMN reset_token VARCHAR(160) NULL AFTER verification_token,
  ADD COLUMN reset_token_expires DATETIME NULL AFTER reset_token;

ALTER TABLE users
  ADD INDEX idx_users_verification_token (verification_token),
  ADD INDEX idx_users_reset_token (reset_token);

CREATE TABLE IF NOT EXISTS bar_tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_number VARCHAR(30) NOT NULL UNIQUE,
  zone VARCHAR(80) DEFAULT 'Main Lounge',
  seats INT DEFAULT 2,
  qr_token VARCHAR(160) NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_bar_tables_qr_token (qr_token)
);

ALTER TABLE orders
  ADD COLUMN table_id INT NULL AFTER user_id,
  ADD COLUMN payment_status VARCHAR(40) DEFAULT 'pending' AFTER status;

ALTER TABLE orders
  ADD INDEX idx_orders_table (table_id),
  ADD INDEX idx_orders_payment_status (payment_status);

ALTER TABLE orders
  ADD CONSTRAINT fk_orders_table FOREIGN KEY (table_id) REFERENCES bar_tables(id);

CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  guests INT NOT NULL DEFAULT 2,
  table_type VARCHAR(80) DEFAULT 'Lounge Table',
  special_requests TEXT,
  status VARCHAR(40) DEFAULT 'pending',
  admin_note TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_bookings_user (user_id),
  INDEX idx_bookings_date (booking_date),
  INDEX idx_bookings_status (status)
);

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  order_id INT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'INR',
  provider VARCHAR(40) DEFAULT 'razorpay',
  provider_order_id VARCHAR(160),
  provider_payment_id VARCHAR(160),
  receipt_number VARCHAR(80) UNIQUE,
  method VARCHAR(60),
  status VARCHAR(40) DEFAULT 'created',
  failure_reason VARCHAR(255),
  invoice_url VARCHAR(500),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  INDEX idx_payments_user (user_id),
  INDEX idx_payments_order (order_id),
  INDEX idx_payments_status (status)
);

CREATE TABLE IF NOT EXISTS coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  description VARCHAR(255),
  discount_type VARCHAR(20) DEFAULT 'percent',
  discount_value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) DEFAULT 0,
  max_redemptions INT DEFAULT 100,
  redemptions INT DEFAULT 0,
  starts_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  title VARCHAR(140) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(40) DEFAULT 'system',
  is_read BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS loyalty_points (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  points INT NOT NULL,
  reason VARCHAR(180) NOT NULL,
  reference_type VARCHAR(60),
  reference_id INT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_loyalty_points_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chatbot_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  mood VARCHAR(80),
  message TEXT NOT NULL,
  response TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chatbot_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  actor_role VARCHAR(40) NOT NULL,
  actor_id INT NULL,
  action VARCHAR(120) NOT NULL,
  entity VARCHAR(80) NOT NULL,
  entity_id INT NULL,
  metadata JSON NULL,
  ip_address VARCHAR(80),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
