-- Contas --

create table public.user_profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    display_name text check (display_name is null or (display_name = btrim(display_name) and char_length(display_name) between 1 and 100)),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create trigger user_profiles_updated_at
before update on public.user_profiles
for each row execute function public.edu_touch_updated_at();

-- Administração --

create table public.edu_admins (
    user_id uuid primary key references auth.users(id) on delete cascade,
    granted_at timestamptz not null default now()
);

-- Representação --

create table public.extra_representatives (
    user_id uuid not null references auth.users(id) on delete cascade,
    extra_id uuid not null references public.extras(id) on delete cascade,
    granted_at timestamptz not null default now(),
    primary key (user_id, extra_id)
);

create index extra_representatives_extra_idx on public.extra_representatives (extra_id, user_id);

-- Permissões --

revoke all on public.user_profiles, public.edu_admins, public.extra_representatives
from public, anon, authenticated;

grant select on public.user_profiles, public.edu_admins, public.extra_representatives to authenticated;
grant insert (user_id, display_name), update (display_name) on public.user_profiles to authenticated;

-- Segurança por linha --

alter table public.user_profiles enable row level security;
alter table public.edu_admins enable row level security;
alter table public.extra_representatives enable row level security;

create policy read_own_profile on public.user_profiles for select to authenticated
using ((select auth.uid()) = user_id);

create policy create_own_profile on public.user_profiles for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy update_own_profile on public.user_profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy read_own_admin_grant on public.edu_admins for select to authenticated
using ((select auth.uid()) = user_id);

create policy read_own_representative_grants on public.extra_representatives for select to authenticated
using ((select auth.uid()) = user_id);
