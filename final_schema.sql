-- =========================
-- VIRTUAL SOFTWARE HOUSE - ENHANCED DATABASE SCHEMA
-- Complete Schema with All Portal Features
-- =========================

CREATE DATABASE IF NOT EXISTS virtual_software_house;
USE virtual_software_house;

-- =========================
-- USERS & ROLE-SPECIFIC PROFILES
-- =========================

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('client','admin','manager','developer') DEFAULT 'client',
  stripe_customer_id VARCHAR(255) NULL,
  blocked TINYINT(1) DEFAULT 0,
  wallet_balance DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Client profiles
CREATE TABLE IF NOT EXISTS client_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  profile_picture VARCHAR(255) NULL,
  bio TEXT NULL,
  company VARCHAR(150) NULL,
  phone VARCHAR(20) NULL,
  UNIQUE KEY unique_client (client_id),
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admin profiles
CREATE TABLE IF NOT EXISTS admin_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  profile_picture VARCHAR(255) NULL,
  bio TEXT NULL,
  UNIQUE KEY unique_admin (admin_id),
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Manager profiles
CREATE TABLE IF NOT EXISTS manager_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  manager_id INT NOT NULL,
  profile_picture VARCHAR(255) NULL,
  bio TEXT NULL,
  department VARCHAR(100) NULL,
  UNIQUE KEY unique_manager (manager_id),
  FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Developer profiles
CREATE TABLE IF NOT EXISTS developer_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  developer_id INT NOT NULL,
  profile_picture VARCHAR(255) NULL,
  bio TEXT NULL,
  skills TEXT NULL,
  years_of_experience INT NULL,
  github_profile VARCHAR(255) NULL,
  linkedin_profile VARCHAR(255) NULL,
  UNIQUE KEY unique_developer (developer_id),
  FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- PROJECTS & MANAGEMENT
-- =========================

