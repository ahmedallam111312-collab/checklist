-- 007_checklist_photos.sql
-- Adds checklist_photos JSONB array on public.procedures to display whole-photo
-- procedural checklist sheets, while critical steps are shown as dedicated text points.

ALTER TABLE public.procedures
  ADD COLUMN IF NOT EXISTS checklist_photos JSONB NOT NULL DEFAULT '[]'::jsonb;
