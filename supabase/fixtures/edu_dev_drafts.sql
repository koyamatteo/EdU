-- Amostra de desenvolvimento --

begin;

set local standard_conforming_strings = on;

do $$
begin
    if exists (select 1 from public.extras) then
        raise exception 'A amostra só pode ser inserida em um catálogo vazio.';
    end if;
end;
$$;

-- AntenadoHz --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('EXT-006', 'antenadohz', 'AntenadoHz', 'Divulgação científica', 'Projeto dedicado à divulgação científica dentro e fora da Unicamp, por meio de entrevistas com profissionais, divulgação de eventos e atuação conjunta com outras Extras.', 'expressao', 'projeto-divulgacao', 'draft', '2026-12-29', 'https://www.instagram.com/antenadohz/');
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'FEEC', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'arte', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'exatas', 1);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'engenharia', 2);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Divulgação científica', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Entrevistas', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Audiovisual', 2);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Design', 3);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Networking', 4);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Instagram', 'Instagram', 'https://www.instagram.com/antenadohz/', true, 0);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'antenadohz.png', null, 31, 2025, 'O processo seletivo ocorre normalmente duas vezes ao ano, entre fevereiro e abril e entre agosto e outubro. A seleção consiste em um questionário inicial, uma dinâmica em grupo e uma entrevista. As inscrições são divulgadas pelo Instagram.', 'Acompanhar o PS', 'https://www.instagram.com/antenadohz/', 'Estudantes de todos os cursos', '2 a 4 horas por semana', 'Quartas e quintas alternadas, às 12h45', 'Geralmente na FEEC');
insert into public.extra_roles (extra_id, name, icon, task, description, skills, tools, training, workload, requirements, project, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Marketing', 'Megaphone', 'Identidade visual, design e comunicação.', 'Responsável pela identidade visual do projeto, criação de materiais gráficos, divulgação das produções e planejamento da comunicação nas redes sociais.', 'Design gráfico, comunicação visual, marketing e redação', 'Canva e Trello', 'Orientação sobre identidade visual, composição e produção de materiais gráficos', '2 a 4 horas por semana', 'Interesse em comunicação e disposição para aprender', 'Capas de entrevistas, carrosséis e identidade visual de eventos', 0);
insert into public.extra_roles (extra_id, name, icon, task, description, skills, tools, training, workload, requirements, project, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Ondas', 'PenLine', 'Pesquisa, elaboração de pautas e entrevistas.', 'Responsável pelo desenvolvimento de pautas, investigação de temas científicos, contato com profissionais e realização de entrevistas, buscando tornar conhecimentos especializados acessíveis ao público.', 'Pesquisa, comunicação científica, expressão oral e elaboração de roteiros', 'Trello, documentos compartilhados e equipamentos de gravação', 'Preparação de pautas e acompanhamento de entrevistas', '2 a 4 horas por semana', 'Curiosidade científica e interesse em comunicação', 'Entrevistas com professores, pesquisadores e profissionais', 1);
insert into public.extra_roles (extra_id, name, icon, task, description, skills, tools, training, workload, requirements, project, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Estação', 'Video', 'Gravação, produção e edição audiovisual.', 'Responsável pela transformação das entrevistas e demais produções em conteúdos audiovisuais, participando das etapas de gravação, edição e finalização.', 'Edição de vídeo, captação de áudio, narrativa visual e produção audiovisual', 'Câmeras, microfones e softwares de edição', 'Introdução à gravação e edição audiovisual', '2 a 4 horas por semana', 'Interesse em produção audiovisual', 'Entrevistas, cortes e vídeos de divulgação científica', 2);
insert into public.profile_sections (extra_id, title, body, link_label, url, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Projetos e produções', 'O AntenadoHz desenvolve entrevistas com pesquisadores e profissionais, conteúdos audiovisuais de divulgação científica e materiais informativos sobre pesquisas e oportunidades acadêmicas.', 'Conheça nossas produções', 'https://www.instagram.com/antenadohz/', 0);
insert into public.profile_sections (extra_id, title, body, link_label, url, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Eventos e cobertura acadêmica', 'Além da realização do SintonizeIC, o projeto acompanha e divulga eventos da comunidade acadêmica, aproximando estudantes das atividades científicas desenvolvidas na Unicamp.', null, null, 1);
insert into public.profile_sections (extra_id, title, body, link_label, url, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Organização e liderança', 'O projeto está organizado em três áreas principais: Marketing, Ondas e Estação. A liderança geral acompanha o planejamento estratégico, a comunicação entre as áreas e o desenvolvimento das iniciativas.', null, null, 2);
insert into public.profile_sections (extra_id, title, body, link_label, url, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'Integração dos membros', 'O AntenadoHz promove atividades internas de convivência e integração, incluindo o ArraianadoHz e o NatalinoHz, realizados normalmente após o encerramento de cada semestre.', null, null, 3);
insert into public.events (extra_id, name, starts_on, time_label, location, description, url, visibility, editorial_status, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'SintonizeIC', '2027-06-19', null, 'Unicamp', 'Evento público dedicado à iniciação científica, aproximando estudantes da pesquisa desenvolvida na universidade e das oportunidades de participação na comunidade acadêmica.', null, 'public', 'draft', 0);
insert into public.events (extra_id, name, starts_on, time_label, location, description, url, visibility, editorial_status, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'ArraianadoHz', '2027-07-10', null, null, 'Evento interno de integração e confraternização dos membros após o encerramento do primeiro semestre.', null, 'internal', 'draft', 1);
insert into public.events (extra_id, name, starts_on, time_label, location, description, url, visibility, editorial_status, position)
values ((select id from public.extras where legacy_id = 'EXT-006'), 'NatalinoHz', '2027-12-18', null, null, 'Confraternização interna de encerramento do ano, voltada à integração dos membros e à celebração das atividades desenvolvidas.', null, 'internal', 'draft', 2);

-- Ecocar --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('GR-003', 'ecocar', 'Ecocar', 'Eficiência veicular', 'Equipe estudantil dedicada ao desenvolvimento de veículos de alta eficiência energética, com participação em competições internacionais como a Shell Eco-marathon.', 'competicao', 'equipe-competicao', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'GR-003'), 'FEM', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'GR-003'), 'engenharia', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-003'), 'Engenharia', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-003'), 'Eficiência', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-003'), 'Mecânica', 2);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'GR-003'), 'Instagram', 'Instagram', 'https://www.instagram.com/ecocarunicamp/', true, 0);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'GR-003'), 'Ecocar.png', null, null, null, null, null, null, null, null, null, null);

-- Quanta Jr --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('EJ-013', 'quanta-jr', 'Quanta Jr', 'Empresa júnior · Dados', 'Empresa júnior que aplica conhecimentos de física, matemática e computação ao desenvolvimento de soluções de análise de dados e automação para empresas.', 'carreira', 'empresa-junior', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'IFGW', 0);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'IMECC', 1);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'exatas', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'engenharia', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'Dados', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'Machine Learning', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'Automação', 2);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'Instagram', 'Instagram', 'https://www.instagram.com/quanta.jr/', true, 0);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'Site oficial', 'Website', 'https://www.quanta.org.br/', true, 1);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'EJ-013'), 'QuantaJr.png', null, null, null, null, null, null, null, null, null, null);

