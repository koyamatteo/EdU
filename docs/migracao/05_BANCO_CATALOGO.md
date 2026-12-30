# EdU - Bloco 5A: esquema do catálogo

## Objetivo

Criar o primeiro esquema PostgreSQL no projeto hospedado de desenvolvimento edu-dev. A aplicação React continua lendo a fonte local até a integração e reconciliação. Nenhuma credencial é incluída neste pacote.

## Arquivos

- supabase/migrations/20261230192500_edu_catalog.sql: esquema e taxonomia inicial.
- supabase/checks/catalog_rls.sql: teste de permissões com registros fictícios, revertidos na mesma transação.
- supabase/fixtures/edu_dev_drafts.sql: cópia dos dez registros locais como rascunhos. Não está na pasta migrations nem no seed automático.

## Estrutura

| Tabela | Finalidade |
| --- | --- |
| categories, organization_types, units, interests | Taxonomias com códigos estáveis e rótulos editáveis |
| extras | UUID, ID histórico, slug, nome, descrição, classificação, estado editorial e verificação |
| extra_units, extra_interests, extra_areas | Institutos, interesses e tags associadas |
| extra_contacts | Contatos públicos e ordem de apresentação |
| extra_profiles | Logo/banner local, membros, fundação, participação e rotina |
| extra_roles | Áreas e funções |
| profile_sections | Informações complementares |
| selection_processes | Vários processos seletivos por Extra |
| events | Agenda, datas, fusos, visibilidade e estado editorial |

O código da categoria Expressão continua associado ao rótulo de filtro Cultura conforme versão atual. Não é uma decisão final de taxonomia. Códigos internos não dependem do nome visual. Os IDs históricos permanecem únicos; a UUID permite relacionamentos posteriores. A ordem dos campos de lista é preservada por position.

Contatos são canais públicos; não inserir senhas, e-mails administrativos, respostas de formulário, provas de vínculo ou anotações privadas nessas tabelas. As tabelas futuras de submissões, usuários, permissões administrativas, favoritos e notificações ficam para migrações específicas.

## Segurança

Todas as 14 tabelas têm RLS. anon e authenticated têm SELECT explícito, sem permissões de escrita. Somente Extras com editorial_status=published são visíveis publicamente, incluindo relações. Eventos internos e eventos/seleções em rascunho permanecem invisíveis, mesmo se associados a uma Extra publicada. Os privilégios do dono do banco continuam sendo administrativos; não use chaves secretas no frontend.

## Aplicação

Com o CLI vinculado exclusivamente ao projeto edu-dev e o servidor Next encerrado:

```powershell
npx.cmd supabase --version
```

CLI v3:

```powershell
npx.cmd supabase db push --remote=jkfptsrzjzejmoxljzfw --dry-run
```

Confirme a identidade do projeto no terminal e que a única migração prevista é 20261230192500_edu_catalog.sql. Se a prévia estiver correta:

```powershell
npx.cmd supabase db push --remote=jkfptsrzjzejmoxljzfw
```

Se for CLI v2, utilize `--linked --dry-run` e depois `--linked`, confirmando o vínculo com edu-dev. Não utilize db reset, nem --include-seed.

## Verificação e amostra

No SQL Editor do projeto edu-dev, execute o arquivo catalog_rls.sql inteiro. Ele cria dois registros de teste, simula os papéis anon/authenticated e reverte a transação. Se houver erro, não carregue a amostra. Em CLI v3 é possível executar o mesmo arquivo via:

```powershell
npx.cmd supabase db query --remote=jkfptsrzjzejmoxljzfw --file supabase/checks/catalog_rls.sql
```

Depois de a migração e os testes de permissões serem confirmados, a amostra pode ser inserida executando edu_dev_drafts.sql no SQL Editor do edu-dev ou usando db query --remote=... --file. A amostra só pode ser carregada em catálogo vazio e não sobrescreve dados existentes. Todos os dez registros e eventos começam em draft. A revisão editorial e a publicação de teste no ambiente de desenvolvimento serão deliberadas em etapa separada.

## Limitações e próximo passo

A estrutura, cobertura de políticas e correspondência dos 10 registros foram verificadas estaticamente. Não há PostgreSQL disponível no ambiente de preparação, portanto a execução real da migração e o teste RLS precisam ocorrer no Supabase. Não foi realizada alteração remota por este pacote. A integração React, configuração de URL e chave publicável, tipos do banco e importador dos formulários serão implementados após validar o esquema.
