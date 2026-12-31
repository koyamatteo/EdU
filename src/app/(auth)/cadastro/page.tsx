// Dependências //

import AuthScreen, { type AuthSearch } from "@/components/Account/AuthScreen";

// Rota //

export const dynamic = "force-dynamic";
export const metadata = { title: "Criar conta" };

export default function Page({ searchParams }: { searchParams: AuthSearch }) {
    return <AuthScreen Mode="register" Search={searchParams} />;
}
