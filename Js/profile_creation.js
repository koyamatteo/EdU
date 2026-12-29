// Dependências //

import { Extras } from "./extras.js";

// Perfil - Identificação //

// O catálogo pode ser reordenado. A posição no array não identifica a Extra.
const Slug = new URLSearchParams(window.location.search).get("slug");
const Matches = Extras.filter((Item) => Item?.Slug && Item.Slug === Slug);
const Extra = Matches.length === 1 ? Matches[0] : null;

function HasIdentity(Item) {
    if (!HasText(Item?.Name) || !HasText(Item.Slug) || !HasText(Item.Id)) return false;
    return Extras.filter((Record) => Record?.Id === Item.Id).length === 1;
}

// Elementos e textos //

function HasText(Value) {
    return typeof Value === "string" && Value.trim().length > 0;
}

function Get(Id) {
    return document.getElementById(Id);
}

function CreateElement(Tag, ClassName, Text) {
    const Element = document.createElement(Tag);
    if (ClassName) Element.className = ClassName;
    if (HasText(Text)) Element.textContent = Text;
    return Element;
}

function Write(Id, Text) {
    if (!HasText(Text)) return;
    Get(Id).textContent = Text;
    Get(Id).hidden = false;
}

// Ícones - Arquivos compartilhados //

const IconFolder = "../Images/Icons/";
const IconFiles = {
    Bookmark: "bookmark.svg",
    BookmarkCheck: "bookmark-check.svg",
    ArrowUpRight: "arrow-up-right.svg",
    GraduationCap: "graduation-cap.svg",
    Clock3: "clock-3.svg",
    CalendarDays: "calendar-days.svg",
    MapPin: "map-pin.svg",
    PenLine: "pen-line.svg",
    Video: "video.svg",
    Megaphone: "megaphone.svg",
    Plus: "plus.svg",
    FolderOpen: "folder-open.svg",
    Website: "world.svg",
    Mail: "mail.svg",
    Layers: "layers.svg",
    Users: "users.svg",
    BookOpen: "book-open.svg",
    Instagram: "brand-instagram.svg",
    YouTube: "brand-youtube.svg",
    Spotify: "brand-spotify.svg",
    LinkedIn: "brand-linkedin.svg",
    LayoutGrid: "layout-grid.svg",
    ChevronDown: "chevron-down.svg",
    UserPlus: "user-plus.svg",
};

function ChannelIcon(Contact) {
    if (Contact.URL.startsWith("mailto:")) return "Mail";
    const Channels = ["Instagram", "YouTube", "Spotify", "LinkedIn"];
    return Channels.includes(Contact.Type) ? Contact.Type : "Website";
}

function Icon(Name) {
    const Image = CreateElement("img", "Icon");
    Image.alt = "";
    Image.src = IconFolder + IconFiles[Name];
    return Image;
}

function List(Items) {
    if (!Array.isArray(Items)) return [];
    return Items.filter((Item) => HasText(Item) || (Item && typeof Item === "object"));
}

// Links externos e datas //

function ValidURL(Value, AllowEmail = false) {
    if (!HasText(Value)) return false;
    try {
        const Address = new URL(Value);
        return (
            Address.protocol === "https:" ||
            Address.protocol === "http:" ||
            (AllowEmail && Address.protocol === "mailto:" && !/[\r\n?]|%0[ad]/i.test(Value))
        );
    } catch {
        return false;
    }
}

function ExternalLink(Name, URL) {
    const Link = CreateElement("a", "External", Name);
    Link.href = URL;
    Link.append(Icon("ArrowUpRight"));
    return Link;
}

function ValidDate(Value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(Value)) return false;
    const DateValue = new Date(Value + "T00:00:00Z");
    return !isNaN(DateValue) && DateValue.toISOString().slice(0, 10) === Value;
}

function DateBR(Value) {
    return Value.split("-").reverse().join("/");
}

const Today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
}).format(new Date());

// Perfil - Identidade //

function LocalImage(File, ClassName, Container) {
    if (!HasText(File) || /[\\/]/.test(File)) return;
    const Image = CreateElement("img", ClassName);
    Image.alt = "";
    Image.addEventListener("load", () => Container.prepend(Image));
    Image.src = "../Images/" + encodeURIComponent(File);
}

