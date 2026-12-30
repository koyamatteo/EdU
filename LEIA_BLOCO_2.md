# EdU - Bloco 2: catálogo React

Aplicar na raiz do repositório EdU, na branch `migration/next`, após o commit
da base e a instalação do Zod (`npm.cmd install zod`).

## Aplicação

Extraia o conteúdo deste ZIP diretamente na pasta EdU, não dentro de uma
subpasta com o nome do ZIP. Autorize substituir somente:
- src/app/page.tsx
- scripts/sync-legacy.mjs

O restante é novo. Nenhum package.json, package-lock.json, .git ou node_modules
está incluído. Não apague os diretórios anteriores.

## O que mudou

- / redireciona para /explorar, renderizado por React/Next.js.
- /legacy/html/Explore.html continua existindo para comparação.
- Os 10 registros foram copiados sem alterações para src/data/extras.ts.
- O repositório local valida a amostra no servidor usando Zod.
- A ponte gera a cópia JS da nova fonte de dados e adapta apenas o retorno
  do perfil estático para /explorar quando aberto a partir do catálogo React.
- CSS autoral isolado sob .EduExplore, preservando tokens, fontes, imagens e
  seletores. Alterações ou correções visualmente intencionais não foram feitas.
- Mantidos pesquisa aproximada, categorias, tipo, filtros por instituto e
  interesses, tags, contagem, prévia, tema, grade/lista e retorno do perfil.
- As navegações Início e Sobre mantêm o comportamento anterior nesta etapa.
- Tema Auto é lido após hidratação; pode haver breve troca visual.
- IDs estáveis são usados como keys; ordem aleatória é aplicada após hidratação.
- Taxonomia original preservada (Impacto/Cultura), até revisão de nomenclatura.

## Conferência local

```powershell
npm.cmd run dev
```

Abrir http://localhost:3000/explorar e comparar com
http://localhost:3000/legacy/html/Explore.html. Testar pesquisa, filtros
combinados, limpar/remover tags, trocar tema, lista/grade, abrir/fechar prévia
por mouse e teclado, abrir perfil e voltar preservando ordem/filtros/posição.
Testar também tela estreita e ausência de resultados.

Encerrar servidor com Ctrl+C. Executar:

```powershell
node --test scripts/test-catalog.mjs
npm.cmd run build
npm.cmd run lint
npm.cmd run typecheck
git status
```

O ambiente de preparação não tinha Next.js, React, TypeScript CLI ou Zod
instalados. Foram conferidos os 10 registros, a lógica de busca executada
com Node, o escopo/delimitadores do CSS e a ponte estática. Build, lint,
validação Zod e comportamento visual/teclado dependem do teste na máquina
de desenvolvimento. Não trate este ZIP como aprovação de publicação.

Após todos os testes, versionar com Git. Não mover ainda para main.
