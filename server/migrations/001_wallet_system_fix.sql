-- =====================================================================
-- WALLET SYSTEM CRITICAL FIX - DATABASE MIGRATION
-- Adds missing columns for withdrawal locking and wallet status
-- =====================================================================

USE virtual_software_house;

-- =====================================================================
-- 1. Add amount_locked column to withdrawal_requests
-- =====================================================================
-- This prevents double-spending by tracking if withdrawal amount is locked

ALTER TABLE withdrawal_requests
ADD COLUMN IF NOT EXISTS amount_locked TINYINT(1) DEFAULT 0 
AFTER status;

-- Update existing pending withdrawals to lock their amounts
UPDATE withdrawal_requests 
SET amount_locked = 1 
WHERE status = 'pending';

-- =====================================================================
-- 2. Add wallet_status column to users table
-- =====================================================================
-- Proper status management for wallets (active, blocked, frozen)

ALTER TABLE users
ADD COLUMN IF NOT EXISTS wallet_status ENUM('active', 'blocked', 'frozen') DEFAULT 'active'
AFTER wallet_balance;

-- Migrate existing blocked users
UPDATE users 
SET wallet_status = 'blocked' 
WHERE blocked = 1;

UPDATE users 
SET wallet_status = 'active' 
WHERE blocked = 0 OR blocked IS NULL;

-- =====================================================================
-- 3. Add indexes for performance
-- =====================================================================

-- Index for quickly finding locked withdrawal amounts for a user
ALTER TABLE withdrawal_requests
ADD INDEX IF NOT EXISTS idx_user_locked (user_id, amount_locked, status);

-- Index for wallet status checks
ALTER TABLE users
ADD INDEX IF NOT EXISTS idx_wallet_status (wallet_status);

-- =====================================================================
-- VERIFICATION QUERIES
-- =====================================================================

-- Verify withdrawal_requests schema
DESCRIBE withdrawal_requests;

-- Verify users schema
DESCRIBE users;

-- Check locked withdrawals
SELECT 
    user_id, 
    COUNT(*) as pending_count,
    SUM(amount) as total_locked
FROM withdrawal_requests 
WHERE status = 'pending' AND amount_locked = 1
GROUP BY user_id;

-- Check wallet statuses
SELECT 
    wallet_status,
    COUNT(*) as count
FROM users
GROUP BY wallet_status;

SELECT '✅ Migration complete!' as status;
