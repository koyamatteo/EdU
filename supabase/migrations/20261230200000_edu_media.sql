-- Armazenamento --

do $$
begin
    if not exists (
        select 1 from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'storage' and c.relname = 'objects' and c.relrowsecurity
    ) then
        raise exception 'RLS do Storage está indisponível.';
    end if;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
    ('edu-media-review', 'edu-media-review', false, 5242880, array['image/png', 'image/jpeg', 'image/webp']),
    ('edu-media-public', 'edu-media-public', true, 5242880, array['image/png', 'image/jpeg', 'image/webp']);

-- Permissões --

create policy edu_media_admin_only
on storage.objects
as restrictive
for all
to anon, authenticated
using (bucket_id not in ('edu-media-review', 'edu-media-public'))
with check (bucket_id not in ('edu-media-review', 'edu-media-public'));