function ShowIdentity() {
    document.title = Extra.Name + " · EdU";
    Write("Name", Extra.Name);
    Write("Category", Extra.Category);
    Write("Description", Extra.Description);
    Write("Group", Extra.CategoryFilter);

    const Institutes = List(Extra.Institute).filter(HasText).join(" · ");
    if (Institutes) {
        Get("Institute").querySelector("span").textContent = Institutes;
        Get("Institute").hidden = false;
    }

    const Initials = Extra.Name.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((Word) => Word[0])
        .join("");
    Get("Logo").append(CreateElement("span", "", Initials.toUpperCase()));
    LocalImage(Extra.Logo, "LogoImage", Get("Logo"));
    LocalImage(Extra.Banner, "Cover", Get("Hero"));

    const Facts = [];
    if (Number(Extra.Members) > 0) Facts.push("Cerca de " + Extra.Members + " membros");
    if (Number(Extra.Founded) > 0) Facts.push("Desde " + Extra.Founded);
    Write("Members", Facts.join("  ·  "));
}

// Perfil - Participação //
// Sem instruções confirmadas, o perfil indica um contato público.

function ShowParticipation(Contacts) {
    const Selection = Extra.Selection;
    const Participation = Extra.Participation;
    const Channel = Contacts.find((Item) => Item.Featured) || Contacts[0];
    let Text, URL, Label;

    if (
        Selection &&
        ValidDate(Selection.Start) &&
        ValidDate(Selection.End) &&
        Selection.Start <= Today &&
        Today <= Selection.End &&
        ValidURL(Selection.URL)
    ) {
        Text = "Inscrições abertas até " + DateBR(Selection.End) + ".";
        if (HasText(Selection.Description)) Text += " " + Selection.Description;
        URL = Selection.URL;
        Label = "Acessar inscrição";
    } else if (HasText(Participation?.Text) || ValidURL(Participation?.URL, true)) {
        Text = HasText(Participation.Text) ? Participation.Text : "Consulte as orientações de ingresso.";
        URL = Participation.URL;
        Label = Participation.Label || "Saiba mais";
    } else if (Channel) {
        Text = "Fale com a organização para saber como entrar.";
        URL = Channel.URL;
        Label = Channel.Name || Channel.Type || "Contato";
    }

    if (!HasText(Text)) return;
    Get("Participar").hidden = false;
    Write("Instructions", Text);
    if (!ValidURL(URL, true)) return;

    const Link = Get("JoinLink");
    Link.href = URL;
    Link.querySelector("span").textContent = Label;
    if (Channel?.URL === URL) Link.prepend(Icon(ChannelIcon(Channel)));
    Link.hidden = false;
}

// Perfil - Rotina //

function ShowRoutine() {
    const Routine = Extra.Routine;
    if (!Routine) return;
    const Fields = [
        ["Público", Routine.Audience, "GraduationCap"],
        ["Dedicação", Routine.Workload, "Clock3"],
        ["Reuniões", Routine.Meetings, "CalendarDays"],
        ["Local", Routine.Location, "MapPin"],
    ];
    for (const [Label, Value, Symbol] of Fields) {
        if (!HasText(Value)) continue;
        const Pair = CreateElement("div", "Fact");
        const Term = CreateElement("dt", "", Label);
        Term.prepend(Icon(Symbol));
        Pair.append(Term, CreateElement("dd", "", Value));
        Get("Routine").append(Pair);
    }
    Get("Routine").hidden = !Get("Routine").childElementCount;
}

// Perfil - Seções expansíveis //

function Disclosure(Container, Title, Subtitle, Symbol, Expandable) {
    const Item = CreateElement(Expandable ? "details" : "div", "Entry");
    const Row = CreateElement(Expandable ? "summary" : "div", "Row");
    const Badge = CreateElement("span", "Badge");
    Badge.append(Icon(Symbol));
    Row.append(Badge, CreateElement("strong", "", Title));
    if (HasText(Subtitle)) Row.append(CreateElement("span", "Subtitle", Subtitle));
    if (Expandable) Row.append(Icon("ChevronDown"));
    Item.append(Row);
    Container.append(Item);
    const Body = CreateElement("div", "Details");
    if (Expandable) Item.append(Body);
    return Body;
}

