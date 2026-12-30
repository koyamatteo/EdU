// Dependências //

import { test } from "node:test";
import assert from "node:assert/strict";
import { RawExtras } from "../src/data/extras.ts";
import { MapCatalogRow, MapProfileRow } from "../src/features/extras/databaseMapper.ts";

// Registros de teste //

const Today = "2026-12-30";
const Positioned = (Rows, Map) => Rows.map((Row, position) => ({ ...Map(Row), position })).reverse();

function DatabaseRow(Extra) {
    return {
        legacy_id: Extra.Id, slug: Extra.Slug, name: Extra.Name, category: Extra.Category,
        description: Extra.Description, verified_on: Extra.VerifiedAt, correction_url: Extra.CorrectionURL,
        categories: { label: Extra.CategoryFilter },
        organization_types: [{ label: Extra.Type }],
        extra_units: Positioned(Extra.Institute, unit_code => ({ unit_code })),
        extra_interests: Positioned(Extra.Interests, label => ({ interests: { label } })),
        extra_areas: Positioned(Extra.Areas, label => ({ label })),
        extra_contacts: Positioned(Extra.Contacts, Contact => ({
            name: Contact.Name, type: Contact.Type, url: Contact.URL, featured: Contact.Featured
        })),
        extra_profiles: {
            logo_filename: Extra.Logo, banner_filename: Extra.Banner, members: Extra.Members, founded: Extra.Founded,
            participation_text: Extra.Participation?.Text ?? null,
            participation_label: Extra.Participation?.Label ?? null,
            participation_url: Extra.Participation?.URL ?? null,
            audience: Extra.Routine?.Audience ?? null, workload: Extra.Routine?.Workload ?? null,
            meetings: Extra.Routine?.Meetings ?? null, location: Extra.Routine?.Location ?? null
        },
        extra_roles: Positioned(Extra.Roles, Role => ({
            name: Role.Name, icon: Role.Icon, task: Role.Task, description: Role.Description,
            skills: Role.Skills, tools: Role.Tools, training: Role.Training, workload: Role.Workload,
            requirements: Role.Requirements, project: Role.Project
        })),
        profile_sections: Positioned(Extra.Sections, Section => ({
            title: Section.Title, body: Section.Text, link_label: Section.Label, url: Section.URL
        })),
        selection_processes: [],
        events: Positioned(Extra.Events, Event => ({
            name: Event.Name, starts_on: Event.Date, starts_at: null, time_label: Event.Time,
            time_zone: "America/Sao_Paulo", location: Event.Location, description: Event.Description, url: Event.URL,
            visibility: Event.Name === "SintonizeIC" ? "public" : "internal", editorial_status: "published"
        }))
    };
}

// Catálogo //

test("Mapeamento preserva os 10 IDs, slugs, classificações, contatos e ordem das listas", () => {
    for (const Extra of RawExtras) {
        const Mapped = MapCatalogRow(DatabaseRow(Extra));
        for (const Field of Object.keys(Mapped)) assert.deepEqual(Mapped[Field], Extra[Field], Extra.Slug + ": " + Field);
    }
});

test("Relacionamentos obrigatórios ausentes e duplicados não são ocultados", () => {
    const Row = DatabaseRow(RawExtras[0]);
    assert.throws(() => MapCatalogRow({ ...Row, categories: null }));
    assert.throws(() => MapCatalogRow({ ...Row, categories: [Row.categories, Row.categories] }));
});

// Perfil //

test("Perfil detalhado mantém funções, rotina e seções; eventos internos ficam ocultos", () => {
    const Antenado = RawExtras.find(Extra => Extra.Slug === "antenadohz");
    const Row = DatabaseRow(Antenado);
    const Mapped = MapProfileRow(Row, Today);
    for (const Field of ["Roles", "Sections", "Participation", "Routine", "Members", "Founded", "VerifiedAt", "CorrectionURL"]) {
        assert.deepEqual(Mapped[Field], Antenado[Field]);
    }
    assert.deepEqual(Mapped.Events, Antenado.Events.filter(Event => Event.Name === "SintonizeIC"));
});

test("Perfil sem informação complementar permanece válido para a interface", () => {
    const Row = DatabaseRow(RawExtras[1]);
    const Mapped = MapProfileRow({ ...Row, extra_profiles: null }, Today);
    assert.equal(Mapped.Logo, null);
    assert.equal(Mapped.Participation, null);
    assert.equal(Mapped.Routine, null);
    assert.equal(Mapped.Selection, null);
});

test("Agenda oculta rascunhos e usa o fuso do evento para timestamps", () => {
    const Row = DatabaseRow(RawExtras[0]);
    const Event = { name: "Teste", position: 0, starts_on: null, starts_at: "2027-01-01T02:00:00Z",
        time_label: null, time_zone: "America/Sao_Paulo", location: null, description: null, url: null,
        visibility: "public", editorial_status: "published" };
    const Mapped = MapProfileRow({ ...Row, events: [
        { ...Event, name: "Rascunho", position: 2, editorial_status: "draft" },
        { ...Event, name: "Interno", position: 1, visibility: "internal" },
        Event
    ] }, Today);
    assert.equal(Mapped.Events.length, 1);
    assert.equal(Mapped.Events[0].Date, "2026-12-31");
    assert.equal(Mapped.Events[0].Time, "23:00");
});

test("Seleção vigente publicada com prazo mais próximo tem prioridade", () => {
    const Row = DatabaseRow(RawExtras[0]);
    const Selection = { position: 0, starts_on: "2026-12-01", ends_on: "2027-01-10",
        description: null, url: "https://example.com/", editorial_status: "published" };
    const Mapped = MapProfileRow({ ...Row, selection_processes: [
        Selection,
        { ...Selection, position: 1, ends_on: "2027-01-02" },
        { ...Selection, position: 2, ends_on: "2026-12-31", editorial_status: "draft" },
        { ...Selection, position: 3, ends_on: "2026-12-29" }
    ] }, Today);
    assert.equal(Mapped.Selection.End, "2027-01-02");
});
