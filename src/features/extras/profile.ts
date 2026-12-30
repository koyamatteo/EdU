// Dependências //

import type { Extra } from "./schema";

// Datas //

export function GetToday(Now = new Date()) {
    return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(Now);
}

export function HasText(Value: unknown): Value is string {
    return typeof Value === "string" && Value.trim().length > 0;
}

export function ValidDate(Value: unknown): Value is string {
    if (typeof Value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(Value)) return false;
    const Day = new Date(Value + "T00:00:00Z");
    return !Number.isNaN(Day.getTime()) && Day.toISOString().slice(0, 10) === Value;
}

export function DateBR(Value: string) {
    return Value.split("-").reverse().join("/");
}

// Links //

export function ValidURL(Value: unknown, AllowEmail = false): Value is string {
    if (!HasText(Value)) return false;
    try {
        const Address = new URL(Value);
        return Address.protocol === "https:" || Address.protocol === "http:" ||
            (AllowEmail && Address.protocol === "mailto:" && !/[\r\n?]|%0[ad]/i.test(Value));
    } catch { return false; }
}

export function ChannelIcon(Contact: Extra["Contacts"][number]) {
    if (Contact.URL.startsWith("mailto:")) return "mail";
    const Channels: Record<string, string> = {
        Instagram: "brand-instagram", YouTube: "brand-youtube",
        Spotify: "brand-spotify", LinkedIn: "brand-linkedin"
    };
    return Object.hasOwn(Channels, Contact.Type) ? Channels[Contact.Type] : "world";
}

// Participação //

export function GetParticipation(Extra: Extra, Today: string) {
    const Contacts = Extra.Contacts.filter(Contact => ValidURL(Contact.URL, true));
    const Selection = Extra.Selection;
    const Participation = Extra.Participation;
    const Channel = Contacts.find(Contact => Contact.Featured) || Contacts[0];

    if (Selection && ValidDate(Selection.Start) && ValidDate(Selection.End) &&
        Selection.Start <= Today && Today <= Selection.End && ValidURL(Selection.URL)) {
        return {
            Text: "Inscrições abertas até " + DateBR(Selection.End) + "." + (HasText(Selection.Description) ? " " + Selection.Description : ""),
            URL: Selection.URL, Label: "Acessar inscrição", Icon: Channel && Channel.URL === Selection.URL ? ChannelIcon(Channel) : null
        };
    }
    if (Participation && (HasText(Participation.Text) || ValidURL(Participation.URL, true))) {
        const URL = ValidURL(Participation.URL, true) ? Participation.URL : null;
        return {
            Text: HasText(Participation.Text) ? Participation.Text : "Consulte as orientações de ingresso.",
            URL, Label: Participation.Label || "Saiba mais", Icon: URL && Channel && Channel.URL === URL ? ChannelIcon(Channel) : null
        };
    }
    if (Channel) return {
        Text: "Fale com a organização para saber como entrar.", URL: Channel.URL,
        Label: Channel.Name || Channel.Type || "Contato", Icon: ChannelIcon(Channel)
    };
    return null;
}

// Agenda //

export function GetUpcomingEvents(Extra: Extra, Today: string) {
    return Extra.Events.flatMap(Event => ValidDate(Event.Date) && Event.Date >= Today
        ? [{ ...Event, Date: Event.Date }]
        : []).sort((A, B) => A.Date.localeCompare(B.Date));
}

// Informações complementares //

export function GetProjectSections(Extra: Extra) {
    return Extra.Sections.filter(Section => HasText(Section.Title) && (HasText(Section.Text) || ValidURL(Section.URL)));
}

export function GetProfileContacts(Extra: Extra, JoinURL: string | null | undefined) {
    const Contacts = Extra.Contacts.filter(Contact => ValidURL(Contact.URL, true));
    return Contacts.filter(Contact => Contacts.length !== 1 || Contact.URL !== JoinURL);
}
