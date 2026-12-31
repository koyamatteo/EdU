// Dependências //

import { GetAccountView } from "@/lib/supabase/account";
import { GetCatalogExtras } from "@/features/extras/repository";
import ExploreCatalog from "@/components/Catalog/ExploreCatalog";
import "@/styles/Explore.css";

// Rota //

export const dynamic = "force-dynamic";
export const metadata = { title: "Explorar Extras" };

// Catálogo //

export default async function ExplorePage() {
    const [Extras, Account] = await Promise.all([GetCatalogExtras(), GetAccountView()]);
    return <ExploreCatalog Extras={Extras} Account={Account} />;
}
