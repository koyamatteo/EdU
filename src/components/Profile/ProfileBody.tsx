/* eslint-disable @next/next/no-img-element */

// Dependências //

import { useState } from "react";
import type { MouseEvent } from "react";
import type { Extra } from "@/features/extras/schema";
import {
    GetParticipation, GetUpcomingEvents, GetProjectSections, GetProfileContacts,
    ChannelIcon, DateBR, HasText, ValidDate, ValidURL
} from "@/features/extras/profile";
import { Disclosure, ProfileIcon, ExternalLink } from "./ProfileUI";

// Identidade //

function Identity({ Extra }: { Extra: Extra }) {
    const [LogoFailed, SetLogoFailed] = useState(false);
    const [BannerFailed, SetBannerFailed] = useState(false);
    const Initials = Extra.Name.trim().split(/\s+/).slice(0, 2).map(Word => Word[0]).join("").toUpperCase();

    return (
        <div className="Hero" id="Hero">
            {Extra.Banner && !BannerFailed && <img className="Cover" alt="" src={"/Images/" + encodeURIComponent(Extra.Banner)} onError={() => SetBannerFailed(true)} />}
            <div className="Logo" id="Logo" aria-hidden="true">
                {Extra.Logo && !LogoFailed ? <img className="LogoImage" alt="" src={"/Images/" + encodeURIComponent(Extra.Logo)} onError={() => SetLogoFailed(true)} /> : <span>{Initials}</span>}
            </div>
            <div>
                <h1 id="Name">{Extra.Name}</h1>
                <p id="Category">{Extra.Category}</p>
                <div className="Meta">
                    <span id="Institute" hidden={!Extra.Institute.length}><ProfileIcon Name="landmark" /><span>{Extra.Institute.join(" · ")}</span></span>
                    <span id="Group" hidden={!Extra.CategoryFilter}>{Extra.CategoryFilter}</span>
                </div>
            </div>
        </div>
    );
}

// Áreas e funções //

const RoleIcons: Record<string, string> = {
    PenLine: "pen-line", Video: "video", Megaphone: "megaphone",
    Users: "users", BookOpen: "book-open"
};

function Roles({ Entries }: { Entries: Extra["Roles"] }) {
    return <section className="Section" id="Funcoes" hidden={!Entries.length}>
        <h2>Áreas e funções</h2>
        <div id="Roles">
            {Entries.map((Role, Index) => {
                const Facts = [
                    ["Competências", Role.Skills], ["Ferramentas", Role.Tools], ["Capacitação", Role.Training],
                    ["Dedicação", Role.Workload], ["Conhecimentos prévios", Role.Requirements], ["Projeto em destaque", Role.Project]
                ].filter(([, Value]) => HasText(Value));
                const Symbol = Role.Icon && Object.hasOwn(RoleIcons, Role.Icon) ? RoleIcons[Role.Icon] : undefined;
                return <Disclosure key={Role.Name + Index} Title={Role.Name} Subtitle={Role.Task} Symbol={Symbol}
                    Expandable={HasText(Role.Description) || Facts.length > 0}>
                    {HasText(Role.Description) && <p>{Role.Description}</p>}
                    {Facts.length > 0 && <dl className="RoleFacts">
                        {Facts.map(([Label, Value]) => <div key={Label}><dt>{Label}</dt><dd>{Value}</dd></div>)}
                    </dl>}
                </Disclosure>;
            })}
        </div>
    </section>;
}

// Navegação lateral //

type IndexItem = { Id: string; Label: string; Symbol: string; Visible: boolean };
type Navigate = (Event: MouseEvent<HTMLAnchorElement>, Id: string, InIndex?: boolean) => void;

function ProfileIndex({ Items, Active, Navigate }: { Items: IndexItem[]; Active: string; Navigate: Navigate }) {
    const Visible = Items.filter(Item => Item.Visible);
    return <nav id="Index" aria-label="Nesta página" hidden={Visible.length < 2}>
        <strong>Nesta página</strong>
        {Visible.map(Item => <a key={Item.Id} href={"#" + Item.Id} aria-current={Active === Item.Id ? "location" : undefined} onClick={Event => Navigate(Event, Item.Id, true)}>
            <ProfileIcon Name={Item.Symbol} />{Item.Label}
        </a>)}
    </nav>;
}

// Perfil //

