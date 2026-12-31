// Dependências //

import AuthScreen, { type AuthSearch } from "@/components/Account/AuthScreen";

// Rota //

export const dynamic = "force-dynamic";
export const metadata = { title: "Recuperar senha" };

export default function Page({ searchParams }: { searchParams: AuthSearch }) {
    return <AuthScreen Mode="recover" Search={searchParams} />;
}
