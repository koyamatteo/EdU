-- Taxonomia --

create table public.categories (
    code text primary key check (code ~ '^[a-z][a-z0-9_-]*$'),
    label text not null unique check (btrim(label) <> ''),
    catalog_label text not null check (btrim(catalog_label) <> ''),
    position integer not null check (position >= 0)
);

create table public.organization_types (
    code text primary key check (code ~ '^[a-z][a-z0-9_-]*$'),
    label text not null unique check (btrim(label) <> '')
);

create table public.units (
    code text primary key check (code ~ '^[A-Z0-9]+$'),
    label text not null check (btrim(label) <> ''),
    kind text not null check (kind in ('faculdade', 'instituto', 'outro'))
);

create table public.interests (
    code text primary key check (code ~ '^[a-z][a-z0-9_-]*$'),
    label text not null unique check (btrim(label) <> ''),
    catalog_label text not null check (btrim(catalog_label) <> ''),
    position integer not null check (position >= 0)
);

-- Extras --

create table public.extras (
    id uuid primary key default gen_random_uuid(),
    legacy_id text not null unique check (legacy_id ~ '^[A-Z]+-[0-9]+$'),
    slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text not null check (btrim(name) <> ''),
    category text not null check (btrim(category) <> ''),
    description text not null check (btrim(description) <> ''),
    category_code text not null references public.categories(code),
    type_code text not null references public.organization_types(code),
    editorial_status text not null default 'draft' check (editorial_status in ('draft', 'published', 'archived')),
    verified_on date,
    correction_url text check (correction_url ~* '^https?://[^[:space:]]+$'),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index extras_status_category_idx on public.extras (editorial_status, category_code);
create index extras_type_idx on public.extras (type_code);

-- Classificação --

create table public.extra_units (
    extra_id uuid not null references public.extras(id) on delete cascade,
    unit_code text not null references public.units(code),
    position integer not null check (position >= 0),
    primary key (extra_id, unit_code),
    unique (extra_id, position)
);

create table public.extra_interests (
    extra_id uuid not null references public.extras(id) on delete cascade,
    interest_code text not null references public.interests(code),
    position integer not null check (position >= 0),
    primary key (extra_id, interest_code),
    unique (extra_id, position)
);

create table public.extra_areas (
    id uuid primary key default gen_random_uuid(),
    extra_id uuid not null references public.extras(id) on delete cascade,
    label text not null check (btrim(label) <> ''),
    position integer not null check (position >= 0),
    unique (extra_id, position)
);

create index extra_units_unit_idx on public.extra_units (unit_code, extra_id);
create index extra_interests_interest_idx on public.extra_interests (interest_code, extra_id);

-- Contatos públicos --

create table public.extra_contacts (
    id uuid primary key default gen_random_uuid(),
    extra_id uuid not null references public.extras(id) on delete cascade,
    name text not null check (btrim(name) <> ''),
    type text not null check (btrim(type) <> ''),
    url text not null check (
        url ~* '^https?://[^[:space:]]+$'
        or (url ~* '^mailto:[^[:space:]@?]+@[^[:space:]@?]+$' and url !~* '%0[ad]')
    ),
    featured boolean not null default false,
    position integer not null check (position >= 0),
    unique (extra_id, position)
);

-- Perfil --

create table public.extra_profiles (
    extra_id uuid primary key references public.extras(id) on delete cascade,
    logo_filename text check (position('/' in logo_filename) = 0 and position(chr(92) in logo_filename) = 0 and logo_filename ~* '[.](png|jpe?g|webp|svg|avif|gif)$'),
    banner_filename text check (position('/' in banner_filename) = 0 and position(chr(92) in banner_filename) = 0 and banner_filename ~* '[.](png|jpe?g|webp|svg|avif|gif)$'),
    members integer check (members >= 0),
    founded integer check (founded > 0),
    participation_text text,
    participation_label text,
    participation_url text check (participation_url ~* '^https?://[^[:space:]]+$'),
    audience text,
    workload text,
    meetings text,
    location text,
    updated_at timestamptz not null default now()
);

-- Áreas e funções --

create table public.extra_roles (
    id uuid primary key default gen_random_uuid(),
    extra_id uuid not null references public.extras(id) on delete cascade,
    name text not null check (btrim(name) <> ''),
    icon text,
    task text,
    description text,
    skills text,
    tools text,
    training text,
    workload text,
    requirements text,
    project text,
    position integer not null check (position >= 0),
    unique (extra_id, position)
);

-- Projeto --

create table public.profile_sections (
    id uuid primary key default gen_random_uuid(),
    extra_id uuid not null references public.extras(id) on delete cascade,
    title text not null check (btrim(title) <> ''),
    body text,
    link_label text,
    url text check (url ~* '^https?://[^[:space:]]+$'),
    position integer not null check (position >= 0),
    unique (extra_id, position),
    check (nullif(btrim(body), '') is not null or url is not null)
);

-- Processos seletivos --

create table public.selection_processes (
    id uuid primary key default gen_random_uuid(),
    extra_id uuid not null references public.extras(id) on delete cascade,
    title text,
    starts_on date,
    ends_on date,
    description text,
    url text check (url ~* '^https?://[^[:space:]]+$'),
    editorial_status text not null default 'draft' check (editorial_status in ('draft', 'published', 'archived')),
    position integer not null check (position >= 0),
    unique (extra_id, position),
    check (starts_on is null or ends_on is null or starts_on <= ends_on)
);

-- Agenda --

create table public.events (
    id uuid primary key default gen_random_uuid(),
    extra_id uuid not null references public.extras(id) on delete cascade,
    name text not null check (btrim(name) <> ''),
    starts_on date,
    ends_on date,
    starts_at timestamptz,
    ends_at timestamptz,
    time_label text,
    time_zone text not null default 'America/Sao_Paulo',
    location text,
    description text,
    url text check (url ~* '^https?://[^[:space:]]+$'),
    visibility text not null default 'public' check (visibility in ('public', 'internal')),
    editorial_status text not null default 'draft' check (editorial_status in ('draft', 'published', 'archived')),
    position integer not null check (position >= 0),
    unique (extra_id, position),
    check (starts_on is null or ends_on is null or starts_on <= ends_on),
    check (starts_at is null or ends_at is null or starts_at <= ends_at)
);

create index events_date_idx on public.events (starts_on);
create index selection_processes_dates_idx on public.selection_processes (starts_on, ends_on);

-- Atualização --

create function public.edu_touch_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

revoke all on function public.edu_touch_updated_at() from public, anon, authenticated;

create trigger extras_updated_at
before update on public.extras
for each row execute function public.edu_touch_updated_at();

create trigger extra_profiles_updated_at
before update on public.extra_profiles
for each row execute function public.edu_touch_updated_at();

-- Permissões --

grant usage on schema public to anon, authenticated;

revoke all on
    public.categories, public.organization_types, public.units, public.interests,
    public.extras, public.extra_units, public.extra_interests, public.extra_areas,
    public.extra_contacts, public.extra_profiles, public.extra_roles,
    public.profile_sections, public.selection_processes, public.events
from public, anon, authenticated;

grant select on
    public.categories, public.organization_types, public.units, public.interests,
    public.extras, public.extra_units, public.extra_interests, public.extra_areas,
    public.extra_contacts, public.extra_profiles, public.extra_roles,
    public.profile_sections, public.selection_processes, public.events
to anon, authenticated;

-- Segurança por linha --

alter table public.categories enable row level security;
alter table public.organization_types enable row level security;
alter table public.units enable row level security;
alter table public.interests enable row level security;
alter table public.extras enable row level security;
alter table public.extra_units enable row level security;
alter table public.extra_interests enable row level security;
alter table public.extra_areas enable row level security;
alter table public.extra_contacts enable row level security;
alter table public.extra_profiles enable row level security;
alter table public.extra_roles enable row level security;
alter table public.profile_sections enable row level security;
alter table public.selection_processes enable row level security;
alter table public.events enable row level security;

-- Políticas - Taxonomia --

create policy read_categories on public.categories for select to anon, authenticated using (true);
create policy read_organization_types on public.organization_types for select to anon, authenticated using (true);
create policy read_units on public.units for select to anon, authenticated using (true);
create policy read_interests on public.interests for select to anon, authenticated using (true);

-- Políticas - Extras --

create policy read_published_extras on public.extras for select to anon, authenticated
using (editorial_status = 'published');

-- Políticas - Perfil e relacionamentos --

create policy read_published_extra_units on public.extra_units for select to anon, authenticated
using (exists (select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'));

create policy read_published_extra_interests on public.extra_interests for select to anon, authenticated
using (exists (select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'));

create policy read_published_extra_areas on public.extra_areas for select to anon, authenticated
using (exists (select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'));

create policy read_published_extra_contacts on public.extra_contacts for select to anon, authenticated
using (exists (select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'));

create policy read_published_extra_profiles on public.extra_profiles for select to anon, authenticated
using (exists (select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'));

create policy read_published_extra_roles on public.extra_roles for select to anon, authenticated
using (exists (select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'));

create policy read_published_profile_sections on public.profile_sections for select to anon, authenticated
using (exists (select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'));

-- Políticas - Agenda e seleção --

create policy read_published_selection_processes on public.selection_processes for select to anon, authenticated
using (editorial_status = 'published' and exists (
    select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'
));

create policy read_public_published_events on public.events for select to anon, authenticated
using (visibility = 'public' and editorial_status = 'published' and exists (
    select 1 from public.extras e where e.id = extra_id and e.editorial_status = 'published'
));

-- Taxonomia inicial --

insert into public.categories (code, label, catalog_label, position) values
    ('estudo', 'Estudo', 'Estudo', 0),
    ('competicao', 'Competição', 'Competição', 1),
    ('carreira', 'Carreira', 'Carreira', 2),
    ('impacto', 'Impacto', 'Impacto', 3),
    ('expressao', 'Expressão', 'Cultura', 4);

insert into public.organization_types (code, label) values
    ('projeto-divulgacao', 'Projeto de divulgação'),
    ('equipe-competicao', 'Equipe de competição'),
    ('empresa-junior', 'Empresa júnior'),
    ('liga-academica', 'Liga acadêmica'),
    ('grupo-desenvolvimento', 'Grupo de desenvolvimento'),
    ('projeto-extensao', 'Projeto de extensão'),
    ('liga-esportiva', 'Liga esportiva');

insert into public.units (code, label, kind) values
    ('FCA', 'FCA', 'faculdade'), ('FCF', 'FCF', 'faculdade'), ('FCM', 'FCM', 'faculdade'),
    ('FE', 'FE', 'faculdade'), ('FEA', 'FEA', 'faculdade'), ('FEAGRI', 'FEAGRI', 'faculdade'),
    ('FECFAU', 'FECFAU', 'faculdade'), ('FEEC', 'FEEC', 'faculdade'), ('FEF', 'FEF', 'faculdade'),
    ('FEM', 'FEM', 'faculdade'), ('FENF', 'FENF', 'faculdade'), ('FEQ', 'FEQ', 'faculdade'),
    ('FOP', 'FOP', 'faculdade'), ('FT', 'FT', 'faculdade'),
    ('IA', 'IA', 'instituto'), ('IB', 'IB', 'instituto'), ('IC', 'IC', 'instituto'),
    ('IE', 'IE', 'instituto'), ('IEL', 'IEL', 'instituto'), ('IFCH', 'IFCH', 'instituto'),
    ('IFGW', 'IFGW', 'instituto'), ('IG', 'IG', 'instituto'), ('IMECC', 'IMECC', 'instituto'),
    ('IQ', 'IQ', 'instituto');

insert into public.interests (code, label, catalog_label, position) values
    ('arte', 'Arte', 'Artes e Comunicação', 0),
    ('exatas', 'Exatas', 'Ciências Exatas e Naturais', 1),
    ('economia', 'Economia', 'Economia e Negócios', 2),
    ('educacao', 'Educação', 'Educação', 3),
    ('engenharia', 'Engenharia', 'Engenharia e Tecnologia', 4),
    ('esportes', 'Esportes', 'Esportes e integração', 5),
    ('saude', 'Saúde', 'Saúde', 6),
    ('sociedade', 'Sociedade', 'Sociedade e Inclusão', 7);
