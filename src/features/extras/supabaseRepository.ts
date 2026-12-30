// Dependências //

import "server-only";
import { GetCatalogClient } from "@/lib/supabase/catalog";
import { ExtraListSchema, ExtraSchema } from "./schema";
import { MapCatalogRow, MapProfileRow, type CatalogRow, type ProfileRow } from "./databaseMapper";
import { GetToday } from "./profile";

// Consultas //

const CatalogFields = `
    legacy_id, slug, name, category, description,
    categories(label),
    organization_types(label),
    extra_units(unit_code, position),
    extra_interests(position, interests(label)),
    extra_areas(label, position),
    extra_contacts(name, type, url, featured, position),
    extra_profiles(logo_filename)
` as const;

const ProfileFields = `
    legacy_id, slug, name, category, description, verified_on, correction_url,
    categories(label),
    organization_types(label),
    extra_units(unit_code, position),
    extra_interests(position, interests(label)),
    extra_areas(label, position),
    extra_contacts(name, type, url, featured, position),
    extra_profiles(logo_filename, banner_filename, members, founded, participation_text,
        participation_label, participation_url, audience, workload, meetings, location),
    extra_roles(name, icon, task, description, skills, tools, training, workload, requirements, project, position),
    profile_sections(title, body, link_label, url, position),
    selection_processes(starts_on, ends_on, description, url, editorial_status, position),
    events(name, starts_on, starts_at, time_label, time_zone, location, description, url, visibility, editorial_status, position)
` as const;

// Catálogo //

export async function ReadPublishedCatalog() {
    const Client = GetCatalogClient();
    const PageSize = 100;
    const Rows: CatalogRow[] = [];

    for (let Offset = 0; ; Offset += PageSize) {
        const { data, error } = await Client.from("extras")
            .select(CatalogFields)
            .eq("editorial_status", "published")
            .order("slug")
            .range(Offset, Offset + PageSize - 1);

        if (error || !data) throw new Error("Falha na consulta do catálogo ao Supabase.");

        Rows.push(...(data as unknown as CatalogRow[]));
        if (data.length < PageSize) break;
    }

    return ExtraListSchema.parse(Rows.map(MapCatalogRow));
}

// Perfil //

export async function ReadPublishedProfile(Slug: string) {
    const Client = GetCatalogClient();
    const { data, error } = await Client.from("extras")
        .select(ProfileFields)
        .eq("editorial_status", "published")
        .eq("slug", Slug)
        .maybeSingle();

    if (error) throw new Error("Falha na consulta de perfil ao Supabase.");
    if (!data) return undefined;
    return ExtraSchema.parse(MapProfileRow(data as unknown as ProfileRow, GetToday()));
}
