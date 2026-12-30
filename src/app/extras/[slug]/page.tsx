// Dependências //

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GetExtraBySlug } from "@/features/extras/repository";
import { GetToday } from "@/features/extras/profile";
import ExtraProfile from "@/components/Profile/ExtraProfile";
import "@/styles/Profile.css";

// Rotas //

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const Extra = await GetExtraBySlug(slug);
    return Extra ? { title: Extra.Name, description: Extra.Description } : { title: "Extra não encontrada" };
}

// Perfil //

export default async function ProfilePage({ params }: Props) {
    const { slug } = await params;
    const Extra = await GetExtraBySlug(slug);
    if (!Extra) notFound();
    return <ExtraProfile Extra={Extra} InitialDay={GetToday()} />;
}
