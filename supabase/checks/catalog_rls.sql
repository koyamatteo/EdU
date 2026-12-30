-- Registros de teste --

begin;

insert into public.extras (id, legacy_id, slug, name, category, description, category_code, type_code, editorial_status) values
    ('00000000-0000-4000-8000-000000000001', 'TEST-900001', 'edu-rls-public', 'Teste público', 'Teste', 'Verificação de permissões', 'estudo', 'liga-academica', 'published'),
    ('00000000-0000-4000-8000-000000000002', 'TEST-900002', 'edu-rls-draft', 'Teste privado', 'Teste', 'Verificação de permissões', 'estudo', 'liga-academica', 'draft');

insert into public.extra_units (extra_id, unit_code, position) values
    ('00000000-0000-4000-8000-000000000001', 'FEEC', 0),
    ('00000000-0000-4000-8000-000000000002', 'FEEC', 0);

insert into public.extra_interests (extra_id, interest_code, position) values
    ('00000000-0000-4000-8000-000000000001', 'exatas', 0),
    ('00000000-0000-4000-8000-000000000002', 'exatas', 0);

insert into public.extra_areas (extra_id, label, position) values
    ('00000000-0000-4000-8000-000000000001', 'Teste', 0),
    ('00000000-0000-4000-8000-000000000002', 'Teste', 0);

insert into public.extra_contacts (extra_id, name, type, url, position) values
    ('00000000-0000-4000-8000-000000000001', 'Teste', 'Website', 'https://example.com', 0),
    ('00000000-0000-4000-8000-000000000002', 'Teste', 'Website', 'https://example.com', 0);

insert into public.extra_profiles (extra_id, members) values
    ('00000000-0000-4000-8000-000000000001', 1),
    ('00000000-0000-4000-8000-000000000002', 1);

insert into public.extra_roles (extra_id, name, position) values
    ('00000000-0000-4000-8000-000000000001', 'Teste', 0),
    ('00000000-0000-4000-8000-000000000002', 'Teste', 0);

insert into public.profile_sections (extra_id, title, body, position) values
    ('00000000-0000-4000-8000-000000000001', 'Teste', 'Teste', 0),
    ('00000000-0000-4000-8000-000000000002', 'Teste', 'Teste', 0);

insert into public.selection_processes (extra_id, editorial_status, position) values
    ('00000000-0000-4000-8000-000000000001', 'published', 0),
    ('00000000-0000-4000-8000-000000000002', 'published', 0);

insert into public.events (extra_id, name, starts_on, editorial_status, visibility, position) values
    ('00000000-0000-4000-8000-000000000001', 'Teste', '2027-01-01', 'published', 'public', 0),
    ('00000000-0000-4000-8000-000000000002', 'Teste', '2027-01-01', 'published', 'public', 0);

insert into public.events (extra_id, name, starts_on, editorial_status, visibility, position) values
    ('00000000-0000-4000-8000-000000000001', 'Evento interno', '2027-01-01', 'published', 'internal', 1),
    ('00000000-0000-4000-8000-000000000001', 'Evento não publicado', '2027-01-01', 'draft', 'public', 2);

insert into public.selection_processes (extra_id, editorial_status, position) values
    ('00000000-0000-4000-8000-000000000001', 'draft', 1);

-- Verificação - RLS --

do $$
declare
    expected text;
begin
    foreach expected in array array['categories', 'organization_types', 'units', 'interests', 'extras',
        'extra_units', 'extra_interests', 'extra_areas', 'extra_contacts', 'extra_profiles',
        'extra_roles', 'profile_sections', 'selection_processes', 'events']
    loop
        if not exists (
            select 1 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public' and c.relname = expected and c.relrowsecurity
        ) then
            raise exception 'RLS desativada: %', expected;
        end if;
    end loop;
end;
$$;

-- Verificação - Anônimo --

set local role anon;

do $$
declare
    table_name text;
    found_count integer;
    permission text;
begin
    if (select count(*) from public.extras where legacy_id = 'TEST-900001') <> 1 then
        raise exception 'O registro publicado não está acessível: %', current_user;
    end if;
    if exists (select 1 from public.extras where legacy_id = 'TEST-900002') then
        raise exception 'Rascunho exposto: %', current_user;
    end if;

    foreach table_name in array array['extra_units', 'extra_interests', 'extra_areas', 'extra_contacts', 'extra_profiles', 'extra_roles', 'profile_sections', 'selection_processes', 'events']
    loop
        execute format('select count(*) from public.%I where extra_id = $1', table_name)
            into found_count using '00000000-0000-4000-8000-000000000001'::uuid;
        if found_count <> 1 then
            raise exception 'Visibilidade incorreta em % para %: % registros', table_name, current_user, found_count;
        end if;

        execute format('select count(*) from public.%I where extra_id = $1', table_name)
            into found_count using '00000000-0000-4000-8000-000000000002'::uuid;
        if found_count <> 0 then
            raise exception 'Relacionamento privado exposto em % para %', table_name, current_user;
        end if;
    end loop;

    foreach table_name in array array['categories', 'organization_types', 'units', 'interests', 'extras', 'extra_units', 'extra_interests', 'extra_areas', 'extra_contacts', 'extra_profiles', 'extra_roles', 'profile_sections', 'selection_processes', 'events']
    loop
        foreach permission in array array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER']
        loop
            if has_table_privilege(current_user, 'public.' || table_name, permission) then
                raise exception 'Permissão indevida % em % para %', permission, table_name, current_user;
            end if;
        end loop;
    end loop;
end;
$$;

reset role;

-- Verificação - Autenticado --

set local role authenticated;

do $$
declare
    table_name text;
    found_count integer;
    permission text;
begin
    if (select count(*) from public.extras where legacy_id = 'TEST-900001') <> 1 then
        raise exception 'O registro publicado não está acessível: %', current_user;
    end if;
    if exists (select 1 from public.extras where legacy_id = 'TEST-900002') then
        raise exception 'Rascunho exposto: %', current_user;
    end if;

    foreach table_name in array array['extra_units', 'extra_interests', 'extra_areas', 'extra_contacts', 'extra_profiles', 'extra_roles', 'profile_sections', 'selection_processes', 'events']
    loop
        execute format('select count(*) from public.%I where extra_id = $1', table_name)
            into found_count using '00000000-0000-4000-8000-000000000001'::uuid;
        if found_count <> 1 then
            raise exception 'Visibilidade incorreta em % para %: % registros', table_name, current_user, found_count;
        end if;

        execute format('select count(*) from public.%I where extra_id = $1', table_name)
            into found_count using '00000000-0000-4000-8000-000000000002'::uuid;
        if found_count <> 0 then
            raise exception 'Relacionamento privado exposto em % para %', table_name, current_user;
        end if;
    end loop;

    foreach table_name in array array['categories', 'organization_types', 'units', 'interests', 'extras', 'extra_units', 'extra_interests', 'extra_areas', 'extra_contacts', 'extra_profiles', 'extra_roles', 'profile_sections', 'selection_processes', 'events']
    loop
        foreach permission in array array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER']
        loop
            if has_table_privilege(current_user, 'public.' || table_name, permission) then
                raise exception 'Permissão indevida % em % para %', permission, table_name, current_user;
            end if;
        end loop;
    end loop;
end;
$$;

reset role;

-- Encerramento --

rollback;

select 'RLS verificada para anon e authenticated; registros de teste revertidos' as result;
