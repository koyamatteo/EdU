// Dependências //

import { access, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

// Diretórios //

const Root = fileURLToPath(new URL("..", import.meta.url));
const Legacy = resolve(Root, "public", "legacy");
const Folders = ["html", "Js", "Styles", "Images", "Fonts"];

// Cópias estáticas //

for (const Folder of Folders) await access(join(Root, Folder));
await mkdir(Legacy, { recursive: true });
for (const Folder of Folders) await cp(join(Root, Folder), join(Legacy, Folder), { recursive: true, force: true });

// Dados //

const Data = await readFile(join(Root, "src", "data", "extras.ts"), "utf8");
if (!Data.includes("export const RawExtras =")) throw new Error("Formato da amostra incompatível com a ponte.");
await writeFile(join(Legacy, "Js", "extras.js"), Data.replace("export const RawExtras =", "export const Extras ="));

// Perfil - Navegação //

const ProfilePath = join(Legacy, "Js", "profile_creation.js");
let Profile = await readFile(ProfilePath, "utf8");
const BackMarker = "const Previous = document.referrer && new URL(document.referrer);";
const MissingMarker = 'window.location.replace("./Explore.html");';
if (!Profile.includes(BackMarker) || !Profile.includes(MissingMarker)) {
    throw new Error("O perfil legado mudou. Revise a ponte de retorno antes de continuar.");
}
Profile = Profile.replace(BackMarker, 'const ReactCatalog = new URLSearchParams(window.location.search).get("catalog") === "react";\nif (ReactCatalog) Get("Back").href = "/explorar";\n' + BackMarker);
Profile = Profile.replace(MissingMarker, 'window.location.replace(ReactCatalog ? "/explorar" : "./Explore.html");');
await writeFile(ProfilePath, Profile);
console.log("Referência estática sincronizada em public/legacy.");
