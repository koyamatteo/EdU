// Dependências //

import { Extras } from "./extras.js";

// Catálogo - Ordem aleatória //

const ShuffledExtras = [...Extras];

for (let i = ShuffledExtras.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    const Temp = ShuffledExtras[i];

    ShuffledExtras[i] = ShuffledExtras[j];

    ShuffledExtras[j] = Temp;
}

// Catálogo - Retorno do perfil //

export function CatalogOrder() {
    return ShuffledExtras.map(Extra => Extra.Id);
}

export function RestoreOrder(Order) {
    const Positions = new Map(Order.map((Id, Index) => [Id, Index]));

    ShuffledExtras.sort((A, B) =>
        (Positions.get(A.Id) ?? Order.length) - (Positions.get(B.Id) ?? Order.length)
    );
}

// Normalizadora de textos //

export function NormalizeText(Text) {
    return (Text ?? "").toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/\p{M}/gu, "");
}

// Pesquisa - Tipos de organização //

const TypeWords = [
    "atletica",
    "empresa",
    "junior",
    "liga",
    "academica",
    "esportiva",
    "equipe",
    "competicao",
    "grupo",
    "projeto",
    "extensao",
    "divulgacao",
    "desenvolvimento"
];

// Pesquisa - Aproximação //

function SimilarWord(Term, Word) {

    if (Term === "juniores" && Word === "junior") {
        return true;
    }

    if (Term.length < 5 || Math.abs(Term.length - Word.length) > 1) {
        return false;
    }

    let i = 0;

    while (i < Term.length && Term[i] === Word[i]) {
        i++;
    }

    // Pesquisa - Letra excedente //

    if (Term.length > Word.length) {
        return Term.slice(i + 1) === Word.slice(i);
    }

    // Pesquisa - Letra ausente //

    if (Term.length < Word.length) {
        return Term.slice(i) === Word.slice(i + 1);
    }

    // Pesquisa - Substituição e inversão //

    return Term.slice(i + 1) === Word.slice(i + 1) ||
        (Term[i] === Word[i + 1] &&
         Term[i + 1] === Word[i] &&
         Term.slice(i + 2) === Word.slice(i + 2));
}

// Pesquisa - Correspondência //

function MatchesText(Test, Terms) {

    const Name = NormalizeText(Test.Name);
    const Category = NormalizeText(Test.Category);
    const Type = NormalizeText(Test.Type);
    const Institutes = (Test.Institute || []).map(NormalizeText);
    const Areas = (Test.Areas || []).map(NormalizeText);

    const Words = (Category + " " + Type).split(" ").filter(Word =>
        TypeWords.includes(Word)
    );

    return Terms.every(Term =>
        Name.includes(Term) ||
        Category.includes(Term) ||
        Type.includes(Term) ||
        Institutes.includes(Term) ||
        Areas.some(Area => Area.includes(Term)) ||
        Words.some(Word => SimilarWord(Term, Word))
    );
}

// Criação de elementos //

function CreateElement(Tag, ClassName, Text) {
    const Element = document.createElement(Tag);

    if (ClassName) {
        Element.className = ClassName;
    }

    if (Text) {
        Element.textContent = Text;
    }

    return Element;
}

// Logo e iniciais //

function CreateInitials(Extra) {
    const Words = Extra.Name.trim().split(" ");
    let Letters = "";

    for (const Word of Words) {
        if (Word) {
            Letters = Letters + Word[0];
        }

        if (Letters.length === 2) {
            break;
        }
    }

    const Initials = CreateElement("span", "CardLogo CardInitials", Letters.toUpperCase());
    Initials.setAttribute("aria-hidden", "true");

    return Initials;
}

function CreateLogo(Extra) {
    if (!Extra.Logo) {
        return CreateInitials(Extra);
    }

    const Logo = CreateElement("img", "CardLogo");
    Logo.alt = "";
    Logo.loading = "lazy";

    Logo.addEventListener("error", function() {
        Logo.replaceWith(CreateInitials(Extra));
    });

    Logo.src = "../Images/" + Extra.Logo;

    return Logo;
}

// Redes Sociais - Ícones //

const ChannelIcons = {
    Instagram: "../Images/Icons/brand-instagram.svg",
    YouTube: "../Images/Icons/brand-youtube.svg",
    Spotify: "../Images/Icons/brand-spotify.svg",
    Website: "../Images/Icons/world.svg",
    LinkedIn: "../Images/Icons/brand-linkedin.svg"
};

