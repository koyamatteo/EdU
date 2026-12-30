import type { NextConfig } from "next";

// Configurações //

const nextConfig: NextConfig = {
    devIndicators: false,

    // Referência estática //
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
