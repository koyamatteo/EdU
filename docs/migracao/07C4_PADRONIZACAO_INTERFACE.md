# EdU — complemento 7C4: padronização da interface

Este pacote é **cumulativo dos Blocos 7C3 e 7C4**. Pode ser instalado diretamente sobre o 7C2 ou sobre o 7C3. Não é uma cópia integral do repositório e não deve ser usado para substituir a pasta inteira. A nota anterior 07C3 continua válida, exceto pela menção a tooltips nativos, substituídos nesta revisão.

## Dicas de interface

- Componente único `EduTooltip` e estilo global `Tooltip.css`, incluídos pelo layout raiz de todas as rotas.
- Atributo `data-tooltip` vincula a dica ao controle. Não utiliza `title` nativo; os rótulos acessíveis continuam no elemento de origem, e a dica duplicada é visual.
- Fundo neutro escuro da identidade EdU no tema claro, contraste invertido no escuro, tipografia Inter, cantos discretos e transição curta respeitando a preferência de redução de movimento.
- Exibição após breve hover ou foco visível de teclado. Esconde ao sair, acionar, pressionar Escape, trocar de página ou rolar; se um controle focado por teclado continua visível, a dica acompanha a rolagem. Não surge em interações de toque. O posicionamento evita corte nas bordas e não depende do overflow do card/painel.
- Aplicado ao cabeçalho (entrar, conta, notificações e configurações), controles de fechar/voltar, filtros, ações de remover filtro, prévia e canais dos cards, nomes completos dos institutos, datas da agenda, controles de visualizar/ocultar senha e às ações do perfil cujo rótulo fica oculto em telas compactas.
- No seletor de institutos, a dica prioriza a lateral para evitar cobrir a lista. As siglas e a busca por nome completo permanecem como definidas no 7C3.

## Revisão de padronização

- Os dois seletores personalizados do 7C3 estão incluídos e permanecem sem a lista nativa do sistema operacional.
- Checkboxes dos interesses usam a estética do EdU (incluindo tema escuro), mantendo os inputs nativos, seus rótulos, estados, foco e teclado. Em modo de cores forçadas, o controle volta à aparência acessível do sistema.
- As pesquisas do catálogo e do seletor de institutos usam o mesmo botão X, com ação de limpar e retorno de foco ao campo.
- Não há atributos `title` HTML remanescentes nos componentes ativos revisados. Mensagens de validação próprias do navegador e gerenciadores de senhas não são tooltips de interface e permanecem com seu comportamento nativo.
- Nenhuma mudança na disposição da expansão, semântica dos filtros, dados das Extras, autenticação ou Supabase.

## Instalação

Feche o servidor em execução. Extraia apenas este ZIP diretamente sobre a raiz do EdU (com o 7C2 ou 7C3 já aplicado) e substitua os arquivos coincidentes. O 7C3 separado não é necessário se este pacote for utilizado.

Não inclui `.env.local`, `.git`, `.next`, `node_modules`, migrations ou alteração de dependências.

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run typecheck:e2e
npm.cmd run build
npm.cmd run test:e2e
npm.cmd run test:e2e:auth
```

Se o build falhar, interrompa a sequência antes dos E2E. Caso seja EPERM na pasta `.next`, feche os processos do EdU, pause a sincronização do OneDrive se necessário e remova apenas o diretório de build.

Testado em Chromium, com 27 testes unitários, 29 testes E2E de catálogo/perfil e 2 de autenticação simulada, além de lint, TypeScript e build. Conferir visualmente também no Windows real, particularmente o cabeçalho autenticado, as siglas dos institutos, as dicas no tema escuro e os controles de senha.