-- Liga Acadêmica de Neurologia e Neurocirurgia --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('LIG-017', 'liga-neurologia', 'Liga Acadêmica de Neurologia e Neurocirurgia', 'Liga acadêmica', 'Liga acadêmica voltada ao aprofundamento dos conhecimentos sobre o sistema nervoso, promovendo atividades de ensino, extensão e vivência clínica.', 'estudo', 'liga-academica', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'LIG-017'), 'FCM', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'LIG-017'), 'saude', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'LIG-017'), 'Neurologia', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'LIG-017'), 'Neurocirurgia', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'LIG-017'), 'Neurociências', 2);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'LIG-017'), 'Instagram', 'Instagram', 'https://www.instagram.com/liganeuro_unicamp/', true, 0);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'LIG-017'), 'Página institucional', 'Website', 'https://portal.fcm.unicamp.br/ligas-academicas/liga-academica-de-neurologia-e-neurocirurgia/', true, 1);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'LIG-017'), 'NeurologiaUnicamp.png', null, null, null, null, null, null, null, null, null, null);

-- GAMUX --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('GR-035', 'gamux', 'GAMUX', 'Desenvolvimento de jogos', 'Grupo dedicado à criação e pesquisa de jogos, promovendo o aprendizado colaborativo por meio de projetos e maratonas de desenvolvimento.', 'expressao', 'grupo-desenvolvimento', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'IC', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'arte', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'engenharia', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'Programação', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'Design', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'Arte', 2);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'Game Jams', 3);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'Instagram', 'Instagram', 'https://www.instagram.com/gamux.unicamp/', true, 0);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'GR-035'), 'Itch.io', 'Website', 'https://gamux.itch.io/', true, 1);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'GR-035'), 'gamux.png', null, null, null, null, null, null, null, null, null, null);

