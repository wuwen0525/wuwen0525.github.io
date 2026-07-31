-- 鸟击防范平台：Supabase 初始化脚本
-- 在 Supabase 控制台的 SQL Editor 中一次性运行。

create extension if not exists "pgcrypto";

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('news', 'regulation', 'report', 'device')),
  title text not null,
  summary text,
  category text,
  status text,
  price text,
  image_url text,
  file_url text,
  published_at date not null default current_date,
  sort_order integer not null default 100,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  organization text,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'processing', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists content_items_set_updated_at on public.content_items;
create trigger content_items_set_updated_at
before update on public.content_items
for each row execute function public.set_updated_at();

drop trigger if exists consultations_set_updated_at on public.consultations;
create trigger consultations_set_updated_at
before update on public.consultations
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

alter table public.admin_users enable row level security;
alter table public.content_items enable row level security;
alter table public.consultations enable row level security;

revoke all on table public.admin_users from anon, authenticated;
revoke all on table public.content_items from anon, authenticated;
revoke all on table public.consultations from anon, authenticated;

grant select on table public.admin_users to authenticated;
grant select on table public.content_items to anon, authenticated;
grant insert, update, delete on table public.content_items to authenticated;
grant insert on table public.consultations to anon, authenticated;
grant select, update on table public.consultations to authenticated;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admins can read own role" on public.admin_users;
create policy "admins can read own role"
on public.admin_users for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "public can read published content" on public.content_items;
create policy "public can read published content"
on public.content_items for select
to anon, authenticated
using (is_published or public.is_admin());

drop policy if exists "admins can insert content" on public.content_items;
create policy "admins can insert content"
on public.content_items for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admins can update content" on public.content_items;
create policy "admins can update content"
on public.content_items for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admins can delete content" on public.content_items;
create policy "admins can delete content"
on public.content_items for delete
to authenticated
using (public.is_admin());

drop policy if exists "public can submit consultations" on public.consultations;
create policy "public can submit consultations"
on public.consultations for insert
to anon, authenticated
with check (
  char_length(name) between 1 and 80
  and char_length(phone) between 5 and 30
  and char_length(subject) between 1 and 120
  and char_length(message) between 1 and 3000
);

drop policy if exists "admins can read consultations" on public.consultations;
create policy "admins can read consultations"
on public.consultations for select
to authenticated
using (public.is_admin());

drop policy if exists "admins can update consultations" on public.consultations;
create policy "admins can update consultations"
on public.consultations for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-files',
  'site-files',
  true,
  20971520,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public can read site files" on storage.objects;
create policy "public can read site files"
on storage.objects for select
to public
using (bucket_id = 'site-files');

drop policy if exists "admins can upload site files" on storage.objects;
create policy "admins can upload site files"
on storage.objects for insert
to authenticated
with check (bucket_id = 'site-files' and public.is_admin());

drop policy if exists "admins can update site files" on storage.objects;
create policy "admins can update site files"
on storage.objects for update
to authenticated
using (bucket_id = 'site-files' and public.is_admin());

drop policy if exists "admins can delete site files" on storage.objects;
create policy "admins can delete site files"
on storage.objects for delete
to authenticated
using (bucket_id = 'site-files' and public.is_admin());

-- 创建第一个管理员：
-- 1. 在 Supabase 控制台 Authentication > Users 创建邮箱/密码用户。
-- 2. 把下面的 admin@example.com 换成该用户邮箱并运行：
--
-- insert into public.admin_users (user_id, display_name)
-- select id, '网站管理员' from auth.users where email = 'admin@example.com'
-- on conflict (user_id) do nothing;
