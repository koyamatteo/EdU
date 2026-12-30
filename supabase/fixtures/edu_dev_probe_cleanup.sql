-- Extra fictícia --

begin;

delete from public.extras
where id = 'e0000000-0000-4000-8000-000000000003'
  and legacy_id = 'TEST-900003'
  and slug = 'edu-teste-integracao';

commit;

select editorial_status, count(*) from public.extras group by editorial_status order by editorial_status;
