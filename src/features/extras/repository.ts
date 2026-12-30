// Dependências //

import { RawExtras } from "@/data/extras";
import { ExtraListSchema, type CatalogExtra } from "./schema";

// Registros //

const Extras = ExtraListSchema.parse(RawExtras);

// Catálogo //

export function GetCatalogExtras(): CatalogExtra[] {
    return Extras.map(({ Id, Slug, Name, Category, Description, Type, CategoryFilter, Institute, Interests, Logo, Areas, Contacts }) => ({
        Id, Slug, Name, Category, Description, Type, CategoryFilter, Institute, Interests, Logo, Areas,
        Contacts: Contacts.filter(Contact => Contact.Featured && /^https?:\/\//.test(Contact.URL))
    }));
}

// Perfil //

export function GetExtraBySlug(Slug: string) {
    return Extras.find(Extra => Extra.Slug === Slug);
}

// Slugs //

export function GetExtraSlugs(): string[] {
    return Extras.map(Extra => Extra.Slug);
}
