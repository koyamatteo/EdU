-- Validação do ambiente --

begin;

do $$
begin
    if (select count(*) from public.extras) <> 10
       or exists (select 1 from public.extras where editorial_status <> 'draft')
       or not exists (select 1 from public.extras where legacy_id = 'EXT-006' and slug = 'antenadohz') then
        raise exception 'A verificação exige a amostra de desenvolvimento com 10 rascunhos.';
    end if;
end;
$$;

-- Visibilidade da agenda --

update public.events
set visibility = 'internal'
where extra_id = (select id from public.extras where legacy_id = 'EXT-006' and slug = 'antenadohz')
  and name in ('ArraianadoHz', 'NatalinoHz')
  and editorial_status = 'draft';

-- Extra fictícia --

insert into public.extras (id, legacy_id, slug, name, category, description, category_code, type_code, editorial_status)
values ('e0000000-0000-4000-8000-000000000003', 'TEST-900003', 'edu-teste-integracao',
    'EdU - Extra fictícia de teste', 'Registro fictício',
    'Registro temporário para verificar a integração do catálogo. Não representa uma organização real.',
    'expressao', 'projeto-divulgacao', 'published');

insert into public.extra_units (extra_id, unit_code, position)
values ('e0000000-0000-4000-8000-000000000003', 'FEEC', 0);

insert into public.extra_interests (extra_id, interest_code, position)
values ('e0000000-0000-4000-8000-000000000003', 'engenharia', 0);

insert into public.extra_areas (extra_id, label, position)
values ('e0000000-0000-4000-8000-000000000003', 'Integração de teste', 0);

insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ('e0000000-0000-4000-8000-000000000003', 'Link fictício', 'Website', 'https://example.com/', true, 0);

insert into public.extra_profiles (extra_id, participation_text, audience, workload, meetings, location)
values ('e0000000-0000-4000-8000-000000000003', 'Orientações fictícias para verificar a seção de participação.',
    'Público fictício', 'Dedicação de teste', 'Reunião de teste', 'Local fictício');

insert into public.extra_roles (extra_id, name, icon, task, description, position)
values ('e0000000-0000-4000-8000-000000000003', 'Função fictícia', 'Megaphone', 'Descrição de teste', 'Detalhes fictícios.', 0);

insert into public.profile_sections (extra_id, title, body, position)
values ('e0000000-0000-4000-8000-000000000003', 'Projeto fictício', 'Conteúdo fictício de teste.', 0);

insert into public.selection_processes (extra_id, title, starts_on, ends_on, description, url, editorial_status, position)
values ('e0000000-0000-4000-8000-000000000003', 'Seleção fictícia', current_date - 1, current_date + 7,
    'Seleção de teste, sem inscrições reais.', 'https://example.com/', 'published', 0);

insert into public.events (extra_id, name, starts_on, description, visibility, editorial_status, position)
values
    ('e0000000-0000-4000-8000-000000000003', 'Evento público fictício', current_date + 14, 'Evento de teste.', 'public', 'published', 0),
    ('e0000000-0000-4000-8000-000000000003', 'Evento interno fictício', current_date + 15, 'Evento de teste.', 'internal', 'published', 1),
    ('e0000000-0000-4000-8000-000000000003', 'Evento em rascunho fictício', current_date + 16, 'Evento de teste.', 'public', 'draft', 2);

commit;

select editorial_status, count(*) from public.extras group by editorial_status order by editorial_status;