// Perfil - Áreas e funções //

function ShowAreas() {
    const Roles = List(Extra.Roles).filter((Role) => HasText(Role.Name));
    if (!Roles.length) {
        for (const Area of List(Extra.Areas).filter(HasText)) {
            Get("Tags").append(CreateElement("li", "", Area));
        }
        Get("SimpleAreas").hidden = !Get("Tags").childElementCount;
        return;
    }

    const Symbols = ["PenLine", "Video", "Megaphone", "Users", "BookOpen"];
    for (const Role of Roles) {
        const Fields = [
            ["Competências", Role.Skills],
            ["Ferramentas", Role.Tools],
            ["Capacitação", Role.Training],
            ["Dedicação", Role.Workload],
            ["Conhecimentos prévios", Role.Requirements],
            ["Projeto em destaque", Role.Project],
        ].filter((Field) => HasText(Field[1]));

        const Symbol = Symbols.includes(Role.Icon) ? Role.Icon : "Layers";
        const Body = Disclosure(
            Get("Roles"),
            Role.Name,
            Role.Task,
            Symbol,
            HasText(Role.Description) || Fields.length,
        );
        if (HasText(Role.Description)) Body.append(CreateElement("p", "", Role.Description));
        if (!Fields.length) continue;
        const Info = CreateElement("dl", "RoleFacts");
        for (const [Label, Value] of Fields) {
            const Pair = CreateElement("div");
            Pair.append(CreateElement("dt", "", Label), CreateElement("dd", "", Value));
            Info.append(Pair);
        }
        Body.append(Info);
    }
    Get("Funcoes").hidden = false;
}

// Perfil - Agenda e informações adicionais //

function ShowSections() {
    const Events = List(Extra.Events)
        .filter((Event) => HasText(Event.Name) && ValidDate(Event.Date) && Event.Date >= Today)
        .sort((A, B) => A.Date.localeCompare(B.Date));

    for (const Event of Events) {
        const When = [DateBR(Event.Date), Event.Time, Event.Location].filter(Boolean).join(" · ");
        const HasLink = ValidURL(Event.URL);
        const Body = Disclosure(
            Get("Events"),
            Event.Name,
            When,
            "CalendarDays",
            HasText(Event.Description) || HasLink,
        );
        if (HasText(Event.Description)) Body.append(CreateElement("p", "", Event.Description));
        if (HasLink) Body.append(ExternalLink("Ver evento", Event.URL));
    }

    for (const Section of List(Extra.Sections)) {
        const HasLink = ValidURL(Section.URL);
        if (!HasText(Section.Title) || (!HasText(Section.Text) && !HasLink)) continue;
        const Body = Disclosure(Get("More"), Section.Title, "", "FolderOpen", true);
        if (HasText(Section.Text)) Body.append(CreateElement("p", "", Section.Text));
        if (HasLink) Body.append(ExternalLink(Section.Label || "Saiba mais", Section.URL));
    }
    Get("Agenda").hidden = !Events.length;
    Get("Projeto").hidden = !Get("More").childElementCount;
}

// Perfil - Contatos e verificação //

function ShowContacts(Contacts) {
    for (const Contact of Contacts) {
        if (Contacts.length === 1 && Get("JoinLink").getAttribute("href") === Contact.URL) continue;
        const Link = ExternalLink(Contact.Name || Contact.Type || "Contato", Contact.URL);
        Link.prepend(Icon(ChannelIcon(Contact)));
        Get("Links").append(Link);
    }
    Get("Contatos").hidden = !Get("Links").childElementCount;

    if (ValidDate(Extra.VerifiedAt) && Extra.VerifiedAt <= Today) {
        Get("Verified").querySelector("span").textContent =
            "Dados verificados em " + DateBR(Extra.VerifiedAt);
        Get("Verified").hidden = false;
    }
    if (ValidURL(Extra.CorrectionURL)) {
        Get("Correction").href = Extra.CorrectionURL;
        Get("Correction").hidden = false;
    }
}

// Perfil - Navegação lateral //

