// Dependências //

import { test } from "node:test";
import assert from "node:assert/strict";
import { RawExtras } from "../src/data/extras.ts";
import { GetToday, ValidDate, ValidURL, GetParticipation, GetUpcomingEvents, GetProfileContacts, GetProjectSections } from "../src/features/extras/profile.ts";

// Registros //

const Antenado = RawExtras.find(Extra => Extra.Slug === "antenadohz");
const Quanta = RawExtras.find(Extra => Extra.Slug === "quanta-jr");
const Today = "2026-12-30";

// Datas //

test("Datas reais e fuso de São Paulo", () => {
    assert.equal(GetToday(new Date("2027-01-01T02:00:00Z")), "2026-12-31");
    assert.equal(ValidDate("2028-02-29"), true);
    assert.equal(ValidDate("2027-02-29"), false);
    assert.equal(ValidDate(null), false);
});

// Participação //

test("Participação detalhada e contato público", () => {
    assert.equal(GetParticipation(Antenado, Today).Text, Antenado.Participation.Text);
    assert.equal(GetParticipation(Quanta, Today).Text, "Fale com a organização para saber como entrar.");
    assert.equal(GetParticipation(Quanta, Today).URL, Quanta.Contacts.find(Contact => Contact.Featured).URL);
});

test("Processo seletivo vigente", () => {
    const Extra = { ...Antenado, Selection: { Start: "2026-12-20", End: "2027-01-05", Description: "Teste", URL: "https://example.com/ps" } };
    assert.match(GetParticipation(Extra, Today).Text, /05\/01\/2027/);
    assert.equal(GetParticipation(Extra, "2027-01-06").Text, Antenado.Participation.Text);
});

// Agenda e projeto //

test("Agenda futura ordenada; ocultação de eventos vencidos", () => {
    const Events = GetUpcomingEvents(Antenado, Today);
    assert.equal(Events.length, 3);
    assert.deepEqual(Events.map(Event => Event.Date), [...Events.map(Event => Event.Date)].sort());
    assert.equal(GetUpcomingEvents(Antenado, "2028-01-01").length, 0);
    assert.ok(GetProjectSections(Antenado).length > 0);
});

// Links //

test("Links seguros e contatos não redundantes", () => {
    assert.equal(ValidURL("javascript:alert(1)", true), false);
    assert.equal(ValidURL("mailto:contato@example.com", true), true);
    assert.equal(GetProfileContacts(Antenado, GetParticipation(Antenado, Today).URL).length, 0);
    assert.equal(GetProfileContacts(Quanta, GetParticipation(Quanta, Today).URL).length, Quanta.Contacts.length);
});
