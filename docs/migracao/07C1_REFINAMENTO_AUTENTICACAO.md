# Bloco 7C.1 - Refinamento da autenticação e cabeçalho

## Base

Patch incremental sobre `3dca63e` (`migration/next`). O arquivo ZIP completo do commit foi usado como referência. Extrair este pacote na raiz do projeto, substituindo somente os arquivos incluídos. Não há alterações em `.env.local`, tipos gerados, migrações SQL, Supabase, SMTP, `package-lock.json`, dependências ou branch `main`.

## Interface aprovada

- Cabeçalho desktop com navegação compacta à esquerda e traço discreto na aba ativa, mantendo as proporções no catálogo, perfil e autenticação.
- Visitante: entrada por ícone de pessoa e configurações. Autenticado: sino e avatar provisório (iniciais), nas mesmas duas posições.
- O avatar abre conta e configurações, com nome completo no menu e encerramento de sessão; o nome não disputa espaço na barra. Somente um painel permanece aberto. Escape, fechamento e foco associados ao botão correto.
- Sino abre um estado vazio. Seguimento de Extras, eventos salvos, lembretes e notificações persistidas são funcionalidades futuras; não foram criadas notificações artificiais.
- Páginas de autenticação: cabeçalho de 52px, link Voltar, e visualização independente da senha e da confirmação quando presentes. Campos continuam ocultos por padrão. Validações de senha e segurança server-side do 7B permanecem intactas.
- A aparência definitiva do avatar e a página Minha conta ficam para 7C.2. Mobile atual apenas preservado funcionalmente, sem redesign.

## Verificação local

```powershell
git status -sb
npm.cmd run test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run typecheck:e2e
npm.cmd run build
npm.cmd run test:e2e
npm.cmd run test:e2e:auth
```

O novo `test:e2e:auth` usa um servidor local separado, porta 3102, configurado exclusivamente com domínio `.invalid` e dados de teste. A simulação está em `tests/auth-e2e`; não altera o código de autenticação real nem acessa o Supabase remoto. A suíte testa autenticação simulada, retorno correto após sair, largura dos dois espaços do cabeçalho, exclusividade dos menus, Escape e visibilidade/validação de senhas. Não requer novas dependências nem configuração de e-mail.

Para conferir com a sua conta DEV real, mantenha o `.env.local` atual, inicie `npm.cmd run dev` e acesse `/explorar`. Confira o sino vazio, avatar, menu, configurações, transição entre os painéis, logout e login. Para comparar a UI de perfil, use temporariamente `EDU_DATA_SOURCE=local`, reinicie o servidor e acesse `/extras/antenadohz`. Depois retorne a `supabase` e reinicie. Não é necessário configurar novamente o SMTP nem aplicar uma migração (nenhuma está incluída).

## Próximo bloco

7C.2: aprovar mockups da página Minha conta, gerenciar nome/imagem e credenciais, com decisões de privacidade e segurança antes da implementação. A sincronização de favoritos/seguimento e notificações reais será tratada separadamente.
