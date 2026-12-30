# EdU - Bloco 3: perfis React

Pré-requisitos: base Next.js, Zod e Bloco 2 corrigido. Mantenha a branch migration/next.

## Instalação

Antes de aplicar, confirme lint, typecheck e testes do Bloco 2 e faça um commit. Extraia o ZIP diretamente na raiz de EdU. Os dois arquivos que substitui são:
- src/features/extras/repository.ts
- src/components/Catalog/CatalogCard.tsx

Os demais são novos. Não altere package.json, package-lock.json, nem remova os arquivos antigos.

## Rotas

- /explorar: catálogo React.
- /extras/antenadohz: perfil completo.
- /extras/quanta-jr: perfil simples.
- /extras/phoenix: outro perfil.
- /extras/nao-existe: tratamento de perfil inexistente.
- /legacy/html/Profile.html?slug=antenadohz: comparação com versão original.
- /legacy/html/Profile.html?slug=quanta-jr: comparação com versão original.

## Mudanças estruturais

O perfil consome o repositório de dados do catálogo. Cada slug dos dez registros tem sua rota própria e metadados. Os dados de agenda e processo seletivo usam o dia em São Paulo, atualizado no navegador ao carregar e voltar à página. Tema e texto ampliado, copiar link, favoritos locais, navegação lateral, expansões, instruções e contatos preservam a lógica da referência. O link de retorno usa histórico ao vir diretamente do novo catálogo.

O CSS do perfil foi isolado em .EduProfile, mantendo as declarações gráficas da referência. O HTML antigo fica disponível enquanto a comparação acontece. O perfil React não depende do JavaScript legado, mas ainda utiliza imagens, ícones e fontes copiados pela ponte estática. A etapa seguinte será consolidar essas pastas.

Comentários usam apenas títulos de seções em português; diretivas de lint são técnicas. Não foram adicionadas dependências.

## Testes

```powershell
npm.cmd run dev
```

Compare os perfis nos endereços acima. Verifique:
- Perfil completo AntenadoHz (áreas, agenda, projeto, rotina, botões, índice).
- Perfil simples Quanta Jr (tags, contatos) e Phoenix.
- Entrar no perfil a partir de /explorar com filtros e rolagem e voltar sem perder o estado.
- Abrir o perfil diretamente e voltar ao catálogo.
- Tema claro/escuro/automático; texto ampliado; abrir e fechar as configurações por Escape.
- Salvar e recarregar, copiar link, abrir/fechar informações; largura de celular.
- Slug inexistente.

Após fechar o servidor:

```powershell
node --test scripts/test-catalog.mjs scripts/test-profile.mjs
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

Os cinco testes puros de perfil passaram em Node, usando os registros reais. O escopo de CSS, os ícones fixos e os arquivos foram conferidos. O ambiente de preparação não tem a instalação local de Next/React/Zod; portanto ainda não foi possível executar o build, lint, typecheck, testes do Zod ou validar a aparência no navegador. Os dados continuam sendo amostra para revisão editorial, não uma versão pronta para divulgação.

## Organização posterior

Depois da aprovação visual, separar documentação em docs/, migrar imagens e fontes para public/ e retirar a ponte de referência com o respaldo dos commits. Não remover legacy antes de comparar.
