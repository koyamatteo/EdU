# EdU - Bloco 6: tipagem, testes e armazenamento

## Escopo

- Utiliza o tipo Database gerado pelo CLI no cliente Supabase e verifica estaticamente o formato das consultas antes do mapeamento Zod.
- Adiciona dez testes Playwright (Chromium), com servidor de produção local isolado na porta 3101, exclusivamente com EDU_DATA_SOURCE=local. Não lê, publica ou modifica registros no Supabase.
- Prepara dois buckets vazios para revisão e publicação de imagens, com política restritiva para usuários comuns. Não adiciona interface de upload, autenticação ou chaves elevadas ao site e não muda o uso das imagens em public/Images.
- Não substitui package.json, package-lock.json, .env.local, database.types.ts, databaseMapper.ts nem CSS/componentes.

## Tipagem e testes

Extraia o ZIP na raiz do EdU. O arquivo src/lib/supabase/database.types.ts deve ter sido gerado pelo CLI antes deste bloco, e o ajuste Omit em ProfileRow do bloco 5B deve permanecer.

Com o servidor encerrado:

```powershell
npm.cmd pkg set "scripts.test=node --test scripts/test-catalog.mjs scripts/test-profile.mjs scripts/test-database-mapper.mjs" "scripts.test:e2e=playwright test" "scripts.typecheck:e2e=tsc --noEmit -p tsconfig.e2e.json"
npm.cmd run test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run typecheck:e2e
npm.cmd run build
npm.cmd run test:e2e
```

O Playwright inicia e fecha o servidor automaticamente. Usa um modo local explícito mesmo quando .env.local tem EDU_DATA_SOURCE=supabase. O navegador foi instalado na etapa anterior. Deve encontrar os dez registros locais. O build usa rotas dinâmicas; não é preciso executar npm run dev. Saídas de diagnóstico ficam em .next/edu-e2e-results, ignoradas pelo Git.

Testes esperados: 15 testes de funções e mapeamento, dez testes de browser (entrada, pesquisa, filtros, navegação, lista/grade, perfil detalhado, perfil simples e ativos, 404, favoritos e tema, mobile). Os testes e tipos devem ser executados na máquina que tem as dependências e o database.types.ts real; neste ambiente de preparação não há essas dependências nem o navegador do projeto. Os seletores foram conferidos no código dos blocos anteriores. Não há afirmação de aprovação remota antecipada.

Caso um teste indique falha, envie a saída e não altere o código apenas para forçar aprovação. O teste de voltar ao catálogo verifica a restauração de pesquisa; os testes não dependem de datas futuras específicas dos exemplos.

## Storage

Depois da validação do aplicativo:

```powershell
npx.cmd supabase db push --remote=jkfptsrzjzejmoxljzfw --dry-run
```

Deve indicar somente a migração 20261230200000_edu_media.sql. Verifique o destino edu-dev. Se correto:

```powershell
npx.cmd supabase db push --remote=jkfptsrzjzejmoxljzfw
npx.cmd supabase db query --remote=jkfptsrzjzejmoxljzfw --file supabase/checks/media_storage.sql
```

Confirme quando solicitado. O teste verifica metadados, restrições de tamanho e MIME e a existência de RLS/política restritiva; não faz upload de arquivos.

- edu-media-review: privado, para materiais ainda em revisão, futuros uploads administrativos.
- edu-media-public: público por URL, para imagens efetivamente revisadas e autorizadas. Nunca colocar respostas, provas de vínculo, e-mails privados ou imagens pendentes nesse bucket.
- Limite inicial: 5 MiB por imagem; PNG, JPEG ou WebP. SVG remoto não será aceito nesta fase. Os ícones SVG locais continuam intactos.
- A política RESTRICTIVE edu_media_admin_only impede que anon/authenticated listem, gravem, movam ou removam objetos nesses buckets, mesmo que outra política permissiva seja adicionada. O download direto por URL do bucket público é uma exceção inerente a buckets públicos. Alterar futuramente a política de forma específica quando houver representantes/autenticação.
- Não inserir nem apagar metadados de objetos por SQL. Usar a Dashboard ou API de Storage para manipular arquivos. Não é necessário criar uma chave sb_secret ou service_role para o aplicativo.
- A migração cria apenas buckets vazios e política. Não move os logos atuais. Para a futura integração de imagens ao catálogo, serão necessários campos de referência e validação de arquivos reais, além de fluxo editorial explícito. Não há ingestão pública de arquivos nesta etapa.
- Geração de tipos do banco usa apenas schema public; a migração Storage não altera esse schema.

## Finalização

Após os testes e a verificação de Storage:

```powershell
git status
git check-ignore .env.local
git add .
git --no-pager diff --cached --name-only
git commit -m "Add typed Supabase client, browser tests and media storage"
```

Nenhuma chave real, arquivo .env.local, dados temporários do CLI ou relatórios de testes devem ser versionados. A próxima fase é preparar a Vercel para um preview sem publicar rascunhos.