export default function ProfileBody({ Extra, Today, Active, Navigate }: { Extra: Extra; Today: string; Active: string; Navigate: Navigate }) {
    const Participation = GetParticipation(Extra, Today);
    const Events = GetUpcomingEvents(Extra, Today);
    const Sections = GetProjectSections(Extra);
    const Contacts = GetProfileContacts(Extra, Participation?.URL);
    const Facts = [Extra.Members && Extra.Members > 0 ? "Cerca de " + Extra.Members + " membros" : "", Extra.Founded && Extra.Founded > 0 ? "Desde " + Extra.Founded : ""].filter(Boolean).join("  ·  ");
    const Areas = Extra.Roles.length === 0 ? Extra.Areas : [];
    const Routine = Extra.Routine;
    const RoutineFields = [
        ["Público", Routine?.Audience, "graduation-cap"], ["Dedicação", Routine?.Workload, "clock-3"],
        ["Reuniões", Routine?.Meetings, "calendar-days"], ["Local", Routine?.Location, "map-pin"]
    ] as const;
    const Fields = RoutineFields.filter(([, Value]) => HasText(Value));
    const Items: IndexItem[] = [
        { Id: "Resumo", Label: "Visão geral", Symbol: "layout-grid", Visible: HasText(Extra.Description) || Boolean(Facts) || Areas.length > 0 },
        { Id: "SimpleAreas", Label: "Áreas de atuação", Symbol: "layers", Visible: Areas.length > 0 },
        { Id: "Participar", Label: "Como participar", Symbol: "user-plus", Visible: Boolean(Participation) },
        { Id: "Funcoes", Label: "Áreas e funções", Symbol: "layers", Visible: Extra.Roles.length > 0 },
        { Id: "Agenda", Label: "Agenda", Symbol: "calendar-days", Visible: Events.length > 0 },
        { Id: "Projeto", Label: "Conheça o projeto", Symbol: "folder-open", Visible: Sections.length > 0 },
        { Id: "Contatos", Label: "Contatos", Symbol: "mail", Visible: Contacts.length > 0 }
    ];

    return (
        <article id="Profile" aria-labelledby="Name">
            <Identity key={Extra.Id} Extra={Extra} />
            <div className="ProfileLayout">
                <ProfileIndex Items={Items} Active={Active} Navigate={Navigate} />
                <div className="ProfileBody">

                    {/* Resumo e áreas de atuação */}

                    <section id="Resumo" className="Summary" aria-label="Sobre a Extra" hidden={!Items[0].Visible}>
                        <p id="Description" hidden={!HasText(Extra.Description)}>{Extra.Description}</p>
                        <p id="Members" hidden={!Facts}>{Facts}</p>
                        <div id="SimpleAreas" hidden={!Areas.length}><h2>Áreas de atuação</h2>
                            <ul id="Tags">{Areas.map((Area, Index) => <li key={Area + Index}>{Area}</li>)}</ul>
                        </div>
                    </section>

                    {/* Participação e rotina */}

                    <section className="Join" id="Participar" hidden={!Participation}>
                        <div><h2>Como participar</h2><p id="Instructions">{Participation?.Text}</p></div>
                        <a id="JoinLink" className="Primary" hidden={!Participation?.URL} href={Participation?.URL ?? undefined}>
                            {Participation?.Icon && <ProfileIcon Name={Participation.Icon} />}
                            <span>{Participation?.Label}</span><ProfileIcon Name="arrow-up-right" />
                        </a>
                    </section>
                    <dl id="Routine" aria-label="Rotina e requisitos" hidden={!Fields.length}>
                        {Fields.map(([Label, Value, Symbol]) => <div className="Fact" key={Label}><dt><ProfileIcon Name={Symbol} />{Label}</dt><dd>{Value}</dd></div>)}
                    </dl>

                    {/* Áreas e funções */}

                    <Roles Entries={Extra.Roles} />

                    {/* Agenda e projeto */}

                    <div className="Related">
                        <section id="Agenda" className="Section" hidden={!Events.length}>
                            <h2>Agenda</h2>
                            <div id="Events">{Events.map((Event, Index) => <Disclosure key={Event.Name + Index} Title={Event.Name}
                                Subtitle={[Event.Visibility === "public" ? "Público" : Event.Visibility === "internal" ? "Privado" : "", Event.Time, Event.Location].filter(Boolean).join(" - ")}
                                Leading={<time dateTime={Event.Date} className="EventDate" data-tooltip={DateBR(Event.Date)} aria-label={DateBR(Event.Date)} tabIndex={0}><span>{Event.Date.slice(8, 10)}</span><span>{new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" }).format(new Date(Event.Date + "T00:00:00Z")).replace(".", "").toUpperCase()}</span></time>}
                                Expandable={HasText(Event.Description) || ValidURL(Event.URL)}>
                                {HasText(Event.Description) && <p>{Event.Description}</p>}
                                {ValidURL(Event.URL) && <ExternalLink Label="Ver evento" URL={Event.URL} />}
                            </Disclosure>)}</div>
                        </section>
                        <section id="Projeto" className="Section" hidden={!Sections.length}>
                            <h2>Conheça o projeto</h2>
                            <div id="More">{Sections.map((Section, Index) => <Disclosure key={Section.Title + Index} Title={Section.Title} Expandable>
                                {HasText(Section.Text) && <p>{Section.Text}</p>}
                                {ValidURL(Section.URL) && <ExternalLink Label={Section.Label || "Saiba mais"} URL={Section.URL} />}
                            </Disclosure>)}</div>
                        </section>
                    </div>

                    {/* Contatos */}

                    <section className="Section" id="Contatos" hidden={!Contacts.length}>
                        <h2>Contatos</h2>
                        <div id="Links">{Contacts.map((Contact, Index) => <ExternalLink key={Contact.URL + Index} Label={Contact.Name || Contact.Type || "Contato"} URL={Contact.URL} Icon={ChannelIcon(Contact)} />)}</div>
                    </section>
                </div>
            </div>

            {/* Verificação e correção */}

            <footer>
                <span id="Verified" hidden={!(ValidDate(Extra.VerifiedAt) && Extra.VerifiedAt <= Today)}>
                    <ProfileIcon Name="circle-check" /><span>{ValidDate(Extra.VerifiedAt) ? "Dados verificados em " + DateBR(Extra.VerifiedAt) : ""}</span>
                </span>
                <a id="Correction" hidden={!ValidURL(Extra.CorrectionURL)} href={ValidURL(Extra.CorrectionURL) ? Extra.CorrectionURL : undefined}><ProfileIcon Name="pencil-line" /> Sugerir correção</a>
                <a className="Top" href="#Inicio" onClick={Event => Navigate(Event, "Inicio")}><ProfileIcon Name="arrow-up" /> Voltar ao topo</a>
            </footer>
        </article>
    );
}
