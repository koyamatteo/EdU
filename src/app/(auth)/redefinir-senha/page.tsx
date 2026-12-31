// Dependências //

import AuthScreen, { type AuthSearch } from "@/components/Account/AuthScreen";

// Rota //

export const dynamic = "force-dynamic";
export const metadata = { title: "Redefinir senha" };

export default function Page({ searchParams }: { searchParams: AuthSearch }) {
    return <AuthScreen Mode="reset" Search={searchParams} />;
}
