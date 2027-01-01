// Dependências //

import "server-only";
import { GetCatalogClient } from "@/lib/supabase/catalog";
import { ExtraListSchema, ExtraSchema, type Extra } from "./schema";
import { MapCatalogRow, MapProfileRow, type CatalogRow } from "./databaseMapper";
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

        Rows.push(...data);
        if (data.length < PageSize) break;
    }

    // Uma linha defeituosa não derruba as demais; os campos obrigatórios
    // continuam estritos. Não disfarçar uma falha geral como catálogo vazio.
    const Valid: Extra[] = [];
    for (const [Index, Row] of Rows.entries()) {
        try {
            Valid.push(ExtraSchema.parse(MapCatalogRow(Row)));
        } catch {
            console.warn("[EdU] Registro publicado inválido no catálogo; posição:", Index);
        }
    }
    if (Rows.length && !Valid.length) throw new Error("Nenhum registro publicado válido no catálogo.");
    return ExtraListSchema.parse(Valid);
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
    return ExtraSchema.parse(MapProfileRow(data, GetToday()));
}
