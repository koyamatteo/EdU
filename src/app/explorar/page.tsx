import { GetCatalogExtras } from "@/features/extras/repository";
import ExploreCatalog from "@/components/Catalog/ExploreCatalog";
import "@/styles/Explore.css";

export const metadata = { title: "Explorar Extras" };

export default function ExplorePage() {
    return <ExploreCatalog Extras={GetCatalogExtras()} />;
}