function CreateChannel(Contact) {
    const Link = CreateElement("a");
    Link.href = Contact.URL;
    Link.title = Contact.Name;

    const Icon = CreateElement("img", "ChannelIcon");
    Icon.src = ChannelIcons[Contact.Type];
    Icon.alt = Contact.Name;
    Icon.width = 20;
    Icon.height = 20;

    Link.appendChild(Icon);

    return Link;
}

// Cards - Acesso ao perfil //

function ProfileURL(Extra) {
    return "./Profile.html?slug=" + encodeURIComponent(Extra.Slug);
}

// Card expandido //

function CreatePreview(Extra, Index) {
    const Preview = CreateElement("div", "CardPreview");
    Preview.id = "CardPreview-" + Index;
    Preview.hidden = true;

    const Details = CreateElement("div", "CardDetails");
    const Info = CreateElement("div", "CardInfo");
    const Title = CreateElement("h4", "", Extra.Name);
    const Description = CreateElement("p", "", Extra.Description);
    const Areas = CreateElement("ul", "CardAreas");

    for (const Area of Extra.Areas || []) {
        const Tag = CreateElement("li", "", Area);
        Areas.appendChild(Tag);
    }

    Info.appendChild(Title);
    if (Extra.Description) Info.appendChild(Description);
    if (Areas.childElementCount) Info.appendChild(Areas);

    if (Extra.Id && Extra.Slug) {
        const Link = CreateElement("a", "ProfileLink", "Ver perfil");
        Link.href = ProfileURL(Extra);
        Link.setAttribute("aria-label", "Ver perfil de " + Extra.Name);
        Info.appendChild(Link);
    }

    const Channels = CreateElement("div", "CardChannels");

    for (const Contact of Extra.Contacts || []) {
        if (Channels.childElementCount === 3) {
            break;
        }

        if (!Contact?.URL) continue;

        const ValidURL = Contact.URL.startsWith("https://") ||
            Contact.URL.startsWith("http://");

        if (Contact.Featured === true && Object.hasOwn(ChannelIcons, Contact.Type) && ValidURL) {
            const Link = CreateChannel(Contact);
            Channels.appendChild(Link);
        }
    }

    Details.appendChild(Info);

    if (Channels.childElementCount > 0) {
        Details.appendChild(Channels);
    }

    Preview.appendChild(Details);

    return Preview;
}

// Abertura e fechamento //

let OpenPreview = null;
let OpenButton = null;
let OpenByHover = false;
let HoverTimer;
let CloseTimer;

function ToggleCard(Button, Preview) {
    // Fechar a prévia //

    const WasOpen = OpenPreview === Preview;
    CloseCardPreview();

    // Manter fechado //

    if (WasOpen) {
        return;
    }

    // Abrir o Outro //

    Preview.hidden = false;
    Button.setAttribute("aria-expanded", "true");

    OpenPreview = Preview;
    OpenButton = Button;
}

// Cards - Fechamento da Prévia

export function CloseCardPreview() {
    clearTimeout(HoverTimer);
    clearTimeout(CloseTimer);
    OpenByHover = false;

    if (OpenPreview) {
        OpenPreview.hidden = true;
        OpenButton.setAttribute("aria-expanded", "false");

        OpenPreview = null;
        OpenButton = null;
    }
}

// Cards - Prévia ao passar o mouse //

function EnableHover(Header, Button, Preview) {
    // A setinha funciona também por toque e teclado.
    Header.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse" || event.buttons) return;

        if (OpenPreview === Preview) {
            clearTimeout(CloseTimer);
            return;
        }

        if (OpenPreview && !OpenByHover) return;

        clearTimeout(HoverTimer);
        HoverTimer = setTimeout(function () {
            if (!Header.isConnected || !Header.matches(":hover")) return;
            if (Button.matches(":hover") || OpenPreview === Preview) return;
            if (document.querySelector(".FilterButton[aria-expanded='true'], .SettingsButton[aria-expanded='true']")) return;

            ToggleCard(Button, Preview);
            OpenByHover = true;
        }, 250);
    });

    // O intervalo permite cruzar o espaço entre o card e a prévia.
    function LeaveCard() {
        clearTimeout(HoverTimer);

        if (OpenPreview === Preview && OpenByHover) {
            CloseTimer = setTimeout(CloseCardPreview, 300);
        }
    }

    Header.addEventListener("pointerleave", LeaveCard);
    Preview.addEventListener("pointerleave", LeaveCard);
    Preview.addEventListener("pointerenter", function () {
        clearTimeout(CloseTimer);
    });

    Preview.addEventListener("focusin", function () {
        clearTimeout(CloseTimer);
        OpenByHover = false;
    });
}

