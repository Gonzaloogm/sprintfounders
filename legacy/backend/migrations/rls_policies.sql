-- Sprint 0: Row Level Security for multi-tenant workspaces
-- Run this in Supabase SQL Editor (one-time migration)

-- 1. Add user_id column if not present
ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS user_id VARCHAR(36);
CREATE INDEX IF NOT EXISTS idx_workspaces_user_id ON workspaces(user_id);

-- 2. Enable RLS
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- 3. Policies: auth.uid() matches user_id
CREATE POLICY "users_select_own" ON workspaces FOR SELECT
  USING (auth.uid()::text = user_id);
CREATE POLICY "users_insert_own" ON workspaces FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "users_update_own" ON workspaces FOR UPDATE
  USING (auth.uid()::text = user_id);
CREATE POLICY "users_delete_own" ON workspaces FOR DELETE
  USING (auth.uid()::text = user_id);

-- 4. RLS for project_events (via workspace ownership)
ALTER TABLE project_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_select_own_events" ON project_events FOR SELECT
  USING (workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid()::text));
CREATE POLICY "users_insert_own_events" ON project_events FOR INSERT
  WITH CHECK (workspace_id IN (SELECT id FROM workspaces WHERE user_id = auth.uid()::text));
