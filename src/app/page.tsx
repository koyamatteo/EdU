import { redirect } from "next/navigation";

// Ponte temporária: o Next.js serve o mesmo catálogo que tínhamos antes.
// Na etapa 2, esta rota dará lugar à home e à navegação React.
export default function Home() {
    redirect("/legacy/html/Explore.html");
}
