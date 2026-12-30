// Dependências //

import { GetCatalogExtras } from "@/features/extras/repository";
import ExploreCatalog from "@/components/Catalog/ExploreCatalog";
import "@/styles/Explore.css";

// Rota //

export const dynamic = "force-dynamic";
export const metadata = { title: "Explorar Extras" };

// Catálogo //

export default async function ExplorePage() {
    return <ExploreCatalog Extras={await GetCatalogExtras()} />;
}
