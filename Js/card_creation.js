// Dependências //

import { Extras } from "./extras.js";

// Normalizadora de textos //

export function NormalizeText(Text) {
    return Text.toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/\p{M}/gu, "");
}

// Criação de elementos (economizar umas linhas né) //

function CreateElement(Tag, ClassName, Text) {
    const Element = document.createElement(Tag);
    if (ClassName) Element.className = ClassName;
    if (Text) Element.textContent = Text;
    return Element;
}

// Logo e iniciais //

function CreateLogo(Extra) {
    const Letters = Extra.Name.trim().split(/\s+/)
        .slice(0, 2).map(Word => Word[0]).join("").toUpperCase();

    function CreateInitials() {
        const Initials = CreateElement("span", "CardLogo CardInitials", Letters);
        Initials.setAttribute("aria-hidden", "true");
        return Initials;
    }

    if (!Extra.Logo) return CreateInitials();

    const Img = CreateElement("img", "CardLogo");
    Img.alt = "";
    Img.loading = "lazy";
    Img.addEventListener("error", () => Img.replaceWith(CreateInitials()));
    Img.src = `../Images/${Extra.Logo}`;
    return Img;
}

// Redes Sociais //

function CreateChannel(Contact, ExtraName) {
    const Link = CreateElement("a");
    const Label = Contact.Name || "Site";

    Link.href = Contact.URL;
    Link.textContent = Label;
    Link.title = Label;
    Link.setAttribute("aria-label", `${Label} de ${ExtraName}`);

    return Link;
}

const ChannelIcons = {
    Instagram: "../Images/Icons/brand-instagram.svg",
    YouTube: "../Images/Icons/brand-youtube.svg",
    Spotify: "../Images/Icons/brand-spotify.svg",
    Website: "../Images/Icons/world.svg",
    LinkedIn: "../Images/Icons/brand-linkedin.svg"
};

// Card expandido //

function CreatePreview(Extra, Index) {
    const Preview = CreateElement("div", "CardPreview");
    const Details = CreateElement("div", "CardDetails");
    const Info = CreateElement("div", "CardInfo");
    const Title = CreateElement("h4", "", Extra.Name);
    Title.id = `PreviewTitle-${Index}`;

    Preview.id = `CardPreview-${Index}`;
    Preview.hidden = true;
    Preview.setAttribute("role", "region");
    Preview.setAttribute("aria-labelledby", Title.id);
    Info.appendChild(Title);
    Details.appendChild(Info);

    if (Extra.Description) {
        Info.appendChild(CreateElement("p", "", Extra.Description));
    }

    if (Extra.Areas?.length) {
        const Areas = CreateElement("ul", "CardAreas");
        Areas.setAttribute("aria-label", "Áreas de atuação");
        for (const Area of Extra.Areas) {
            Areas.appendChild(CreateElement("li", "", Area));
        }
        Info.appendChild(Areas);
    }

    const Channels = CreateElement("div", "CardChannels");
    for (const Contact of Extra.Contacts ?? []) {
        if (/^(https?:\/\/|mailto:)/i.test(Contact.URL)) {
            Channels.appendChild(CreateChannel(Contact, Extra.Name));
        }
    }
    if (Channels.childElementCount) Details.appendChild(Channels);

    Preview.appendChild(Details);
    return Preview;
}

// Abertura e fechamento //

let OpenCard = null;

function SetExpanded(Button, Preview, Expand, Animate = true) {
    Button.setAttribute("aria-expanded", String(Expand));

    // Animação anterior //

    const StartHeight = Preview.offsetHeight;
    for (const Animation of Preview.getAnimations()) Animation.cancel();

    Preview.hidden = false;
    Preview.inert = !Expand;
    const EndHeight = Expand ? Preview.scrollHeight : 0;

    function Finish() {
        Preview.hidden = !Expand;
        if (Expand && Preview.isConnected) {
            Preview.scrollIntoView({ block: "nearest" });
        }
    }

    if (!Animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        Finish();
        return;
    }

    // Animação da prévia //

    const Gap = getComputedStyle(Preview.closest(".Cards")).rowGap;
    const Motion = Preview.animate([
        { height: StartHeight + "px", marginTop: StartHeight ? "0px" : "-" + Gap },
        { height: EndHeight + "px", marginTop: Expand ? "0px" : "-" + Gap }
    ], { duration: 190, easing: "ease-out", fill: "both" });

    Motion.onfinish = function() {
        Motion.cancel();
        Finish();
    };
}

// Seleção do card //

function ToggleCard(Button, Preview) {
    const SameCard = OpenCard?.Button === Button;

    if (OpenCard) {
        SetExpanded(OpenCard.Button, OpenCard.Preview, false, SameCard);
        OpenCard = null;
    }

    if (!SameCard) {
        OpenCard = { Button, Preview };
        SetExpanded(Button, Preview, true);
    }
}

// Card compacto //

function CreateCard(Extra, Index) {
    const Article = CreateElement("article", "ExtraCard CompactCard");
    const Overview = CreateElement("h3", "CardOverview");
    const Button = CreateElement("button", "CardHeader");
    const Institute = CreateElement("span", "CardInstitute", (Extra.Institute ?? []).join(" · "));
    const Chevron = CreateElement("span", "CardChevronRight", "›");
    const Identity = CreateElement("span", "CardIdentity");
    const Preview = CreatePreview(Extra, Index);

    Button.type = "button";
    Button.setAttribute("aria-expanded", "false");
    Button.setAttribute("aria-controls", Preview.id);
    Chevron.setAttribute("aria-hidden", "true");

    Identity.appendChild(CreateElement("span", "CardTitle", Extra.Name));
    if (Extra.Category) {
        Identity.appendChild(CreateElement("span", "CardCategory", Extra.Category));
    }

    Button.append(CreateLogo(Extra), Institute, Chevron, Identity);
    Overview.appendChild(Button);
    Article.append(Overview, Preview);

    // Clique e teclado //

    Button.addEventListener("click", () => ToggleCard(Button, Preview));
    Article.addEventListener("keydown", function(Event) {
        if (Event.key === "Escape" && OpenCard?.Button === Button) {
            ToggleCard(Button, Preview);
            Button.focus();
        }
    });

    return Article;
}

// Catálogo - Pesquisa e filtros //

export function RenderCards(Filters) {
    const TotalFound = document.querySelector(".SearchVariable");
    const Catalog = document.querySelector(".Cards");
    OpenCard = null;
    Catalog.replaceChildren();
    let Found = 0;

    for (const Test of Extras) {
        const TestName = NormalizeText(Test.Name);
        const MatchesSearch = TestName.includes(Filters.Search);
        const MatchesCategory = Filters.Category === "" || Test.CategoryFilter === Filters.Category;
        const MatchesInstitute = Filters.Institute === "" || (Test.Institute ?? []).includes(Filters.Institute);

        if (MatchesSearch && MatchesCategory && MatchesInstitute) {
            Catalog.appendChild(CreateCard(Test, Found));
            Found++;
        }
    }

    TotalFound.setAttribute("aria-live", "polite");
    if (Found === 1) {
        TotalFound.textContent = "1 Extra encontrada";
    } else {
        TotalFound.textContent = `${Found} Extras encontradas`;
    }
}
