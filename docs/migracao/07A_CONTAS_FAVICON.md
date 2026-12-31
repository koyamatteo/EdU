# EdU - Bloco 7A: fundação de contas e favicon

## Escopo

- Favicon do EdU nas páginas gerais e como fallback de perfil.
- Favicon próprio no perfil de cada Extra quando sua logo local existe. O título da aba permanece Nome da Extra | EdU.
- O arquivo public/Images/EdU.png usa a wordmark EdU e as cores atuais do cabeçalho; é um favicon provisório substituível pela marca definitiva.
- A lista de imagens disponíveis é resolvida no build (e no início do dev). Ao incluir uma nova imagem local, reinicie o dev ou realize novo build. O Storage ainda não fornece os logos do catálogo.
- Supabase SSR com sessão por cookies HttpOnly, SameSite Lax, Secure em produção e renovação pelo proxy do Next.js. Não é necessário adicionar uma chave secreta ou criar outro projeto.
- Novas tabelas de conta, concessão administrativa e representação por Extra, com RLS. O usuário só pode ler seu próprio perfil e vínculos e editar seu próprio nome. Não pode conceder permissões a si mesmo.
- O vínculo de representante e a concessão administrativa ainda não habilitam escrita no catálogo nem leitura de rascunhos. A interface e autorização das operações de gestão serão desenvolvidas em etapas próprias.
- O catálogo público permanece independente da sessão. EDU_AUTH_ENABLED permanece false por padrão. Este bloco não adiciona telas de login, cadastro, recuperação de senha, favoritos sincronizados, usuários reais ou integração com o POMI.

## Instalação e validação

Use a branch migration/next, com a árvore limpa. Extraia o ZIP **na raiz do EdU**, substituindo os arquivos versionados do pacote. O pacote corresponde ao commit 28c8236 do ZIP enviado. Não contém .env.local, node_modules, database.types.ts, arquivos de sessão nem chaves.

Com o servidor encerrado:

```powershell
npm.cmd ci
npm.cmd run test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run typecheck:e2e
npm.cmd run build
npm.cmd run test:e2e
```

São esperados 20 testes de funções e 12 de browser. O Playwright mantém EDU_DATA_SOURCE=local e EDU_AUTH_ENABLED=false, independentemente de .env.local. As dependências já estão versionadas em package.json e package-lock.json; não é necessário instalar @supabase/ssr separadamente.

Para conferir os favicons visualmente sem publicar nenhuma Extra, altere temporariamente o valor de EDU_DATA_SOURCE no .env.local para local, execute npm.cmd run dev e visite /explorar e /extras/antenadohz. Depois restaure supabase (e reinicie o servidor). Não crie .env.local a partir do exemplo por cima do arquivo real.

## Migração do banco edu-dev

A primeira validação do aplicativo usa os tipos anteriores, pois não consulta as novas tabelas ainda. O próximo passo é aplicar a migração e regenerar os tipos reais.

```powershell
npx.cmd supabase db push --remote=jkfptsrzjzejmoxljzfw --dry-run
```

Deve indicar somente 20261231140000_edu_accounts.sql no destino edu-dev. Se houver outra migração pendente ou destino diferente, interrompa e confira.

```powershell
npx.cmd supabase db push --remote=jkfptsrzjzejmoxljzfw
npx.cmd supabase db query --remote=jkfptsrzjzejmoxljzfw --file supabase/checks/accounts_rls.sql
npx.cmd supabase db query --remote=jkfptsrzjzejmoxljzfw --file supabase/checks/catalog_rls.sql
```

Os checks são transacionais e revertem as contas e Extras fictícias. O ambiente não deve ficar com usuários ou dados de teste. A segunda consulta confirma que nenhuma permissão do catálogo foi ampliada. Nenhum e-mail deve ser enviado.

```powershell
npx.cmd supabase gen types --lang typescript --remote=jkfptsrzjzejmoxljzfw --schema public | Out-File -Encoding utf8 src/lib/supabase/database.types.ts
Get-Content src/lib/supabase/database.types.ts -TotalCount 20
Select-String -Path src/lib/supabase/database.types.ts -Pattern 'user_profiles:','edu_admins:','extra_representatives:'
npm.cmd run typecheck
npm.cmd run build
```

Se algum comando falhar, pare antes de versionar. O Supabase Auth será ativado no aplicativo no Bloco 7B, após configurar os URLs autorizados, fluxos de e-mail e páginas de autenticação. Não altere a configuração do Vercel nem habilite EDU_AUTH_ENABLED nesta etapa.

## Finalização

```powershell
git status
git check-ignore .env.local
git add .
git --no-pager diff --cached --name-only
git commit -m "Prepare account foundation and dynamic favicons"
git push origin migration/next
```

Não faça merge com main. Nenhum arquivo de credenciais deve aparecer no diff.

## Organização de contas

| Tabela | Função | Escrita disponível ao usuário |
| --- | --- | --- |
| auth.users | Identidade gerenciada pelo Supabase Auth | Apenas pelos fluxos de Auth |
| user_profiles | Dados privados do perfil pessoal | Inserção do próprio perfil e alteração do próprio nome |
| edu_admins | Concessão administrativa | Não |
| extra_representatives | Vínculo autorizado com uma Extra | Não |

A conta não depende de ser representante, e a tabela de representação permite múltiplas Extras por pessoa. Não é necessário manter senha, tokens, e-mail duplicado ou função administrativa na tabela de perfil. Uma identidade externa poderá ser associada por um fluxo futuro validado, sem usar metadata editável pelo usuário para autorizações.

## Sessões

GetCatalogClient continua sendo um cliente público sem sessão. GetSessionClient cria um cliente novo por requisição, somente no servidor; o parâmetro WriteCookies deve ser true exclusivamente em Server Actions ou Route Handlers que possam escrever cookies. O proxy atualiza cookies expirados e os cabeçalhos anti-cache enviados pela biblioteca. GetCurrentUser verifica o usuário consultando o Auth, mas não substitui políticas RLS ou verificação de privilégios. Não use getSession() como prova de identidade.

Os futuros endpoints de autenticação e a página de conta devem manter respostas privadas sem cache e verificar a identidade no servidor antes de ler ou escrever dados. A confirmação e a recuperação de senha, incluindo callbacks e URLs permitidos, serão testadas no próximo bloco com uma conta de desenvolvimento.

## Validação do pacote

Node 26.15.0, com as dependências exatas do lock: testes unitários, lint, TypeScript e build aprovados. O favicon geral, o favicon de AntenadoHz e Ecocar e o fallback de rota ausente foram verificados em respostas HTTP do build. O catálogo também respondeu para visitantes com a flag de autenticação habilitada e sem sessão.

As migrações de catálogo e contas e os checks de RLS foram executados em PostgreSQL WASM (PGlite), com schema auth de teste, e o rollback deixou zero registros fictícios. Isso valida o SQL em ambiente isolado, não substitui o check no Supabase real. Nenhuma modificação foi feita no projeto edu-dev durante a preparação.

Os 12 testes de navegador foram aprovados em Chromium 158 disponível no ambiente de preparação (a instalação oficial de Chromium 161 do Playwright foi bloqueada nesse ambiente). O navegador instalado anteriormente no seu PC continua sendo o recomendado para repetir os testes. Um cookie inválido também foi testado com a flag habilitada: o catálogo público retornou HTTP 200 e Cache-Control private, no-store. Login real e renovação de sessão autenticada ainda dependem do Bloco 7B.
