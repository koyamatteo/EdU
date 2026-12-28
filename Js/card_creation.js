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

// Normalizadora de textos //

export function NormalizeText(Text) {
    return Text.toLowerCase()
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
    "esportiva"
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
    const Institutes = Test.Institute.map(NormalizeText);
    const Areas = Test.Areas.map(NormalizeText);

    const Words = Category.split(" ").filter(Word =>
        TypeWords.includes(Word)
    );

    return Terms.every(Term =>
        Name.includes(Term) ||
        Category.includes(Term) ||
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
    YouTube: "../Images/Icons/brand-youTube.svg",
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

    for (const Area of Extra.Areas) {
        const Tag = CreateElement("li", "", Area);
        Areas.appendChild(Tag);
    }

    Info.appendChild(Title);
    Info.appendChild(Description);
    Info.appendChild(Areas);

    const Channels = CreateElement("div", "CardChannels");

    for (const Contact of Extra.Contacts) {
        if (Channels.childElementCount === 3) {
            break;
        }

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

function ToggleCard(Button, Preview) {
    // Fechar a prévia //

    if (OpenPreview) {
        OpenPreview.hidden = true;
        OpenButton.setAttribute("aria-expanded", "false");
    }

    // Manter fechado //

    if (OpenPreview === Preview) {
        OpenPreview = null;
        OpenButton = null;
    } else {
        // Abrir o Outro //

        Preview.hidden = false;
        Button.setAttribute("aria-expanded", "true");

        OpenPreview = Preview;
        OpenButton = Button;
    }
}

// Cards - Fechamento da Prévia

export function CloseCardPreview() {
    if (OpenPreview) {
        OpenPreview.hidden = true;
        OpenButton.setAttribute("aria-expanded", "false");

        OpenPreview = null;
        OpenButton = null;
    }
}

// Card compacto //

function CreateCard(Extra, Index) {
    const Article = CreateElement("article", "ExtraCard CompactCard");
    const Overview = CreateElement("h3", "CardOverview");
    const Button = CreateElement("button", "CardHeader");
    const Logo = CreateLogo(Extra);
    const Institute = CreateElement("span", "CardInstitute", Extra.Institute.join(" · "));
    const Chevron = CreateElement("span", "CardChevronRight", "›");

    const Identity = CreateElement("span", "CardIdentity");
    const Title = CreateElement("span", "CardTitle", Extra.Name);
    const Category = CreateElement("span", "CardCategory", Extra.Category);
    const Preview = CreatePreview(Extra, Index);

    Button.type = "button";
    Button.setAttribute("aria-expanded", "false");
    Button.setAttribute("aria-controls", Preview.id);
    Chevron.setAttribute("aria-hidden", "true");

    Identity.appendChild(Title);
    Identity.appendChild(Category);

    Button.appendChild(Logo);
    Button.appendChild(Institute);
    Button.appendChild(Chevron);
    Button.appendChild(Identity);

    Overview.appendChild(Button);
    Article.appendChild(Overview);
    Article.appendChild(Preview);

    Button.addEventListener("click", function() {
        ToggleCard(Button, Preview);
    });

    return Article;
}

// Catálogo - Correspondência de Filtros //

export function GetMatchingExtras(Filters) {

    const Terms = NormalizeText(Filters.Search).split(/\s+/);

    return ShuffledExtras.filter(Test => {

        const MatchesSearch = MatchesText(Test, Terms);

        const MatchesCategory = Filters.Category === "" ||
            Test.CategoryFilter === Filters.Category;

        const MatchesInstitute = Filters.Institute === "" ||
            Test.Institute.includes(Filters.Institute);

        const MatchesInterest = Filters.Interests.length === 0 ||
            Filters.Interests.some(Interest =>
                Test.Interests.includes(Interest)
            );

        return MatchesSearch && MatchesCategory &&
            MatchesInstitute && MatchesInterest;
    });
}

// Catálogo - Pesquisa e Filtros //

export function RenderCards(Filters) {
    const TotalFound = document.querySelector(".SearchVariable");
    const Catalog = document.querySelector(".Cards");

    OpenPreview = null;
    OpenButton = null;
    Catalog.replaceChildren();

    let c = 0;

    for (const Test of GetMatchingExtras(Filters)) {
        Catalog.appendChild(CreateCard(Test, c));
        c++;
    }

    TotalFound.setAttribute("aria-live", "polite");

    const NoResults = document.querySelector(".NoResults");

    if (c === 1) {
        TotalFound.textContent = "1 Extra encontrada";
        NoResults.hidden = true;
    } else if (c === 0) {
        TotalFound.textContent = c + " Extras encontradas";
        NoResults.hidden = false;
    } else {
        TotalFound.textContent = c + " Extras encontradas";
        NoResults.hidden = true;
    }
}