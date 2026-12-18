-- Little Tales - Supabase PostgreSQL & Storage Kurulumu
-- Bu SQL dosyasını Supabase Dashboard -> SQL Editor içinde çalıştırın.

-- 1. Hikayeler Tablosu
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  cover_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Sayfalar Tablosu
create table if not exists public.story_pages (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  page_number integer not null,
  image_url text not null,
  text_content text not null,
  audio_url text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_story_pages_story_order
  on public.story_pages(story_id, page_number);

-- 3. RLS (Row Level Security) Politikaları
alter table public.stories enable row level security;
alter table public.story_pages enable row level security;

-- Herkes (anon) okuyabilir (Kiosk arayüzü için)
drop policy if exists "Public can read stories" on public.stories;
create policy "Public can read stories"
  on public.stories for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read story pages" on public.story_pages;
create policy "Public can read story pages"
  on public.story_pages for select
  to anon, authenticated
  using (true);

-- Yalnızca giriş yapmış yetkili (authenticated) ekleyebilir/düzenleyebilir/silebilir
drop policy if exists "Authenticated can manage stories" on public.stories;
create policy "Authenticated can manage stories"
  on public.stories for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can manage story pages" on public.story_pages;
create policy "Authenticated can manage story pages"
  on public.story_pages for all
  to authenticated
  using (true)
  with check (true);

-- 4. Storage Bucket ve RLS Politikaları
insert into storage.buckets (id, name, public)
values ('little-tales-media', 'little-tales-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view media" on storage.objects;
create policy "Public can view media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'little-tales-media');

drop policy if exists "Authenticated can upload media" on storage.objects;
create policy "Authenticated can upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'little-tales-media');

drop policy if exists "Authenticated can update media" on storage.objects;
create policy "Authenticated can update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'little-tales-media');

drop policy if exists "Authenticated can delete media" on storage.objects;
create policy "Authenticated can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'little-tales-media');