function ShowIndex() {
    if (document.body.dataset.index !== "true") return;
    const Sections = [
        ["Resumo", "Visão geral", "LayoutGrid"],
        ["SimpleAreas", "Áreas de atuação", "Layers"],
        ["Participar", "Como participar", "UserPlus"],
        ["Funcoes", "Áreas e funções", "Layers"],
        ["Agenda", "Agenda", "CalendarDays"],
        ["Projeto", "Conheça o projeto", "FolderOpen"],
        ["Contatos", "Contatos", "Mail"],
    ];
    const Index = Get("Index");
    for (const [Id, Title, Symbol] of Sections) {
        if (Get(Id).hidden) continue;
        const Link = CreateElement("a", "", Title);
        Link.href = "#" + Id;
        Link.prepend(Icon(Symbol));
        Index.append(Link);
    }
    Index.hidden = Index.querySelectorAll("a").length < 2;
}

// Perfil - Salvar e copiar link //

function EnableActions() {
    Get("Actions").hidden = false;
    const Key = "EdU:Saved:" + Extra.Id;
    const Save = Get("Save");

    function UpdateSave() {
        const Saved = localStorage.getItem(Key) === "true";
        Save.setAttribute("aria-pressed", String(Saved));
        Save.querySelector("span").textContent = Saved ? "Salvo" : "Salvar";
        Save.querySelector("img").src = IconFolder + (Saved ? IconFiles.BookmarkCheck : IconFiles.Bookmark);
    }

    try {
        UpdateSave();
    } catch {
        Save.hidden = true;
    }

    Save.addEventListener("click", () => {
        try {
            if (Save.getAttribute("aria-pressed") === "true") localStorage.removeItem(Key);
            else localStorage.setItem(Key, "true");
            UpdateSave();
        } catch {
            Get("Notice").textContent = "Não foi possível salvar neste navegador.";
        }
    });

    Get("Copy").addEventListener("click", async () => {
        const Link = new URL(window.location.href);
        Link.hash = "";
        try {
            await navigator.clipboard.writeText(Link.href);
            Get("Notice").textContent = "Link copiado.";
        } catch {
            window.prompt("Copie o endereço do perfil", Link.href);
        }
    });
}

// Perfil - Navegação e retorno ao catálogo //

Get("AboutButton").addEventListener("click", () => Get("About").showModal());

const Previous = document.referrer && new URL(document.referrer);
const Catalog = new URL(Get("Back").href);
if (
    Previous &&
    Previous.origin === Catalog.origin &&
    Previous.pathname === Catalog.pathname &&
    history.length > 1
) {
    Get("Back").addEventListener("click", (Event) => {
        if (Event.ctrlKey || Event.metaKey || Event.shiftKey || Event.altKey) return;
        Event.preventDefault();
        history.back();
    });
}

// O índice e o atalho de topo não devem inserir etapas no caminho de volta.
document.addEventListener("click", (Event) => {
    const Link = Event.target.closest('a[href^="#"]');
    if (!Link || Event.ctrlKey || Event.metaKey || Event.shiftKey || Event.altKey) return;
    const Target = Get(Link.hash.slice(1));
    if (!Target) return;
    Event.preventDefault();
    const PreviousLink = Get("Index").querySelector("[aria-current]");
    if (PreviousLink) PreviousLink.removeAttribute("aria-current");
    if (Link.closest("#Index")) {
        Link.setAttribute("aria-current", "location");
    }
    Target.tabIndex = -1;
    Target.focus({ preventScroll: true });
    Target.scrollIntoView();
});

// Montagem do perfil //

Get("Loading").hidden = true;
if (!Slug) {
    window.location.replace("./Explore.html");
} else if (!HasIdentity(Extra)) {
    document.title = "Extra não encontrada · EdU";
    Get("Missing").hidden = false;
} else {
    const Contacts = List(Extra.Contacts).filter((Contact) => ValidURL(Contact.URL, true));
    ShowIdentity();
    ShowParticipation(Contacts);
    ShowRoutine();
    ShowAreas();
    ShowSections();
    ShowContacts(Contacts);
    Get("Resumo").hidden =
        Get("Description").hidden && Get("Members").hidden && Get("SimpleAreas").hidden;
    EnableActions();
    ShowIndex();
    Get("Profile").hidden = false;
}
