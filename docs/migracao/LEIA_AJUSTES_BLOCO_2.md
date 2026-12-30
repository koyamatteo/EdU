# EdU - Ajustes do Bloco 2

Extraia diretamente na raiz de EdU (branch migration/next), sobre os arquivos do Bloco 2. O ZIP contém apenas arquivos alterados e este README. Não substitui package.json nem package-lock.json.

## Ajustes

- Tags de filtro: somente valores e rótulos durante a renderização. O evento de remoção é declarado no botão.
- Indicador ocioso do Next.js: desativado em desenvolvimento; diagnósticos reais continuam disponíveis.
- Comentários: títulos curtos de seções em português, no estilo `// Nome da seção //`, `{/* Nome da seção */}` ou `/* Nome da seção */`. Diretivas do ESLint continuam presentes por necessidade técnica, sem descrições.
- Conteúdo, CSS declarativo, filtros e estrutura de páginas preservados. As versões HTML/CSS/JS de referência não são substituídas.
- A documentação que antes constava nos comentários iniciais de extras.ts foi movida para esta seção, abaixo.

## Conferência

No PowerShell:

```powershell
npm.cmd run lint
npm.cmd run typecheck
node --test scripts/test-catalog.mjs
npm.cmd run build
npm.cmd run dev
```

Abra /explorar e verifique a remoção de tags de instituto e de interesses. O build e lint precisam ser confirmados na instalação local do projeto; não há React/Next/Zod instalados no ambiente de preparação.

## Convenções de dados

Cada objeto alimenta catálogo, prévia e perfil. Id permanece fixo e Slug é único. null indica dado desconhecido; [] indica uma lista sem itens para exibir. Ausência de informação não significa ausência de atividade. Areas mantém tags textuais; Roles guarda informações por função.

Modelos de itens opcionais (copie para a lista correspondente): Events precisa de Name e Date. Sections precisa de Title e de Text ou URL. Roles precisa de Name; os demais campos são opcionais.

```ts
Events: [
    {
        Name: "",
        Date: null,
        Time: null,
        Location: null,
        Description: null,
        URL: null
    }
],
Sections: [
    {
        Title: "",
        Text: null,
        Label: null,
        URL: null
    }
],
Roles: [
    {
        Name: "",
        Icon: null,
        Task: null,
        Description: null,
        Skills: null,
        Tools: null,
        Training: null,
        Workload: null,
        Requirements: null,
        Project: null
    }
]
```
