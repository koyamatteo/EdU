import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // A migração começa sem Cache Components ou outras opções experimentais.
    // A cópia estática é uma referência temporária, não o catálogo React.
    async headers() {
        return [
            {
                source: "/legacy/:path*",
                headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
            },
        ];
    },
};

export default nextConfig;
