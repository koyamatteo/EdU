import type { NextConfig } from "next";
import { readdirSync } from "node:fs";
import { join } from "node:path";

// Imagens locais //

const FaviconFiles = readdirSync(join(process.cwd(), "public", "Images"), { withFileTypes: true })
    .filter(Entry => Entry.isFile() && /\.(png|jpe?g|webp|svg|avif|gif)$/i.test(Entry.name))
    .map(Entry => Entry.name)
    .sort();

// Configurações //

const nextConfig: NextConfig = {
    devIndicators: false,
    env: { EDU_FAVICON_FILES: JSON.stringify(FaviconFiles) },
};

export default nextConfig;
