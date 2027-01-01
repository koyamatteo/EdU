# EdU — complemento do Bloco 7C2

Aplicar sobre o **Bloco 7C2 — Cabeçalho e Catálogo**. O ZIP contém somente os arquivos novos ou alterados neste complemento. Não inclui dependências, build, variáveis de ambiente, arquivos Git ou mudanças no Supabase.

## Decisões aprovadas

- Preservada a expansão atual da grade, incluindo o título e os estados visuais existentes. Por padrão continua ocupando a linha inteira. Não foram introduzidos novos formatos de prévia.
- Rodapé horizontal: “Ver perfil” à esquerda, ícones de contato à direita, sem a caixa visual dos botões anteriores. Os contatos mantêm áreas clicáveis e nomes acessíveis, tooltip nativo e leve ampliação do ícone no hover (respeitando movimento reduzido). No espaço muito estreito, os elementos podem quebrar linha para não sobrepor o conteúdo.
- O card compacto navega ao perfil, exceto pelo acionador da prévia. A expansão não navega por hover nem por clique na descrição. Apenas suas ações próprias (perfil, contato, tags) são interativas.
- As tags de área específicas aplicam/removem filtros por igualdade normalizada (acentos e maiúsculas), com combinação **E** entre áreas, cumulativa com categoria, tipo, pesquisa, unidade e interesses amplos. Os interesses amplos conservam sua combinação anterior. Tags de área permanecem discretas na prévia; filtros de área ativos aparecem acima do catálogo como cápsulas neutras removíveis e com X centralizado.
- Preferências de expansão no painel já existente: abrir ao passar o mouse (padrão ligado), e largura em Todas, 1, 2, 3 ou 4 colunas (somente na grade, padrão Todas). A largura respeita a quantidade de colunas disponíveis e os mesmos gutters da grade. O painel visual se alinha ao card selecionado, limitado às bordas; a linha continua reservada para a expansão, sem redistribuir outros cards. No modo lista, a expansão continua integral.
- Preferências salvas localmente em `EdU:Catalog:HoverPreview` e `EdU:Catalog:PreviewSpan`, restauráveis por “Restaurar padrão”. Não há sincronização entre dispositivos.
- Seletores próprios de Tipo de Extra e Institutos: paleta clara/escura do EdU, realce da seleção e navegação por teclado. Tipo abre para cima se houver mais espaço. Institutos mantém uma lista curta rolável com todas as siglas da lista existente, sem seções; busca interna por sigla ou nome completo. Os nomes também estão nos rótulos acessíveis e tooltips. O filtro de instituto continua dependendo da confirmação “Ver Extras”.
- A busca lexical de institutos, áreas e interesses e as animações recuperadas no Bloco 7C2 foram preservadas.

## Instalação e validação no Windows

1. Feche o servidor EdU em execução com Ctrl+C.
2. Confirme que o 7C2 está aplicado. Extraia **este** ZIP diretamente na raiz do EdU, substituindo os arquivos coincidentes. Não substitua a pasta do projeto inteira.
3. Rode, a partir da raiz:

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run typecheck:e2e
npm.cmd run build
npm.cmd run test:e2e
npm.cmd run test:e2e:auth
```

Se o build falhar por EPERM ao limpar `.next`, feche os processos EdU, pause temporariamente a sincronização do OneDrive e remova apenas `.next` antes de construir novamente. Não execute os E2E antes de o build concluir.

Valide também manualmente a abertura dos seletores no Windows, os estados escuros, a expansão em telas de diferentes larguras e a persistência das duas preferências após F5.

Não é necessário atualizar `.env.local`, instalar novos pacotes ou executar migrations. O ZIP é um patch incremental.