-- 2TONS --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('EJ-008', '2tons', '2TONS', 'Empresa júnior · Comunicação', 'Empresa júnior de Midialogia que desenvolve soluções criativas de comunicação visual e produção audiovisual.', 'carreira', 'empresa-junior', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'EJ-008'), 'IA', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EJ-008'), 'arte', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EJ-008'), 'Design', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EJ-008'), 'Audiovisual', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EJ-008'), 'Fotografia', 2);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EJ-008'), 'Eventos', 3);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'EJ-008'), 'Instagram', 'Instagram', 'https://www.instagram.com/ej.2tons/', true, 0);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'EJ-008'), 'Site oficial', 'Website', 'https://2tons.net/', true, 1);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'EJ-008'), '2tons.png', null, null, null, null, null, null, null, null, null, null);

-- Arrebol --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('EXT-004', 'arrebol', 'Arrebol', 'Extensão em saúde', 'Projeto de extensão voltado à promoção da saúde e ao desenvolvimento de crianças e adolescentes por meio de atividades esportivas e educativas.', 'impacto', 'projeto-extensao', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'FCM', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'saude', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'esportes', 1);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'educacao', 2);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'sociedade', 3);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'Saúde', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'Esporte', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'Prevenção', 2);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'Impacto social', 3);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'Instagram', 'Instagram', 'https://www.instagram.com/arrebolprojeto/', true, 0);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'EXT-004'), 'arrebol.png', null, null, null, null, null, null, null, null, null, null);

-- Liga das Ciências Naturais --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('ATL-019', 'lcn', 'Liga das Ciências Naturais', 'Liga esportiva', 'Organização esportiva que reúne estudantes de Física, Química, Biologia e Farmácia, promovendo a integração universitária por meio do esporte e de eventos.', 'competicao', 'liga-esportiva', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'IB', 0);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'FCF', 1);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'IQ', 2);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'IFGW', 3);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'esportes', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'Esporte', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'Competições', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'Eventos', 2);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'Integração', 3);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'Instagram', 'Instagram', 'https://www.instagram.com/lcn.unicamp/', true, 0);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'ATL-019'), 'lcn.png', null, null, null, null, null, null, null, null, null, null);

-- Phoenix --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('GR-008', 'phoenix', 'Phoenix', 'Robótica competitiva', 'Equipe interdisciplinar dedicada ao desenvolvimento de robôs competitivos e à formação técnica de estudantes através de projetos de engenharia.', 'competicao', 'equipe-competicao', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'FEM', 0);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'FEEC', 1);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'engenharia', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'Robótica', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'Eletrônica', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'Programação', 2);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'Competições', 3);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'Instagram', 'Instagram', 'https://www.instagram.com/phoenixunicamp/', true, 0);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'GR-008'), 'Site oficial', 'Website', 'https://www.phoenixunicamp.com/', true, 1);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'GR-008'), 'phoenix.png', null, null, null, null, null, null, null, null, null, null);

-- Liga de Pediatria e Cirurgia Pediátrica --

insert into public.extras (legacy_id, slug, name, category, description, category_code, type_code, editorial_status, verified_on, correction_url)
values ('LIG-001', 'liga-pediatria', 'Liga de Pediatria e Cirurgia Pediátrica', 'Liga acadêmica', 'Liga acadêmica dedicada ao aprofundamento dos conhecimentos em pediatria e cirurgia pediátrica, incentivando a formação multidisciplinar no cuidado à criança e ao adolescente.', 'estudo', 'liga-academica', 'draft', null, null);
insert into public.extra_units (extra_id, unit_code, position)
values ((select id from public.extras where legacy_id = 'LIG-001'), 'FCM', 0);
insert into public.extra_interests (extra_id, interest_code, position)
values ((select id from public.extras where legacy_id = 'LIG-001'), 'saude', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'LIG-001'), 'Pediatria', 0);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'LIG-001'), 'Cirurgia', 1);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'LIG-001'), 'Educação', 2);
insert into public.extra_areas (extra_id, label, position)
values ((select id from public.extras where legacy_id = 'LIG-001'), 'Saúde infantil', 3);
insert into public.extra_contacts (extra_id, name, type, url, featured, position)
values ((select id from public.extras where legacy_id = 'LIG-001'), 'Instagram', 'Instagram', 'https://www.instagram.com/ligapediatriaunicamp/', true, 0);
insert into public.extra_profiles (extra_id, logo_filename, banner_filename, members, founded, participation_text, participation_label, participation_url, audience, workload, meetings, location)
values ((select id from public.extras where legacy_id = 'LIG-001'), 'ligapediatria.png', null, null, null, null, null, null, null, null, null, null);

-- Conferência --

do $$
begin
    if (select count(*) from public.extras) <> 10 or exists (select 1 from public.extras where editorial_status <> 'draft') then
        raise exception 'A amostra deve conter exatamente dez rascunhos.';
    end if;
end;
$$;

commit;
