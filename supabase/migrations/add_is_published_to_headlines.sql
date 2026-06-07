-- Add is_published column to headlines
-- Run this in Supabase SQL editor before deploying the moderation feature.
ALTER TABLE headlines ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT FALSE;

-- Index for filtering published headlines efficiently
CREATE INDEX IF NOT EXISTS idx_headlines_is_published ON headlines (is_published, created_at DESC);
