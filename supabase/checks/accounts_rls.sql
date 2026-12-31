-- Registros de teste --

begin;

insert into auth.users (id, aud, role, email, created_at, updated_at) values
    ('00000000-0000-4000-8000-000000000071', 'authenticated', 'authenticated', 'edu-rls-account-a@example.invalid', now(), now()),
    ('00000000-0000-4000-8000-000000000072', 'authenticated', 'authenticated', 'edu-rls-account-b@example.invalid', now(), now());

insert into public.extras (id, legacy_id, slug, name, category, description, category_code, type_code, editorial_status)
values ('00000000-0000-4000-8000-000000000073', 'TEST-900073', 'edu-accounts-rls', 'Teste privado', 'Teste', 'Verificação de acesso', 'estudo', 'liga-academica', 'draft');

insert into public.edu_admins (user_id)
values ('00000000-0000-4000-8000-000000000072');

insert into public.extra_representatives (user_id, extra_id)
values ('00000000-0000-4000-8000-000000000072', '00000000-0000-4000-8000-000000000073');

-- Segurança --

do $$
declare
    table_name text;
begin
    foreach table_name in array array['user_profiles', 'edu_admins', 'extra_representatives']
    loop
        if not exists (
            select 1 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public' and c.relname = table_name and c.relrowsecurity
        ) then
            raise exception 'RLS desativada: %', table_name;
        end if;
        if has_table_privilege('anon', 'public.' || table_name, 'SELECT, INSERT, UPDATE, DELETE')
            or has_any_column_privilege('anon', 'public.' || table_name, 'SELECT, INSERT, UPDATE') then
            raise exception 'Acesso anônimo a dados de conta: %', table_name;
        end if;
    end loop;

    foreach table_name in array array['edu_admins', 'extra_representatives']
    loop
        if has_table_privilege('authenticated', 'public.' || table_name, 'INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER')
            or has_any_column_privilege('authenticated', 'public.' || table_name, 'INSERT, UPDATE') then
            raise exception 'Alteração indevida de permissões: %', table_name;
        end if;
    end loop;

    if has_column_privilege('authenticated', 'public.user_profiles', 'user_id', 'UPDATE')
        or has_column_privilege('authenticated', 'public.user_profiles', 'created_at', 'INSERT, UPDATE')
        or has_column_privilege('authenticated', 'public.user_profiles', 'updated_at', 'INSERT, UPDATE')
        or has_table_privilege('authenticated', 'public.user_profiles', 'DELETE, TRUNCATE, TRIGGER') then
        raise exception 'Permissão indevida no perfil de conta';
    end if;
end;
$$;

-- Usuário A --

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000071', true);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000071","role":"authenticated"}', true);

do $$
begin
    insert into public.user_profiles (user_id, display_name) values (auth.uid(), 'Conta A');

    begin
        insert into public.user_profiles (user_id, display_name)
        values ('00000000-0000-4000-8000-000000000072', 'Conta forjada');
        raise exception 'Usuário conseguiu criar perfil alheio';
    exception when insufficient_privilege then null;
    end;

    begin
        insert into public.edu_admins (user_id) values (auth.uid());
        raise exception 'Usuário conseguiu tornar-se administrador';
    exception when insufficient_privilege then null;
    end;

    begin
        insert into public.extra_representatives (user_id, extra_id)
        values (auth.uid(), '00000000-0000-4000-8000-000000000073');
        raise exception 'Usuário conseguiu tornar-se representante';
    exception when insufficient_privilege then null;
    end;

    if exists (select 1 from public.edu_admins) or exists (select 1 from public.extra_representatives) then
        raise exception 'Outro usuário pode ler os vínculos';
    end if;

    update public.user_profiles set display_name = 'Conta A revisada' where user_id = auth.uid();
    if (select display_name from public.user_profiles where user_id = auth.uid()) is distinct from 'Conta A revisada' then
        raise exception 'Usuário não conseguiu editar o próprio perfil';
    end if;
end;
$$;

-- Usuário B --

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000072', true);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000072","role":"authenticated"}', true);

do $$
declare
    changed integer;
begin
    insert into public.user_profiles (user_id, display_name) values (auth.uid(), 'Conta B');

    if (select count(*) from public.user_profiles) <> 1
        or exists (select 1 from public.user_profiles where user_id = '00000000-0000-4000-8000-000000000071') then
        raise exception 'Perfil de outro usuário exposto';
    end if;

    update public.user_profiles set display_name = 'Conta alterada' where user_id = '00000000-0000-4000-8000-000000000071';
    get diagnostics changed = row_count;
    if changed <> 0 then raise exception 'Alteração de perfil alheio'; end if;

    if (select count(*) from public.edu_admins where user_id = auth.uid()) <> 1
        or (select count(*) from public.extra_representatives where user_id = auth.uid()) <> 1 then
        raise exception 'Vínculos autorizados não são acessíveis ao próprio usuário';
    end if;

    if exists (select 1 from public.extras where legacy_id = 'TEST-900073') then
        raise exception 'Rascunho exposto - gestão ainda não foi ativada';
    end if;
end;
$$;

reset role;

-- Encerramento --

rollback;

select 'Isolamento de contas e vínculos verificado; registros de teste revertidos.' as result;
