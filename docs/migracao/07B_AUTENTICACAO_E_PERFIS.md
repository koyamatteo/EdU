# Bloco 7B - Autenticação e ajustes nos perfis

## Escopo

- Cabeçalho: visitante vê Entrar e Configurações separadamente. Conta autenticada vê avatar provisório de iniciais e nome; o mesmo botão abre configurações e logout.
- Login, cadastro, confirmação de e-mail, recuperação e redefinição de senha. A página de login retorna à página de origem quando ela é uma rota pública prevista. Não abre outra aba do navegador.
- Título das abas usa hífen. Agenda com dia/mês e visibilidade; os registros locais são exemplos e os eventos internos continuam excluídos do catálogo remoto. Remoção dos ícones genéricos repetidos em Conheça o projeto e dos ícones de fallback sem significado nas funções.
- Navegação Início/Sobre, categorias, mobile atual e CSS autoral preservados. Novo projeto visual mobile, upload da imagem de conta, página de conta e favoritos sincronizados não fazem parte deste bloco.
- Qualquer e-mail válido é aceito no desenvolvimento; não há vínculo automático com a Unicamp ou com Extras.

## Base

ZIP incremental sobre o snapshot 28c8236 e os arquivos do Bloco 7A. Foram preservados os tipos gerados do banco, o package-lock, os dados remotos, os rascunhos e a branch main. O ZIP não inclui .env.local, segredos, node_modules, .next ou novas migrações. Se tiver alterações locais posteriores ao 7A nos mesmos arquivos, compare antes de substituir.

## 1. Fechar 7A

Se as verificações já passaram, não é necessário repeti-las. Caso contrário, na raiz EdU:

```powershell
npx.cmd supabase db query --remote=jkfptsrzjzejmoxljzfw --file supabase/checks/accounts_rls.sql
npx.cmd supabase db query --remote=jkfptsrzjzejmoxljzfw --file supabase/checks/catalog_rls.sql
```

Gere os tipos do banco antes de usar o novo código; se já os regenerou e os três nomes aparecem, pule esta etapa.

```powershell
$Types = Join-Path $env:TEMP "EdU_database.types.ts"
npx.cmd supabase gen types --lang typescript --remote=jkfptsrzjzejmoxljzfw --schema public | Out-File -Encoding utf8 $Types
if ($LASTEXITCODE -ne 0) { throw "Falha na geração dos tipos" }
$Content = Get-Content $Types -Raw
if ($Content -notmatch "export type Database" -or $Content -notmatch "user_profiles:" -or $Content -notmatch "edu_admins:" -or $Content -notmatch "extra_representatives:") { throw "Tipos incompletos" }
Copy-Item $Types src/lib/supabase/database.types.ts
```

Mantenha .env.local ignorado e confira git status. Se quiser commits separados, antes de extrair o 7B, finalize o commit do 7A e envie à migration/next.

## 2. Aplicar o ZIP

Extraia sobre a raiz EdU. Não há nova dependência: não rode npm ci novamente se a instalação atual está íntegra.

```powershell
git status -sb
npm.cmd run test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run typecheck:e2e
npm.cmd run build
npm.cmd run test:e2e
```

O Playwright usa fonte local e autenticação desativada para os testes de regressão, independentemente do .env.local.

## 3. Configurar Auth no projeto edu-dev

Somente no projeto DEV: Authentication no painel Supabase.

- Ative o provedor Email, permita cadastro de teste e exija confirmação do e-mail.
- URL Configuration: use Site URL http://localhost:3000 para o desenvolvimento local e adicione o Redirect URL exato http://localhost:3000/auth/confirm. Não use curingas amplos ou a produção antiga.
- Authentication > Emails: edite os templates de confirmação de cadastro e recuperação de senha. Os links devem usar o TokenHash e o endereço de retorno enviado pelo app, e não o ConfirmationURL padrão.

Confirm signup:

```html
<h2>Confirme seu e-mail</h2>
<p>Confirme o cadastro da sua conta EdU.</p>
<p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=email">Confirmar e-mail</a></p>
```

Reset password:

```html
<h2>Recuperação de senha</h2>
<p>Se você solicitou recuperar sua senha, siga o link abaixo.</p>
<p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=recovery">Redefinir senha</a></p>
```

O formulário intermediário /auth/confirm só consome o token mediante a ação Continuar, evitando que scanners de e-mail o consumam apenas ao visitar a URL. Não compartilhe URLs de confirmação, tokens, senhas ou cookies.

Documentação oficial: https://supabase.com/docs/guides/auth/passwords e https://supabase.com/docs/guides/auth/smtp. O serviço de e-mail padrão Supabase pode restringir destinatários e quantidade de envios; para testes use o e-mail autorizado do projeto. Antes do cadastro público, revisar SMTP, rate limits, abuso, privacidade e recuperação.

## 4. Ativar somente no ambiente local

Em .env.local, preserve as variáveis existentes e altere/adicione:

```dotenv
EDU_AUTH_ENABLED=true
EDU_AUTH_SITE_URL=http://localhost:3000
```

EDU_DATA_SOURCE=supabase pode permanecer. Os rascunhos continuam invisíveis.

```powershell
npm.cmd run dev
```

Abra http://localhost:3000/explorar ou http://localhost:3000/entrar.

Para mudar temporariamente para a amostra de perfis, use EDU_DATA_SOURCE=local, reinicie, examine e restaure supabase. A autenticação e a fonte de catálogo são independentes.

## 5. Aceite real de Auth

- Entrar é uma página independente; a navegação pública continua disponível.
- Criar conta com e-mail autorizado; verificar que não entra antes da confirmação.
- Clicar no link de confirmação, depois Continuar; verificar nome e iniciais no cabeçalho.
- Recarregar, navegar entre páginas, abrir configurações, mudar tema, sair e entrar de novo.
- Recuperar senha, conferir e-mail, clicar Continuar e redefinir; depois entrar com a nova senha.
- Conferir que retorno com URL externa é recusado, confirmação inválida ou expirada falha e contas não acessam rascunhos/eventos internos.
- Verifique no Supabase que public.user_profiles tem o perfil da conta confirmada; concessões admin/representante continuam separadas. Não compartilhe dados pessoais no chat.
- Somente depois decidir configuração de autenticação no Preview da Vercel. EDU_AUTH_SITE_URL deve ser um endereço estável e autorizado, com /auth/confirm na lista exata de Redirect URLs. Manter main intacta.

## Validação do pacote

24 testes lógicos, 15 testes Playwright, lint, TypeScript (incluindo e2e) e build foram aprovados em cópia isolada. A versão de Chromium usada foi 158; Node 24.24.0 no executor, enquanto a máquina do Koya usa Node 26. Os tipos Accounts foram representados localmente conforme a migração 7A para validação; substitua somente pela geração real acima, não por tipos inventados. Também foram exercitados login, leitura do próprio perfil, sessão após reload, logout, confirmação de recuperação e redefinição com API simulada. Isso não comprova a entrega de e-mails nem a configuração do Supabase remoto. A validação real depende dos passos de configuração e aceite no ambiente edu-dev.
