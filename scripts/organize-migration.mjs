// Dependências //

import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";

// Repositório //

const Root = process.cwd();
const Apply = process.argv.includes("--apply");
const Archive = "docs/archive/legacy";
const ThisScript = "scripts/organize-migration.mjs";
const Path = Name => resolve(Root, Name);
const Git = (...Args) => execFileSync("git", Args, { cwd: Root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const Fail = Message => { throw new Error(Message); };
const Read = Name => readFileSync(Path(Name), "utf8");
const Normalize = Text => Text.replace(/\r\n/g, "\n");
const Rel = Name => relative(Root, Name).split(sep).join("/");

// Verificações //

function Require(Name, Directory = false) {
    if (!existsSync(Path(Name))) Fail("Não encontrado: " + Name);
    const Info = lstatSync(Path(Name));
    if (Info.isSymbolicLink() || (Directory ? !Info.isDirectory() : !Info.isFile())) Fail("Tipo de arquivo inesperado: " + Name);
}

function Tree(Name) {
    const Start = Path(Name);
    if (!existsSync(Start)) return [];
    const Result = [];
    function Walk(Current) {
        const Info = lstatSync(Current);
        if (Info.isSymbolicLink()) Fail("Link simbólico encontrado: " + Rel(Current));
        if (Info.isDirectory()) {
            for (const Child of readdirSync(Current)) Walk(join(Current, Child));
        } else if (Info.isFile()) Result.push(Rel(Current));
        else Fail("Tipo inesperado: " + Rel(Current));
    }
    Walk(Start);
    return Result;
}

if (resolve(Git("rev-parse", "--show-toplevel")).toLowerCase() !== resolve(Root).toLowerCase()) Fail("Execute na raiz do EdU.");
const Branch = Git("branch", "--show-current");
if (Branch !== "migration/next") Fail("Branch atual: " + Branch + ". Esperada: migration/next.");
const Head = Git("rev-parse", "HEAD");
const Status = Git("status", "--porcelain=v1", "--untracked-files=all");
const Pending = Status.split(/\r?\n/).filter(Line => Line && Line !== "?? " + ThisScript);
if (Pending.length) Fail("Há alterações não versionadas. Faça commit ou revise antes de continuar:\n" + Pending.join("\n"));

for (const Folder of ["html", "Js", "Styles", "Images", "Fonts", "src", "scripts", "public"]) Require(Folder, true);
for (const File of ["package.json", "package-lock.json", "next.config.ts", "README.md", "scripts/sync-legacy.mjs",
    "src/app/extras/[slug]/page.tsx", "src/app/explorar/page.tsx", "src/components/Profile/ProfileUI.tsx"]) Require(File);

if (!Read("src/components/Profile/ProfileUI.tsx").includes('<summary className="Row">')) Fail("A correção das seções do perfil ainda não foi aplicada.");
if (!Read("src/components/Catalog/CatalogCard.tsx").includes('"/extras/"')) Fail("Os cards ainda não apontam para os perfis React.");

// Movimentações //

const Moves = [
    ["Images", "public/Images"],
    ["Fonts", "public/Fonts"],
    ["html", Archive + "/html"],
    ["Js", Archive + "/Js"],
    ["Styles", Archive + "/Styles"],
    ["scripts/sync-legacy.mjs", Archive + "/sync-legacy.mjs"]
];
for (const Doc of ["DECISIONS.md", "ROADMAP.md", "PROGRESS.md"]) {
    if (existsSync(Path(Doc))) Moves.push([Doc, "docs/" + Doc]);
}
for (const Doc of readdirSync(Root).filter(Name => /^LEIA_(?:MIGRACAO|BLOCO_\d+|AJUSTES_BLOCO_\d+)\.md$/i.test(Name))) {
    Moves.push([Doc, "docs/migracao/" + Doc]);
}

for (const [From, To] of Moves) {
    if (!existsSync(Path(From))) Fail("Origem ausente: " + From);
    if (existsSync(Path(To))) Fail("Destino já existente: " + To);
    const Info = lstatSync(Path(From));
    Require(From, Info.isDirectory());
    if (Info.isDirectory()) Tree(From);
}
if (existsSync(Path(Archive))) Fail("O arquivo histórico já existe: " + Archive);

// Referências //

const Changes = new Map();
const SourceFiles = Tree("src").filter(File => /\.(?:tsx?|jsx?|css|mjs|json)$/.test(File));
for (const File of SourceFiles) {
    const Original = Read(File);
    const Updated = Original.replaceAll("/legacy/Images/", "/Images/").replaceAll("/legacy/Fonts/", "/Fonts/");
    if (Updated.includes("/legacy/")) Fail("Referência estática não reconhecida: " + File);
    if (Updated !== Original) Changes.set(File, Updated);
}
if (Changes.size < 5) Fail("Número inesperado de referências aos recursos estáticos.");

const Pkg = JSON.parse(Read("package.json"));
if (Pkg.scripts?.predev !== "node scripts/sync-legacy.mjs" || Pkg.scripts?.prebuild !== "node scripts/sync-legacy.mjs") {
    Fail("Os scripts predev/prebuild mudaram. Revise-os antes de continuar.");
}
delete Pkg.scripts.predev;
delete Pkg.scripts.prebuild;
Changes.set("package.json", JSON.stringify(Pkg, null, 2) + "\n");

const Config = Normalize(Read("next.config.ts"));
const HeaderBlock = /\n\s*\/\/ Referência estática \/\/\n\s*async headers\(\) \{\n\s*return \[\n\s*\{\n\s*source: "\/legacy\/:path\*",\n\s*headers: \[\{ key: "X-Robots-Tag", value: "noindex, nofollow" \}\],\n\s*\},\n\s*\];\n\s*\},\n/;
if (!HeaderBlock.test(Config)) Fail("Configuração da ponte estática não reconhecida.");
Changes.set("next.config.ts", Config.replace(HeaderBlock, "\n"));

let README = Read("README.md");
for (const [From, To] of Moves.filter(([From]) => /^(DECISIONS|ROADMAP|PROGRESS)\.md$/.test(From))) {
    README = README.replace(new RegExp("(?<![\\w/])" + From.replace(".", "\\.") + "(?![\\w/])", "g"), To);
}
README += "\n\n## Desenvolvimento\n\n- `npm.cmd run dev` — servidor de desenvolvimento.\n- `npm.cmd run build` — compilação de produção.\n- `npm.cmd run lint` e `npm.cmd run typecheck` — verificações.\n- `node --test scripts/test-catalog.mjs scripts/test-profile.mjs` — testes.\n\n## Estrutura\n\n- `src/app/` — rotas Next.js.\n- `src/components/` — componentes React.\n- `src/features/` — funcionalidades e contratos.\n- `src/data/` — amostra local de Extras.\n- `src/styles/` — estilos.\n- `public/Images/` e `public/Fonts/` — recursos estáticos.\n- `scripts/` — testes e automações.\n- `docs/` — decisões, planejamento e histórico.\n\nA migração preserva a amostra de dez Extras para revisão editorial. O catálogo e os perfis não dependem mais da ponte HTML/JS.\n";
Changes.set("README.md", README);

// Referência estática gerada //

const Generated = "public/legacy";
const GeneratedFiles = Tree(Generated);
if (existsSync(Path(Generated))) {
    Require(Generated, true);
    if (Git("ls-files", "--", Generated)) Fail("A cópia gerada contém arquivos versionados. Não será removida.");
    try { Git("check-ignore", Generated); } catch { Fail("A cópia gerada não está ignorada pelo Git."); }

    for (const File of GeneratedFiles) {
        const Original = File.slice(Generated.length + 1);
        if (!/^(html|Js|Styles|Images|Fonts)\//.test(Original) || !existsSync(Path(Original))) Fail("Arquivo não reconhecido na cópia gerada: " + File);
        if (Original === "Js/extras.js") {
            const Expected = Normalize(Read("src/data/extras.ts")).replace("export const RawExtras =", "export const Extras =");
            if (Normalize(Read(File)) !== Expected) Fail("A cópia gerada está desatualizada. Execute o predev ou prebuild antes da organização.");
        } else if (Original === "Js/profile_creation.js") {
            const Expected = Normalize(Read(Original))
                .replace("const Previous = document.referrer && new URL(document.referrer);", 'const ReactCatalog = new URLSearchParams(window.location.search).get("catalog") === "react";\nif (ReactCatalog) Get("Back").href = "/explorar";\nconst Previous = document.referrer && new URL(document.referrer);')
                .replace('window.location.replace("./Explore.html");', 'window.location.replace(ReactCatalog ? "/explorar" : "./Explore.html");');
            if (Normalize(Read(File)) !== Expected) Fail("Perfil estático gerado não reconhecido: " + File);
        } else if (!readFileSync(Path(File)).equals(readFileSync(Path(Original)))) {
            Fail("Arquivo gerado diferente da origem: " + File);
        }
    }
}

const ArchiveReadme = "# Referência histórica\n\nHTML, JavaScript e CSS anteriores à migração React. Não fazem parte das rotas públicas. Os recursos originais foram movidos para public/Images e public/Fonts.\n\nO estado completo anterior à reorganização está no commit " + Head + ". Para consultar ou executar a versão anterior sem alterar a branch atual, use um worktree separado desse commit.\n";
Changes.set(Archive + "/README.md", ArchiveReadme);

// Prévia //

console.log("EdU - Organização da migração");
console.log("Branch:", Branch, "| Commit:", Head.slice(0, 7));
for (const [From, To] of Moves) console.log("Mover:", From, "->", To);
for (const File of Changes.keys()) console.log("Atualizar:", File);
if (GeneratedFiles.length) console.log("Retirar cópia estática gerada:", Generated, "(" + GeneratedFiles.length + " arquivos)");
console.log("Nenhum arquivo de origem será apagado. Nenhuma dependência será instalada.");

if (!Apply) {
    console.log("\nPrévia concluída. Para aplicar: node scripts/organize-migration.mjs --apply");
    process.exit(0);
}

// Aplicação //

for (const [From, To] of Moves) {
    mkdirSync(resolve(Path(To), ".."), { recursive: true });
    renameSync(Path(From), Path(To));
}
for (const [File, Content] of Changes) {
    mkdirSync(resolve(Path(File), ".."), { recursive: true });
    writeFileSync(Path(File), Content, "utf8");
}
if (existsSync(Path(Generated))) rmSync(Path(Generated), { recursive: true });

// Conferência //

if (Tree("src").filter(File => /\.(?:tsx?|jsx?|css|mjs|json)$/.test(File)).some(File => Read(File).includes("/legacy/"))) Fail("Ainda há referências à ponte estática.");
for (const [From, To] of Moves) if (existsSync(Path(From)) || !existsSync(Path(To))) Fail("Movimentação incompleta: " + From);
console.log("\nOrganização concluída. Execute os testes e revise git status antes do commit.");
