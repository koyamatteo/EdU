import type { Metadata } from "next";
import type { ReactNode } from "react";

// Metadados //

export const metadata: Metadata = {
    title: {
        default: "EdU | Extras da Unicamp",
        template: "%s | EdU",
    },
    description: "Catálogo independente de atividades extracurriculares da Unicamp.",
    // Indexação //
    robots: {
        index: false,
        follow: false,
    },
};

// Estrutura da página //

type RootLayoutProps = {
    children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
    return (
        <html lang="pt-BR">
            <body>{children}</body>
        </html>
    );
}
