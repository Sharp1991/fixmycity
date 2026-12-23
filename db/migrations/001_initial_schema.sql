CREATE TABLE public.schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.categories (
  id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.reports (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reference_year SMALLINT NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_TIMESTAMP)::SMALLINT,
  reference_code TEXT GENERATED ALWAYS AS (
    'FMC-' || reference_year::TEXT || '-' || LPAD(id::TEXT, 6, '0')
  ) STORED UNIQUE,
  category_id SMALLINT NOT NULL REFERENCES public.categories(id),
  latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  description VARCHAR(1500) NOT NULL CHECK (CHAR_LENGTH(BTRIM(description)) >= 10),
  status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (status IN ('pending_verification', 'verified', 'in_progress', 'resolved', 'rejected')),
  constituency TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ
);

CREATE TABLE public.report_photos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_id BIGINT NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  photo_type TEXT NOT NULL DEFAULT 'issue'
    CHECK (photo_type IN ('issue', 'resolution')),
  cloudinary_public_id TEXT NOT NULL UNIQUE,
  secure_url TEXT NOT NULL,
  format TEXT,
  bytes BIGINT CHECK (bytes IS NULL OR bytes >= 0),
  width INTEGER CHECK (width IS NULL OR width > 0),
  height INTEGER CHECK (height IS NULL OR height > 0),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.report_updates (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_id BIGINT NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  previous_status TEXT CHECK (previous_status IS NULL OR previous_status IN
    ('pending_verification', 'verified', 'in_progress', 'resolved', 'rejected')),
  new_status TEXT CHECK (new_status IS NULL OR new_status IN
    ('pending_verification', 'verified', 'in_progress', 'resolved', 'rejected')),
  message TEXT NOT NULL,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (previous_status IS NOT NULL OR new_status IS NOT NULL OR CHAR_LENGTH(BTRIM(message)) > 0)
);

CREATE INDEX reports_status_submitted_idx
  ON public.reports (status, submitted_at DESC);

CREATE INDEX reports_category_submitted_idx
  ON public.reports (category_id, submitted_at DESC);

CREATE INDEX reports_location_idx
  ON public.reports (latitude, longitude);

CREATE INDEX report_photos_report_id_idx
  ON public.report_photos (report_id, uploaded_at);

CREATE INDEX report_updates_report_id_idx
  ON public.report_updates (report_id, created_at);

INSERT INTO public.categories (name, slug, description, icon, display_order) VALUES
  ('Roads & Footpaths', 'roads-footpaths', 'Potholes, damaged roads and broken footpaths', '🚧', 1),
  ('Garbage & Sanitation', 'garbage-sanitation', 'Waste dumping and uncollected garbage', '🗑️', 2),
  ('Drainage & Sewage', 'drainage-sewage', 'Blocked drains, flooding and sewage', '💧', 3),
  ('Street Lighting', 'street-lighting', 'Broken or non-functioning streetlights', '💡', 4),
  ('Water Supply', 'water-supply', 'Water leakage and supply problems', '🚰', 5);

INSERT INTO public.schema_migrations (version)
VALUES ('001_initial_schema');
