-- =========================
-- TASK MANAGEMENT SYSTEM - SIMPLE MIGRATION
-- Add new columns only (no constraint changes)
-- =========================

USE virtual_software_house;

-- Add new columns for enhanced task management
ALTER TABLE developer_tasks 
  ADD COLUMN IF NOT EXISTS created_by_manager_id INT NULL AFTER developer_id;

ALTER TABLE developer_tasks 
  ADD COLUMN IF NOT EXISTS blocked_reason TEXT NULL;

ALTER TABLE developer_tasks 
  ADD COLUMN IF NOT EXISTS progress_notes TEXT NULL;

ALTER TABLE developer_tasks 
  ADD COLUMN IF NOT EXISTS start_date DATE NULL;

ALTER TABLE developer_tasks 
  ADD COLUMN IF NOT EXISTS completion_date DATE NULL;

-- Update status enum to include new statuses  
ALTER TABLE developer_tasks 
  MODIFY COLUMN status ENUM('Pending','In Progress','Blocked','Completed') DEFAULT 'Pending';

-- Update existing status values
UPDATE developer_tasks SET status = 'Pending' WHERE status NOT IN ('Pending','In Progress','Blocked','Completed');

-- Ensure priority enum includes all levels
ALTER TABLE developer_tasks 
  MODIFY COLUMN priority ENUM('Low','Medium','High','Critical') DEFAULT 'Medium';

-- Add foreign key for task creator if not exists
SET @query = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
   WHERE TABLE_SCHEMA = 'virtual_software_house' 
   AND TABLE_NAME = 'developer_tasks' 
   AND COLUMN_NAME = 'created_by_manager_id' 
   AND REFERENCED_TABLE_NAME IS NOT NULL) = 0,
  'ALTER TABLE developer_tasks ADD CONSTRAINT fk_task_creator FOREIGN KEY (created_by_manager_id) REFERENCES users(id) ON DELETE SET NULL',
  'SELECT "FK already exists" as message'
));
PREPARE stmt FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_task_project ON developer_tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_task_developer ON developer_tasks(developer_id);
CREATE INDEX IF NOT EXISTS idx_task_creator ON developer_tasks(created_by_manager_id);
CREATE INDEX IF NOT EXISTS idx_task_status ON developer_tasks(status);
CREATE INDEX IF NOT EXISTS idx_task_priority ON developer_tasks(priority);

-- Clear demo tasks (optional - delete all existing tasks for clean start)
-- Uncomment next line if you want to start fresh:
-- DELETE FROM developer_tasks;

-- Verification
SELECT 'Migration completed successfully!' as message;
DESCRIBE developer_tasks;
