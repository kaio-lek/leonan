-- Execute no SQL Editor do Supabase antes de usar perfil e eventos.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Permissões SQL para o Data API; as políticas RLS limitam o acesso ao próprio perfil.
revoke all on table public.profiles from public, anon;
grant select, insert, update on table public.profiles to authenticated;

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, interests)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', ''),
    coalesce(array(select jsonb_array_elements_text(coalesce(new.raw_user_meta_data -> 'interesses', '[]'::jsonb))), '{}')
  ) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  address text not null default '',
  street text not null default '',
  house_number text not null default '',
  neighborhood text not null default '',
  city text not null default '',
  event_date date,
  schedule text not null default '',
  latitude double precision,
  longitude double precision,
  age_restricted boolean not null default false,
  created_at timestamptz not null default now()
);

-- Migração idempotente para projetos que já tinham a tabela events.
alter table public.events
  add column if not exists street text not null default '',
  add column if not exists house_number text not null default '',
  add column if not exists neighborhood text not null default '',
  add column if not exists city text not null default '',
  add column if not exists event_date date;

alter table public.events enable row level security;
drop policy if exists "Authenticated users can view events" on public.events;
drop policy if exists "Users can create own events" on public.events;
drop policy if exists "Users can update own events" on public.events;
drop policy if exists "Users can delete own events" on public.events;
create policy "Authenticated users can view events" on public.events for select to authenticated using (true);
create policy "Users can create own events" on public.events for insert to authenticated with check (auth.uid() = owner_id);
create policy "Users can update own events" on public.events for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Users can delete own events" on public.events for delete to authenticated using (auth.uid() = owner_id);

-- Privilégios SQL da tabela; as políticas RLS acima continuam restringindo as linhas.
grant select, insert, update, delete on table public.events to authenticated;
