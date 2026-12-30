import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
    title: {
        default: "EdU | Extras da Unicamp",
        template: "%s | EdU",
    },
    description: "Catálogo independente de atividades extracurriculares da Unicamp.",
    // Antes da revisão dos perfis e da autorização de divulgação,
    // a versão em migração não deve ser indexada.
    robots: {
        index: false,
        follow: false,
    },
};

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
