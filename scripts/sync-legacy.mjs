import { cp, mkdir, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Mantém a versão estática disponível para comparação durante a migração.
// Só substitui o espelho gerado public/legacy; os originais não são alterados.
const Root = dirname(dirname(fileURLToPath(import.meta.url)));
const Legacy = join(Root, "public", "legacy");
const Folders = ["html", "Js", "Styles", "Images", "Fonts"];

for (const Folder of Folders) {
    const Source = join(Root, Folder);
    const Info = await stat(Source);
    if (!Info.isDirectory()) {
        throw new Error("Pasta original não encontrada: " + Folder);
    }
}

// Valida os originais antes de limpar qualquer conteúdo do espelho.
await mkdir(Legacy, { recursive: true });
for (const Folder of Folders) {
    const Destination = join(Legacy, Folder);
    await rm(Destination, { recursive: true, force: true });
    await cp(join(Root, Folder), Destination, {
        recursive: true,
        force: true,
        errorOnExist: false,
    });
}

console.log("Referência estática sincronizada em public/legacy.");