document.addEventListener("click", function (event) {
    if (OpenPreview && !OpenPreview.contains(event.target) &&
        !OpenButton.closest(".CardHeader").contains(event.target)) {
        CloseCardPreview();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        if (OpenPreview?.contains(document.activeElement)) OpenButton.focus();
        CloseCardPreview();
    }
});

// Card compacto //

function CreateCard(Extra, Index) {
    const Article = CreateElement("article", "ExtraCard CompactCard");
    const Overview = CreateElement("h3", "CardOverview");
    const Header = CreateElement("span", "CardHeader");
    const Logo = CreateLogo(Extra);
    const Institute = CreateElement("span", "CardInstitute", (Extra.Institute || []).join(" · "));
    const Button = CreateElement("button", "CardChevronRight");
    const Chevron = CreateElement("span", "", "›");

    const Identity = CreateElement("span", "CardIdentity");
    const Title = CreateElement("a", "CardTitle", Extra.Name);
    const Category = CreateElement("span", "CardCategory", Extra.Category);
    const Preview = CreatePreview(Extra, Index);

    if (Extra.Id && Extra.Slug) {
        Title.href = ProfileURL(Extra);
    }

    Button.type = "button";
    Button.setAttribute("aria-label", "Prévia de " + Extra.Name);
    Button.setAttribute("aria-expanded", "false");
    Button.setAttribute("aria-controls", Preview.id);
    Chevron.setAttribute("aria-hidden", "true");

    Identity.appendChild(Title);
    Identity.appendChild(Category);

    Button.appendChild(Chevron);
    Header.appendChild(Logo);
    Header.appendChild(Institute);
    Header.appendChild(Identity);
    Header.appendChild(Button);

    Overview.appendChild(Header);
    Article.appendChild(Overview);
    Article.appendChild(Preview);

    Button.addEventListener("click", function() {
        ToggleCard(Button, Preview);
    });

    EnableHover(Header, Button, Preview);

    return Article;
}

// Catálogo - Correspondência de Filtros //

export function GetMatchingExtras(Filters) {

    const Terms = NormalizeText(Filters.Search).split(/\s+/);

    return ShuffledExtras.filter(Test => {

        const MatchesSearch = MatchesText(Test, Terms);

        const MatchesCategory = Filters.Category === "" ||
            Test.CategoryFilter === Filters.Category;

        const MatchesType = !Filters.Type || Test.Type === Filters.Type;

        const MatchesInstitute = Filters.Institute === "" ||
            (Test.Institute || []).includes(Filters.Institute);

        const Interests = Test.Interests || [];
        const MatchesInterest = Filters.Interests.length === 0 ||
            Filters.Interests.some(Interest =>
                Interests.includes(Interest) ||
                (Interest === "Esportes" && Interests.includes("Integração"))
            );

        return MatchesSearch && MatchesCategory &&
            MatchesType && MatchesInstitute && MatchesInterest;
    });
}

// Catálogo - Pesquisa e Filtros //

const NoResults = document.querySelector(".NoResults");
const NoResultsHidden = NoResults.getAttribute("hidden");

export function RenderCards(Filters) {
    const TotalFound = document.querySelector(".SearchVariable");
    const Catalog = document.querySelector(".Cards");

    CloseCardPreview();
    Catalog.replaceChildren();

    let c = 0;

    for (const Test of GetMatchingExtras(Filters)) {
        Catalog.appendChild(CreateCard(Test, c));
        c++;
    }

    TotalFound.setAttribute("aria-live", "polite");

    if (c === 1) {
        TotalFound.textContent = "1 Extra encontrada";
        NoResults.setAttribute("hidden", NoResultsHidden);
    } else if (c === 0) {
        TotalFound.textContent = c + " Extras encontradas";
        NoResults.hidden = false;
    } else {
        TotalFound.textContent = c + " Extras encontradas";
        NoResults.setAttribute("hidden", NoResultsHidden);
    }
}
