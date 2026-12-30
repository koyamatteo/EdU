# EdU - Base da migração para Next.js (bloco 1)

Esta é uma ponte temporária de desenvolvimento. Não é o novo catálogo React, nem um pacote para publicação oficial. Não remove os arquivos HTML, JavaScript, CSS, fontes e imagens atuais.

## Instalação na branch de migração (PowerShell)

1. Pare qualquer servidor de desenvolvimento ativo.
2. Confirme que a pasta raiz é EdU e que a branch é migration/next.
3. Extraia **o conteúdo** deste ZIP na raiz do EdU. O ZIP inclui apenas seis novos arquivos: next.config.ts, tsconfig.json, src/app/layout.tsx, src/app/page.tsx, scripts/sync-legacy.mjs e este guia. Não contém .git, node_modules, package.json ou lockfile.
4. Acrescente a regra do espelho gerado ao .gitignore:

       Add-Content .gitignore "`n# Espelho estático local (migração)`n/public/legacy/`n/next-env.d.ts"

5. Configure os comandos do projeto:

       npm.cmd pkg set "scripts.predev=node scripts/sync-legacy.mjs" "scripts.prebuild=node scripts/sync-legacy.mjs" "scripts.lint=eslint src" "scripts.typecheck=tsc --noEmit"

6. Rode npm.cmd run dev. O catálogo original deve abrir ao visitar localhost:3000. Teste filtros, prévia e a navegação para um perfil. Verifique o Console do navegador: logos, fontes, ícones e módulos devem carregar sem 404.
7. Encerre o servidor com Ctrl+C. Rode:

       npm.cmd run build
       npm.cmd run lint
       npm.cmd run typecheck
       git status

   Se algum comando falhar, envie o erro completo antes de continuar. Não publique a versão intermediária.

## Arquivos e responsabilidades

- next.config.ts: configuração do Next.js sem recursos experimentais e instrução de não indexar o espelho temporário.
- tsconfig.json: TypeScript estrito, sem converter os JS legados, com alias @/* apontando para src.
- src/app/layout.tsx: estrutura HTML global e metadados ainda não indexáveis.
- src/app/page.tsx: redirecionamento de desenvolvimento para a página original do catálogo.
- scripts/sync-legacy.mjs: gera public/legacy a partir dos arquivos originais antes do dev e do build. Não edite o espelho, pois ele é regenerado.
- package.json e package-lock.json: permanecem os arquivos que você já configurou e instalou.

A etapa seguinte substituirá a ponte por um catálogo React, usando os dados existentes e componentes com estilos isolados. Não confunda a reprodução estática com a migração da interface.
