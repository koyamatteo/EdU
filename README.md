# EdU
Plataforma de descoberta e divulgação de atividades extracurriculares da Unicamp.
# EdU — Extras da Unicamp

Plataforma de descoberta e divulgação de atividades
extracurriculares da Unicamp.

## Objetivos

- Facilitar a descoberta de oportunidades extracurriculares.
- Centralizar informações sobre organizações estudantis.
- Facilitar o ingresso dos estudantes nas Extras.
- Auxiliar organizações na divulgação de suas atividades.

## Estado atual

Projeto em desenvolvimento individual.
Base de pesquisa inicial: 324 registros catalogados.

## Lançamento

Meta do MVP: 15/02/2027.

## Documentação

- docs/ROADMAP.md — planejamento e cronograma.
- PROGRESS.md — histórico de desenvolvimento.
- docs/DECISIONS.md — decisões técnicas e conceituais.


## Desenvolvimento

- `npm.cmd run dev` — servidor de desenvolvimento.
- `npm.cmd run build` — compilação de produção.
- `npm.cmd run lint` e `npm.cmd run typecheck` — verificações.
- `node --test scripts/test-catalog.mjs scripts/test-profile.mjs` — testes.

## Estrutura

- `src/app/` — rotas Next.js.
- `src/components/` — componentes React.
- `src/features/` — funcionalidades e contratos.
- `src/data/` — amostra local de Extras.
- `src/styles/` — estilos.
- `public/Images/` e `public/Fonts/` — recursos estáticos.
- `scripts/` — testes e automações.
- `docs/` — decisões, planejamento e histórico.

A migração preserva a amostra de dez Extras para revisão editorial. O catálogo e os perfis não dependem mais da ponte HTML/JS.
