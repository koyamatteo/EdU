// Dependências //

import type { Extra } from "./schema";

// Relacionamentos //

type Relation<T> = T | T[] | null;
type Positioned = { position: number };
type Label = { label: string };
type NullableText = string | null;

type Profile = {
    logo_filename: NullableText;
    banner_filename: NullableText;
    members: number | null;
    founded: number | null;
    participation_text: NullableText;
    participation_label: NullableText;
    participation_url: NullableText;
    audience: NullableText;
    workload: NullableText;
    meetings: NullableText;
    location: NullableText;
};

type Contact = Positioned & {
    name: string; type: string; url: string; featured: boolean;
};

type Role = Positioned & {
    name: string; icon: NullableText; task: NullableText; description: NullableText;
    skills: NullableText; tools: NullableText; training: NullableText; workload: NullableText;
    requirements: NullableText; project: NullableText;
};

type Section = Positioned & {
    title: string; body: NullableText; link_label: NullableText; url: NullableText;
};

type Selection = Positioned & {
    starts_on: NullableText; ends_on: NullableText; description: NullableText;
    url: NullableText; editorial_status: string;
};

type Event = Positioned & {
    name: string; starts_on: NullableText; starts_at: NullableText; time_label: NullableText;
    time_zone: string; location: NullableText; description: NullableText; url: NullableText;
    visibility: string; editorial_status: string;
};

// Registros //

export type CatalogRow = {
    legacy_id: string; slug: string; name: string; category: string; description: string;
    categories: Relation<Label>;
    organization_types: Relation<Label>;
    extra_units: (Positioned & { unit_code: string })[];
    extra_interests: (Positioned & { interests: Relation<Label> })[];
    extra_areas: (Positioned & Label)[];
    extra_contacts: Contact[];
    extra_profiles: Relation<Pick<Profile, "logo_filename">>;
};

export type ProfileRow = Omit<CatalogRow, "extra_profiles"> & {
    extra_profiles: Relation<Profile>;
    verified_on: NullableText;
    correction_url: NullableText;
    extra_roles: Role[];
    profile_sections: Section[];
    selection_processes: Selection[];
    events: Event[];
};

// Ordem e relações //

function Ordered<T extends Positioned>(Rows: T[]): T[] {
    if (!Array.isArray(Rows)) throw new Error("Relacionamento de catálogo inválido.");
    return [...Rows].sort((A, B) => A.position - B.position);
}

function One<T>(Row: Relation<T>): T | null {
    if (Array.isArray(Row)) {
        if (Row.length > 1) throw new Error("Relacionamento unitário duplicado.");
        return Row[0] ?? null;
    }
    return Row ?? null;
}

function RequiredLabel(Row: Relation<Label>): string {
    const Value = One(Row)?.label;
    if (!Value) throw new Error("Classificação obrigatória ausente.");
    return Value;
}

// Catálogo //

export function MapCatalogRow(Row: CatalogRow) {
    return {
        Id: Row.legacy_id,
        Slug: Row.slug,
        Name: Row.name,
        Category: Row.category,
        Description: Row.description,
        Type: RequiredLabel(Row.organization_types),
        CategoryFilter: RequiredLabel(Row.categories),
        Institute: Ordered(Row.extra_units).map(Unit => Unit.unit_code),
        Interests: Ordered(Row.extra_interests).map(Interest => RequiredLabel(Interest.interests)),
        Areas: Ordered(Row.extra_areas).map(Area => Area.label),
        Contacts: Ordered(Row.extra_contacts).map(Contact => ({
            Name: Contact.name, Type: Contact.type, URL: Contact.url, Featured: Contact.featured
        })),
        Logo: One(Row.extra_profiles)?.logo_filename ?? null
    };
}

// Processos seletivos //

function ActiveSelection(Rows: Selection[], Today: string): Extra["Selection"] {
    const Active = Ordered(Rows).filter(Selection =>
        Selection.editorial_status === "published" && Selection.starts_on && Selection.ends_on &&
        Selection.starts_on <= Today && Today <= Selection.ends_on && Selection.url
    ).sort((A, B) => (A.ends_on ?? "").localeCompare(B.ends_on ?? ""))[0];

    return Active ? {
        Start: Active.starts_on, End: Active.ends_on, Description: Active.description, URL: Active.url
    } : null;
}

// Agenda //

function EventDate(Row: Event): NullableText {
    if (Row.starts_on) return Row.starts_on;
    if (!Row.starts_at) return null;
    return new Intl.DateTimeFormat("sv-SE", { timeZone: Row.time_zone }).format(new Date(Row.starts_at));
}

function EventTime(Row: Event): NullableText {
    if (Row.time_label) return Row.time_label;
    if (!Row.starts_at) return null;
    return new Intl.DateTimeFormat("pt-BR", {
        timeZone: Row.time_zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).format(new Date(Row.starts_at));
}

// Perfil //

export function MapProfileRow(Row: ProfileRow, Today: string): Extra {
    const Profile = One(Row.extra_profiles);
    return {
        ...MapCatalogRow(Row),
        Banner: Profile?.banner_filename ?? null,
        Members: Profile?.members ?? null,
        Founded: Profile?.founded ?? null,
        Participation: Profile ? {
            Text: Profile.participation_text, Label: Profile.participation_label, URL: Profile.participation_url
        } : null,
        Selection: ActiveSelection(Row.selection_processes, Today),
        Routine: Profile ? {
            Audience: Profile.audience, Workload: Profile.workload, Meetings: Profile.meetings, Location: Profile.location
        } : null,
        Events: Ordered(Row.events).filter(Event =>
            Event.visibility === "public" && Event.editorial_status === "published"
        ).map(Event => ({
            Name: Event.name, Date: EventDate(Event), Visibility: "public" as const, Time: EventTime(Event), Location: Event.location,
            Description: Event.description, URL: Event.url
        })),
        Sections: Ordered(Row.profile_sections).map(Section => ({
            Title: Section.title, Text: Section.body, Label: Section.link_label, URL: Section.url
        })),
        Roles: Ordered(Row.extra_roles).map(Role => ({
            Name: Role.name, Icon: Role.icon, Task: Role.task, Description: Role.description,
            Skills: Role.skills, Tools: Role.tools, Training: Role.training, Workload: Role.workload,
            Requirements: Role.requirements, Project: Role.project
        })),
        VerifiedAt: Row.verified_on,
        CorrectionURL: Row.correction_url
    };
}
