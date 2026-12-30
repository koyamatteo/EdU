# EdU - Bloco 5B: integração do catálogo

## Escopo

Next.js passa a ler o catálogo e os perfis de uma camada de acesso no servidor. A fonte é selecionada explicitamente por EDU_DATA_SOURCE: local (amostra original, padrão) ou supabase (somente registros publicados pela RLS). Sem fallback silencioso. As páginas são geradas sob demanda, sem cache persistente dos registros durante esta fase. O layout, CSS, filtros, identificadores históricos, URLs e imagens locais não são alterados.

O catálogo carrega apenas os campos necessários aos cards, em páginas de 100 registros; o perfil é consultado separadamente pelo slug. Os relacionamentos são convertidos ao modelo existente, validados pelo Zod e ordenados por position. O modelo atual da interface mostra apenas um processo seletivo; se vários estiverem vigentes, mostra o de prazo mais próximo. A agenda considera eventos publicados e públicos e usa o fuso cadastrado para converter timestamps sem data ou horário explícitos. Campos internos adicionais do esquema não são repassados à interface.

A chave publicável é utilizada exclusivamente no servidor neste bloco. Não utilize sb_secret, service_role ou tokens do CLI na aplicação. As permissões já testadas no bloco 5A continuam sendo a fronteira de segurança. Os tipos das linhas são descritos no adaptador; a geração automática de tipos do banco e a autenticação de usuários são etapas posteriores.

## Instalação

Extraia o ZIP diretamente na raiz do repositório EdU, mantendo os diretórios. Nenhum package.json, package-lock.json, CSS ou componente visual é substituído. O pacote inclui uma correção da amostra SQL para futuras instalações, sem necessidade de executá-la novamente no edu-dev.

Confirme que a dependência @supabase/supabase-js está instalada. Se não estiver, execute npm.cmd install @supabase/supabase-js.

Com o servidor encerrado:

```powershell
node --test scripts/test-catalog.mjs scripts/test-profile.mjs scripts/test-database-mapper.mjs
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

São 15 testes esperados. O build deve listar /explorar e /extras/[slug] como rotas dinâmicas. Caso falhe, não avance para o teste remoto.

## Configuração local

No painel do projeto edu-dev, abra Connect, copie a URL do projeto e a chave Publishable (sb_publishable_...). Não envie chaves ou tokens em mensagens.

Se ainda não existir .env.local, faça:

```powershell
Copy-Item .env.example .env.local
```

Abra .env.local no VS Code e preencha, preservando outras configurações existentes:

```dotenv
EDU_DATA_SOURCE=supabase
SUPABASE_URL=https://jkfptsrzjzejmoxljzfw.supabase.co
SUPABASE_PUBLISHABLE_KEY=COLE_A_CHAVE_PUBLICAVEL_AQUI
```

Confirme a URL em Connect. .env.local deve estar ignorado pelo Git (git check-ignore .env.local). Reinicie o servidor ao alterar a configuração.

## Teste remoto com catálogo vazio

```powershell
npm.cmd run dev
```

Abra http://localhost:3000/explorar. O resultado esperado é zero Extras: todas as dez reais estão em draft. http://localhost:3000/extras/antenadohz deve retornar página não encontrada. Este é o comportamento correto, não um erro. Se houver mensagem de erro de consulta, revise URL, chave publicável e Data API.

## Teste remoto positivo

Feche o servidor. O comando abaixo é reservado ao edu-dev. Ele corrige a visibilidade de ArraianadoHz e NatalinoHz na amostra existente, sem mudar o estado editorial, e publica apenas um registro explicitamente fictício e temporário para verificar a integração. O registro estará acessível anonimamente na API edu-dev até a limpeza; as dez Extras reais continuam privadas em draft. A função SQL aborta caso o catálogo não tenha exatamente dez rascunhos.

```powershell
npx.cmd supabase db query --remote=jkfptsrzjzejmoxljzfw --file supabase/fixtures/edu_dev_probe.sql
npm.cmd run dev
```

Abra http://localhost:3000/explorar; deve haver uma Extra, EdU - Extra fictícia de teste. Teste a pesquisa pelo nome, filtro Cultura e prévia. Abra http://localhost:3000/extras/edu-teste-integracao. O perfil deve mostrar participação, uma função, uma seção complementar e um evento público fictício. Eventos fictícios internos e rascunhos não devem aparecer. O perfil AntenadoHz ainda não está publicável pela API.

## Limpeza

Encerre o servidor e execute:

```powershell
npx.cmd supabase db query --remote=jkfptsrzjzejmoxljzfw --file supabase/fixtures/edu_dev_probe_cleanup.sql
```

O resultado esperado é 10 draft. O DELETE se restringe à UUID, ID histórico e slug exatos da Extra fictícia; suas relações são removidas por cascade. A classificação correta dos dois eventos reais permanece.

Para continuar a desenvolver o design com os registros de exemplo, altere EDU_DATA_SOURCE=local no .env.local e reinicie o servidor. Para um preview hospedado, configure explicitamente EDU_DATA_SOURCE=supabase e revise/aprove os dados antes da publicação. O modo local não deve ser usado para disponibilizar rascunhos publicamente.

## Validação e commit

A execução dos seis testes do adaptador em Node foi bem-sucedida no ambiente de preparação. O build Next.js e a conexão remota não foram executados aqui por falta das dependências instaladas e das credenciais do projeto; os comandos acima verificam esses pontos no ambiente real. Não há mudança de política RLS nem uso de credencial elevada pela aplicação.

Após concluir os testes e remover a Extra fictícia:

```powershell
git status
git check-ignore .env.local
git add .
git commit -m "Connect catalog and profiles to Supabase"
```

Revise git status antes de adicionar arquivos: .env.local, tokens, senhas e os dados temporários do CLI não devem aparecer entre os arquivos a versionar.
