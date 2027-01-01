# EdU — complemento do Bloco 7C1 (31/12/2026)

Aplicar **sobre o Bloco 7C1 (Refinamento Auth)**. Este pacote não substitui a pasta inteira do projeto: contém exclusivamente arquivos modificados e esta nota. Não há dependência nova, migration, modificação de tipos do Supabase ou necessidade de mexer em `.env.local`.

## Cabeçalho e conta

- Escala contínua entre 820 e 1440 px: logotipo 20 → 28 px; navegação 13 → 16 px; cabeçalho 52 → 60 px; espaçamento da navegação 11 → 28 px.
- Visitante: ícones de entrar e de configurações. Conta conectada: notificações e avatar. O indicador de página ativa permanece uma linha discreta.
- Menu autenticado em dois níveis: identidade, configurações, sair; preferências com retorno ao primeiro nível. Visitantes acessam preferências diretamente. O menu preserva controles específicos de cada página e não expõe um link de Minha conta antes da página existir. Tema e modo de visualização preservam sua lógica anterior.
- As opções usam agrupamento segmentado, menos bordas e espaçamento entre seções. Idioma ainda é fixo em Português (BR) e está representado como informação, não seleção funcional.

## Recuperação do adendo de 26/12 (R01–R11)

| Item | Estado |
|---|---|
| R01–R03 | Transição em altura intrínseca no fluxo da grade/lista, com compensação de gap, fechamento imediato da prévia anterior ao trocar de Extra e respeito a movimento reduzido; browsers sem transições discretas usam abertura/fechamento imediatos. |
| R04 | Rolagem somente na abertura intencional por clique/teclado, se os limites da prévia estiverem fora da região visível. Hover não desloca automaticamente a página. |
| R05 | Escape devolve foco ao acionador; Enter e Espaço continuam nativos. |
| R06 | Prévia fechada ou em fechamento fica inert e não permite foco nem clique. |
| R07–R08 | Região nomeada via aria-labelledby; lista de áreas e contatos possuem rótulos com contexto da Extra. |
| R09 | Campos opcionais da prévia são omitidos quando indisponíveis. Registros publicados individualmente inválidos não derrubam os válidos; sinalização no log do servidor, sem inventar informações. Falha de consulta, duplicidade global ou conjunto inteiro inválido continuam sendo erros. Validação de publicação continua estrita. |
| R10 | Nome do canal tem fallback para seu tipo; tipos não reconhecidos continuam restritos ao perfil, conforme política existente. Limite de três canais, sem e-mail. |
| R11 | URL validada com o mesmo mecanismo HTTP(S) usado no perfil; mailto apenas no contexto apropriado do perfil. |

O pseudo-elemento da âncora Ver perfil, que tornava toda a prévia clicável, foi removido. Só o link e os canais respectivos navegam. A área clicável do card **compacto** não mudou.

## Busca

Pesquisa por nome, categoria, tipo, siglas e nomes de institutos/faculdades, áreas de atuação e interesses. Normaliza acentos, pontuação, conectivos e aceita aproximações por inserção, remoção, substituição e inversão de caracteres. Termos curtos e siglas recebem tratamento conservador para evitar resultados irrelevantes. Todos os termos relevantes precisam corresponder; os filtros existentes continuam cumulativos. Trata-se de busca lexical, não interpretação semântica por IA.

## Decisões pendentes

- Aparência dos canais da prévia: caixas atuais mantidas até escolher a alternativa de ícones.
- Áreas clicáveis no catálogo: não implementadas até decidir semântica (filtro específico de área, distinto dos interesses amplos; exibição de filtros ativos removíveis).
- Página Minha conta, gerenciamento de Extras, notificações reais e ferramentas de registro de atividades: blocos futuros.

## Validação local no Windows

Feche o servidor em execução (Ctrl+C) antes de sobrescrever. Extraia este pacote na raiz do projeto, substituindo somente os arquivos coincidentes. Não substitua `.env.local`, `.git` ou `node_modules`.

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

Se o build falhar com EPERM ao limpar `.next`, feche os processos do EdU, pause eventual sincronização do OneDrive e remova somente o diretório de build com `Remove-Item -Recurse -Force .next`. Faça o build novamente antes dos E2E. Não remova arquivos fonte nem o ambiente local.
