// Dependências //

import "server-only";
import { cache } from "react";
import { RawExtras } from "@/data/extras";
import { ExtraListSchema, type CatalogExtra, type Extra } from "./schema";
import { ValidURL } from "./profile";
import { ReadPublishedCatalog, ReadPublishedProfile } from "./supabaseRepository";

// Fonte de dados //

function DataSource(): "local" | "supabase" {
    const Source = process.env.EDU_DATA_SOURCE ?? "local";
    if (Source !== "local" && Source !== "supabase") throw new Error("EDU_DATA_SOURCE inválida.");
    return Source;
}

function LocalExtras() {
    return ExtraListSchema.parse(RawExtras);
}

// Catálogo //

function CatalogRecord({ Id, Slug, Name, Category, Description, Type, CategoryFilter, Institute, Interests, Logo, Areas, Contacts }: Extra): CatalogExtra {
    return {
        Id, Slug, Name, Category, Description, Type, CategoryFilter, Institute, Interests, Logo, Areas,
        Contacts: Contacts.filter(Contact => Contact.Featured && ValidURL(Contact.URL))
    };
}

export async function GetCatalogExtras(): Promise<CatalogExtra[]> {
    const Extras = DataSource() === "supabase" ? await ReadPublishedCatalog() : LocalExtras();
    return Extras.map(CatalogRecord);
}

// Perfil //

export const GetExtraBySlug = cache(async (Slug: string): Promise<Extra | undefined> => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(Slug)) return undefined;
    if (DataSource() === "supabase") return ReadPublishedProfile(Slug);
    return LocalExtras().find(Extra => Extra.Slug === Slug);
});