CREATE TABLE IF NOT EXISTS projects (
  project_id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  project_name VARCHAR(150) NOT NULL,
  short_description TEXT NULL,
  developers_required INT NULL,
  payment_amount DECIMAL(10,2) NULL,
  due_date DATE NULL,
  project_type VARCHAR(50) NULL,
  overall_progress INT DEFAULT 0,
  status ENUM('Pending','Approved','In Progress','Review','Completed') NOT NULL DEFAULT 'Pending',
  file_path VARCHAR(255) NULL,
  description TEXT NULL,
  manager_id INT NULL,
  manager_notes TEXT NULL,
  github_url VARCHAR(255) NULL,
  documentation_url VARCHAR(255) NULL,
  manager_image_path VARCHAR(255) NULL,
  approved_by INT NULL,
  approved_at TIMESTAMP NULL,
  completion_notes TEXT NULL,
  completed_at TIMESTAMP NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_project_views (
  view_id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  project_id INT NOT NULL,
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_developers (
  project_id INT NOT NULL,
  developer_id INT NOT NULL,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id, developer_id),
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- MESSAGING SYSTEM (Production-Ready)
-- =========================

CREATE TABLE IF NOT EXISTS conversations (
  conversation_id INT AUTO_INCREMENT PRIMARY KEY,
  user1_id INT NOT NULL,
  user2_id INT NOT NULL,
  last_message_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_conversation (user1_id, user2_id),
  INDEX idx_user1 (user1_id),
  INDEX idx_user2 (user2_id),
  INDEX idx_last_message (last_message_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  message_id INT AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT NOT NULL,
  sender_id INT NOT NULL,
  body TEXT NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_conversation (conversation_id),
  INDEX idx_sent_at (sent_at ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- MILESTONES & TASKS
-- =========================

CREATE TABLE IF NOT EXISTS milestones (
  milestone_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  due_date DATE,
  progress INT DEFAULT 0,
  status ENUM('Not Started','In Progress','Completed') DEFAULT 'Not Started',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS developer_tasks (
  task_id INT AUTO_INCREMENT PRIMARY KEY,
  developer_id INT NOT NULL,
  created_by_manager_id INT NULL,
  project_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NULL,
  priority ENUM('Low','Medium','High','Critical') DEFAULT 'Medium',
  status ENUM('Pending','In Progress','Blocked','Completed') DEFAULT 'Pending',
  blocked_reason TEXT NULL,
  progress_notes TEXT NULL,
  due_date DATE NULL,
  start_date DATE NULL,
  completion_date DATE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by_manager_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  INDEX idx_task_project (project_id),
  INDEX idx_task_developer (developer_id),
  INDEX idx_task_creator (created_by_manager_id),
  INDEX idx_task_status (status),
  INDEX idx_task_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS work_logs (
  log_id INT AUTO_INCREMENT PRIMARY KEY,
  developer_id INT NOT NULL,
  project_id INT NULL,
  date DATE NOT NULL,
  hours DECIMAL(4,1) NOT NULL,
  task_description TEXT NOT NULL,
  status ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
  approved_by INT NULL,
  approved_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE SET NULL,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- NOTIFICATIONS & ALERTS
-- =========================

CREATE TABLE IF NOT EXISTS notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('mention','project_update','task_assigned','approval','system') NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  related_id INT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_unread (user_id, is_read),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- SUPPORT SYSTEM (Enhanced Help Desk)
-- =========================

CREATE TABLE IF NOT EXISTS support_tickets (
  ticket_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_number VARCHAR(20) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  subject VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category ENUM('Technical','Billing','General','Other') DEFAULT 'General',
  status ENUM('Open','In Progress','Resolved','Closed') DEFAULT 'Open',
  priority ENUM('Low','Medium','High','Urgent') DEFAULT 'Medium',
  assigned_to INT NULL,
  last_response_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_user (user_id),
  INDEX idx_ticket_number (ticket_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS support_ticket_messages (
  message_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  sender_id INT NOT NULL,
  sender_role ENUM('client','admin','manager','developer') NOT NULL,
  message TEXT NOT NULL,
  attachment_url VARCHAR(255) NULL,
  is_internal_note TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES support_tickets(ticket_id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ticket (ticket_id),
  INDEX idx_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS support_ticket_activity (
  activity_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  user_id INT NOT NULL,
  action VARCHAR(100) NOT NULL,
  details TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES support_tickets(ticket_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ticket (ticket_id),
  INDEX idx_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS support_ticket_replies (
  reply_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  user_id INT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES support_tickets(ticket_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ticket (ticket_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- PAYMENTS
-- =========================

CREATE TABLE IF NOT EXISTS payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('Pending','Paid','Overdue','Cancelled') DEFAULT 'Pending',
  due_date DATE NULL,
  paid_date DATE NULL,
  payment_method VARCHAR(50) NULL,
  transaction_id VARCHAR(100) NULL,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  INDEX idx_status (status),
  INDEX idx_project (project_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- WALLET TRANSACTIONS (Audit Trail)
-- =========================

CREATE TABLE IF NOT EXISTS wallet_transactions (
  transaction_id INT AUTO_INCREMENT PRIMARY KEY,
  from_user_id INT NULL,
  to_user_id INT NULL,
  amount DECIMAL(10,2) NOT NULL,
  transaction_type ENUM(
    'project_approval',
    'admin_to_manager',
    'admin_to_developer',
    'withdrawal_request',
    'withdrawal_processed',
    'withdrawal_rejected',
    'refund',
    'manual_adjustment',
    'wallet_deposit'
  ) NOT NULL,
  reference_id INT NULL,
  description TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_from_user (from_user_id),
  INDEX idx_to_user (to_user_id),
  INDEX idx_type (transaction_type),
  INDEX idx_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- WITHDRAWAL REQUESTS (Admin-Approved Payouts)
-- =========================

CREATE TABLE IF NOT EXISTS withdrawal_requests (
  withdrawal_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method ENUM('bank', 'paypal', 'stripe', 'crypto') NOT NULL,
  destination_details JSON NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'processed') DEFAULT 'pending',
  admin_note TEXT NULL,
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP NULL,
  processed_by INT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (processed_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_requested_at (requested_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- FILE ATTACHMENTS
-- =========================

CREATE TABLE IF NOT EXISTS file_attachments (
  attachment_id INT AUTO_INCREMENT PRIMARY KEY,
  entity_type ENUM('message','ticket','project') NOT NULL,
  entity_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  file_size INT NULL,
  mime_type VARCHAR(100) NULL,
  uploaded_by INT NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_entity (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- ACTIVITY LOGS
-- =========================

CREATE TABLE IF NOT EXISTS activity_logs (
  log_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NULL,
  user_id INT NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NULL,
  entity_id INT NULL,
  details TEXT NULL,
  ip_address VARCHAR(45) NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- USER SETTINGS
-- =========================

CREATE TABLE IF NOT EXISTS user_settings (
  user_id INT PRIMARY KEY,
  theme ENUM('light','dark','auto') DEFAULT 'light',
  email_notifications TINYINT(1) DEFAULT 1,
  push_notifications TINYINT(1) DEFAULT 1,
  chat_sound TINYINT(1) DEFAULT 1,
  language VARCHAR(10) DEFAULT 'en',
  timezone VARCHAR(50) DEFAULT 'UTC',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- PROJECT UPDATES (Manager to Client Communication)
-- =========================

CREATE TABLE IF NOT EXISTS project_updates (
  update_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  manager_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  progress_percentage INT DEFAULT 0,
  update_type ENUM('milestone','status','general','completion') DEFAULT 'general',
  attachment_path VARCHAR(255) NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_project (project_id),
  INDEX idx_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- CODE COMMITS (Developer Activity Tracking)
-- =========================

CREATE TABLE IF NOT EXISTS code_commits (
  commit_id INT AUTO_INCREMENT PRIMARY KEY,
  developer_id INT NOT NULL,
  project_id INT NOT NULL,
  commit_hash VARCHAR(100) NOT NULL,
  commit_message TEXT NOT NULL,
  files_changed INT DEFAULT 0,
  lines_added INT DEFAULT 0,
  lines_deleted INT DEFAULT 0,
  branch_name VARCHAR(100) NULL,
  commit_date TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  INDEX idx_developer (developer_id),
  INDEX idx_project (project_id),
  INDEX idx_commit_date (commit_date DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- INVOICES & PAYMENTS (Enhanced)
-- =========================

CREATE TABLE IF NOT EXISTS invoices (
  invoice_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  client_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  status ENUM('Unpaid', 'Paid', 'Overdue', 'Draft') DEFAULT 'Draft',
  due_date DATE,
  issued_date DATE DEFAULT (CURRENT_DATE),
  pdf_url VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoice_items (
  item_id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantity DECIMAL(10, 2) DEFAULT 1,
  rate DECIMAL(10, 2) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(invoice_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- APPROVALS SYSTEM
-- =========================

CREATE TABLE IF NOT EXISTS approvals (
  approval_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  requester_id INT NOT NULL,
  approver_id INT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  resource_type ENUM('Milestone', 'Document', 'Design', 'Other') NOT NULL,
  resource_id INT,
  status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
  feedback TEXT,
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  acted_at TIMESTAMP NULL,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- PAYMENT METHODS & TRANSACTIONS
-- =========================

CREATE TABLE IF NOT EXISTS payment_methods (
  method_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  provider VARCHAR(50) DEFAULT 'stripe',
  brand VARCHAR(50) NOT NULL,
  last4 VARCHAR(4) NOT NULL,
  exp_month INT NOT NULL,
  exp_year INT NOT NULL,
  stripe_payment_method_id VARCHAR(255) NULL,
  is_default TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS transactions (
  transaction_id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  status ENUM('Success', 'Failed', 'Pending') DEFAULT 'Pending',
  payment_method_id INT NULL,
  stripe_payment_intent_id VARCHAR(255) NULL,
  transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(invoice_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (payment_method_id) REFERENCES payment_methods(method_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================
-- DATABASE USER
-- =========================

CREATE USER IF NOT EXISTS 'appuser'@'localhost' IDENTIFIED BY 'app123';
GRANT ALL PRIVILEGES ON virtual_software_house.* TO 'appuser'@'localhost';
FLUSH PRIVILEGES;

-- =========================
-- SAMPLE DATA (Password: 123321qwe)
-- =========================
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS wallet_balance DECIMAL(10,2) NOT NULL DEFAULT 0.00;

INSERT INTO users (name, email, password, role) VALUES 
('Admin User', 'fahadkhalid790@gmail.com', '$2b$10$/nMS981gdHIZSLUABvtYZOI7lLViVM/WflUFlTDptaJ7Cxgn6TpGa', 'admin'),
('John Manager', 'fahadkhalid@gmail.com', '$2b$10$/nMS981gdHIZSLUABvtYZOI7lLViVM/WflUFlTDptaJ7Cxgn6TpGa', 'manager'),
('Alice Developer', 'fahadkhalid11@gmail.com', '$2b$10$/nMS981gdHIZSLUABvtYZOI7lLViVM/WflUFlTDptaJ7Cxgn6TpGa', 'developer'),
('Client User', 'fahadkhalid7490@gmail.com', '$2b$10$/nMS981gdHIZSLUABvtYZOI7lLViVM/WflUFlTDptaJ7Cxgn6TpGa', 'client')
ON DUPLICATE KEY UPDATE name = name;

-- =========================
-- WALLET BALANCE TEST DATA
-- =========================
-- Add $10,000 to test client accounts for wallet balance testing

-- Update balance for primary test client (fahadmirza7490@gmail.com)



-- =========================
-- VERIFICATION QUERIES
-- =========================

-- Verify all users and their wallet balances
SELECT id, name, email, role, wallet_balance 
FROM users 
ORDER BY role, email;

-- Verify projects exist
SELECT * FROM projects;

-- Verify managers exist
SELECT * FROM users WHERE role = 'client';

