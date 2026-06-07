-- ============================================================
-- Vasthavam Database Schema
-- Run these statements in order in the Supabase SQL editor
-- ============================================================

-- Table: outlets
create table outlets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  name text not null,
  name_malayalam text,
  slug text unique not null,
  outlet_type text check (outlet_type in ('tv', 'print', 'online', 'youtube', 'social')),
  ownership text,
  ownership_source_url text,
  political_connections text,
  political_connections_source_url text,
  founded_year integer,
  editorial_policy_url text,
  logo_url text,
  website_url text,
  is_active boolean default true
);

-- Table: headlines
create table headlines (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  outlet_id uuid references outlets(id) on delete set null,
  headline_text text not null,
  image_url text not null,
  source_url text,
  archive_url text,
  wayback_url text,
  approximate_date date,
  submitted_by_ip text,
  url_status text default 'unknown' check (url_status in ('live', 'deleted', 'edited', 'unknown')),
  deletion_detected_at timestamptz,
  correction_issued boolean default false,
  moderator_notes text
);

-- Table: claims
create table claims (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  claim_text text not null,
  claim_text_malayalam text,
  claim_type text check (claim_type in ('statistic', 'policy', 'event', 'allegation', 'promise')),
  status text default 'pending' check (status in (
    'pending', 'true', 'mostly_true', 'half_true',
    'misleading', 'false', 'unverifiable', 'outdated'
  )),
  topic_tags text[] default '{}',
  date_of_claim date,
  verdict_summary text,
  verdict_summary_malayalam text,
  verdict_issued_at timestamptz,
  evidence jsonb default '[]',
  sources_spreading text[] default '{}',
  outlet_id uuid references outlets(id) on delete set null,
  is_featured boolean default false
);

-- Table: headline_claims (junction)
create table headline_claims (
  headline_id uuid references headlines(id) on delete cascade,
  claim_id uuid references claims(id) on delete cascade,
  primary key (headline_id, claim_id)
);

-- Table: community_notes
create table community_notes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  claim_id uuid references claims(id) on delete cascade not null,
  note_text text not null,
  note_type text check (note_type in ('missing_context', 'correction', 'supporting_source', 'outdated')),
  source_url text not null,
  source_description text not null,
  submitted_by_ip text,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  moderator_rejection_reason text
);

-- Indexes
create index on headlines(outlet_id);
create index on headlines(created_at desc);
create index on claims(status);
create index on claims(created_at desc);
create index on claims(is_featured);
create index on community_notes(claim_id);
create index on community_notes(status);
create index on headline_claims(claim_id);
create index on headline_claims(headline_id);

-- ============================================================
-- Seed: 12 Kerala news outlets
-- ============================================================
insert into outlets (name, name_malayalam, slug, outlet_type, founded_year, website_url) values
  ('Mathrubhumi News', 'മാതൃഭൂമി ന്യൂസ്', 'mathrubhumi-news', 'tv', 1923, 'https://www.mathrubhumi.com'),
  ('Malayala Manorama', 'മലയാള മനോരമ', 'malayala-manorama', 'print', 1890, 'https://www.manoramaonline.com'),
  ('Asianet News', 'ഏഷ്യാനെറ്റ് ന്യൂസ്', 'asianet-news', 'tv', 1993, 'https://newsable.asianetnews.com'),
  ('Media One', 'മീഡിയ വൺ', 'media-one', 'tv', 2012, 'https://www.mediaone.in'),
  ('Reporter TV', 'റിപ്പോർട്ടർ ടിവി', 'reporter-tv', 'tv', 2011, 'https://www.reporterlive.com'),
  ('Janam TV', 'ജനം ടിവി', 'janam-tv', 'tv', 2011, 'https://www.janamtv.com'),
  ('24 News', '24 ന്യൂസ്', '24-news', 'tv', 2015, 'https://www.24newskerala.com'),
  ('Kaumudy TV', 'കൗമുദി ടിവി', 'kaumudy-tv', 'tv', 2011, 'https://kaumudytv.com'),
  ('People TV', 'പീപ്പിൾ ടിവി', 'people-tv', 'tv', 2016, 'https://www.peopleindia.com'),
  ('Deepika', 'ദീപിക', 'deepika', 'print', 1887, 'https://www.deepika.com'),
  ('Deshabhimani', 'ദേശാഭിമാനി', 'deshabhimani', 'print', 1942, 'https://www.deshabhimani.com'),
  ('Kerala Kaumudi', 'കേരള കൗമുദി', 'kerala-kaumudi', 'print', 1911, 'https://www.keralakaumudi.com');

-- ============================================================
-- Storage: Run this in Supabase Storage settings
-- Create bucket named "headlines" with public read access
-- Max file size: 10MB
-- Allowed MIME types: image/jpeg, image/png, image/webp, image/gif
-- ============================================================
