-- Configuração --

do $$
begin
    if not exists (
        select 1 from storage.buckets
        where id = 'edu-media-review' and public is false and file_size_limit = 5242880
        and allowed_mime_types @> array['image/png', 'image/jpeg', 'image/webp']
        and cardinality(allowed_mime_types) = 3
    ) or not exists (
        select 1 from storage.buckets
        where id = 'edu-media-public' and public is true and file_size_limit = 5242880
        and allowed_mime_types @> array['image/png', 'image/jpeg', 'image/webp']
        and cardinality(allowed_mime_types) = 3
    ) then
        raise exception 'Configuração dos buckets incorreta.';
    end if;

    if not exists (
        select 1 from pg_policies
        where schemaname = 'storage' and tablename = 'objects'
        and policyname = 'edu_media_admin_only'
        and permissive = 'RESTRICTIVE' and cmd = 'ALL'
        and roles @> array['anon', 'authenticated']::name[]
        and qual is not null and with_check is not null
    ) then
        raise exception 'Política restritiva dos buckets ausente.';
    end if;

    if not exists (
        select 1 from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'storage' and c.relname = 'objects' and c.relrowsecurity
    ) then
        raise exception 'RLS do Storage desativada.';
    end if;
end;
$$;

-- Verificação --

select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id in ('edu-media-review', 'edu-media-public')
order by id;

select 'Configuração de Storage e política restritiva verificadas.' as result;
