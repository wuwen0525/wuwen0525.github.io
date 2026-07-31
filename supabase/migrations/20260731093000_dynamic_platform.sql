-- 第二阶段：动态详情、搜索、分级权限、审计日志和咨询防重复

alter table public.admin_users
  add column if not exists role text not null default 'editor';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'admin_users_role_check'
      and conrelid = 'public.admin_users'::regclass
  ) then
    alter table public.admin_users
      add constraint admin_users_role_check
      check (role in ('editor', 'reviewer', 'super_admin'));
  end if;
end;
$$;

update public.admin_users
set role = 'super_admin'
where user_id = '3f4f201c-a5ef-4a08-bf42-d0a4d78b3394';

alter table public.content_items
  add column if not exists slug text,
  add column if not exists content text,
  add column if not exists source_url text,
  add column if not exists keywords text[] not null default '{}',
  add column if not exists review_status text not null default 'published',
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists updated_by uuid references auth.users(id) on delete set null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'content_items_review_status_check'
      and conrelid = 'public.content_items'::regclass
  ) then
    alter table public.content_items
      add constraint content_items_review_status_check
      check (review_status in ('draft', 'pending', 'published', 'rejected'));
  end if;
end;
$$;

update public.content_items
set review_status = case when is_published then 'published' else 'draft' end;

create unique index if not exists content_items_slug_key
  on public.content_items (slug);

drop index if exists public.content_items_source_url_key;

create index if not exists content_items_source_url_idx
  on public.content_items (source_url);

create index if not exists content_items_search_idx
  on public.content_items (type, is_published, published_at desc);

create or replace function public.admin_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role
  from public.admin_users
  where user_id = auth.uid();
$$;

revoke all on function public.admin_role() from public;
grant execute on function public.admin_role() to authenticated;

drop policy if exists "admins can read own role" on public.admin_users;
create policy "admins can read own role"
on public.admin_users for select
to authenticated
using (user_id = auth.uid() or public.admin_role() = 'super_admin');

drop policy if exists "super admins can add administrators" on public.admin_users;
create policy "super admins can add administrators"
on public.admin_users for insert
to authenticated
with check (public.admin_role() = 'super_admin');

drop policy if exists "super admins can update administrators" on public.admin_users;
create policy "super admins can update administrators"
on public.admin_users for update
to authenticated
using (public.admin_role() = 'super_admin')
with check (public.admin_role() = 'super_admin');

drop policy if exists "super admins can delete administrators" on public.admin_users;
create policy "super admins can delete administrators"
on public.admin_users for delete
to authenticated
using (public.admin_role() = 'super_admin');

grant insert, update, delete on table public.admin_users to authenticated;

drop policy if exists "admins can insert content" on public.content_items;
create policy "admins can insert content"
on public.content_items for insert
to authenticated
with check (
  public.admin_role() in ('editor', 'reviewer', 'super_admin')
  and (
    public.admin_role() in ('reviewer', 'super_admin')
    or (is_published = false and review_status in ('draft', 'pending'))
  )
);

drop policy if exists "admins can update content" on public.content_items;
create policy "admins can update content"
on public.content_items for update
to authenticated
using (public.admin_role() in ('editor', 'reviewer', 'super_admin'))
with check (
  public.admin_role() in ('reviewer', 'super_admin')
  or (is_published = false and review_status in ('draft', 'pending'))
);

drop policy if exists "admins can delete content" on public.content_items;
create policy "admins can delete content"
on public.content_items for delete
to authenticated
using (public.admin_role() = 'super_admin');

drop policy if exists "admins can read consultations" on public.consultations;
create policy "reviewers can read consultations"
on public.consultations for select
to authenticated
using (public.admin_role() in ('reviewer', 'super_admin'));

drop policy if exists "admins can update consultations" on public.consultations;
create policy "reviewers can update consultations"
on public.consultations for update
to authenticated
using (public.admin_role() in ('reviewer', 'super_admin'))
with check (public.admin_role() in ('reviewer', 'super_admin'));

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  table_name text not null,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;
revoke all on table public.audit_logs from anon, authenticated;
grant select on table public.audit_logs to authenticated;

drop policy if exists "reviewers can read audit logs" on public.audit_logs;
create policy "reviewers can read audit logs"
on public.audit_logs for select
to authenticated
using (public.admin_role() in ('reviewer', 'super_admin'));

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_id text;
begin
  target_id := coalesce(
    case when tg_op = 'DELETE' then old.id::text else new.id::text end,
    ''
  );

  insert into public.audit_logs (
    actor_id,
    action,
    table_name,
    record_id,
    old_data,
    new_data
  )
  values (
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    target_id,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) else null end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) else null end
  );

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

drop trigger if exists content_items_audit on public.content_items;
create trigger content_items_audit
after insert or update or delete on public.content_items
for each row execute function public.write_audit_log();

drop trigger if exists consultations_audit on public.consultations;
create trigger consultations_audit
after insert or update or delete on public.consultations
for each row execute function public.write_audit_log();

create or replace function public.prevent_duplicate_consultations()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.consultations
    where phone = new.phone
      and subject = new.subject
      and created_at > now() - interval '90 seconds'
  ) then
    raise exception '请勿重复提交，请稍后再试';
  end if;

  return new;
end;
$$;

drop trigger if exists consultations_prevent_duplicates on public.consultations;
create trigger consultations_prevent_duplicates
before insert on public.consultations
for each row execute function public.prevent_duplicate_consultations();
