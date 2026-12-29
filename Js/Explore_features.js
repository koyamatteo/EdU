// Dependências //

import {
    RenderCards,
    NormalizeText,
    CloseCardPreview,
    GetMatchingExtras,
    CatalogOrder,
    RestoreOrder
} from "./card_creation.js";

import { Extras } from "./extras.js";

// Filtro Neutro //

const Filters = {
    Search: "",
    Institute: "",
    Type: "",
    Category: "",
    Interests: []
};

let PendingInterests = [];

// Elementos - Catálogo //

const SearchInput = document.querySelector("#SearchText");
const CategoryButtons = document.querySelectorAll(".Categories button");
const SelectedInstitute = document.querySelector("#InstituteFilter");
const SelectedType = document.querySelector("#TypeFilter");

// Elementos - Filtros //

const FiltersKey = document.querySelector(".FilterButton");
const FiltersOpen = document.querySelector(".FiltersPopUp");
const FiltersClose = document.querySelector(".CloseFilters");
const FiltersTakeEffect = document.querySelector(".ViewResults");
const FiltersClear = document.querySelector(".ClearFilters");
const FiltersOptions = document.querySelectorAll(".FiltersPopUp fieldset input");
const ActiveInterestTags = document.querySelector(".ActiveInterestTags");
const FiltersHidden = FiltersOpen.getAttribute("hidden");
const TagsHidden = ActiveInterestTags.getAttribute("hidden");

// Catálogo - Atualização //

function UpdateCatalog() {
    RenderCards(Filters);
    UpdateViewResults();
}

// Filtros - Contador //

function UpdateViewResults() {

    const PendingFilters = {
        ...Filters,
        Institute: SelectedInstitute.value,
        Interests: PendingInterests
    };

    const Found = GetMatchingExtras(PendingFilters).length;

    if (Found === 1) {
        FiltersTakeEffect.textContent = "Ver 1 Extra";
    } else {
        FiltersTakeEffect.textContent = "Ver " + Found + " Extras";
    }
}

// Filtros - Sincronização //

function SyncPendingInterests() {

    PendingInterests = [...Filters.Interests];
    SelectedInstitute.value = Filters.Institute;

    for (const Topic of FiltersOptions) {
        Topic.checked = Filters.Interests.includes(Topic.value);
    }
}

// Filtros - Abertura e Fechamento //

function OpenFiltersPopUp() {
    CloseSettings();
    CloseCardPreview();
    SyncPendingInterests();
    UpdateViewResults();

    FiltersOpen.hidden = false;
    FiltersKey.setAttribute("aria-expanded", "true");
}

function CloseFiltersPopUp() {
    FiltersOpen.setAttribute("hidden", FiltersHidden);
    FiltersKey.setAttribute("aria-expanded", "false");

    SyncPendingInterests();
}

// Filtros - Aplicação //

function ApplyInterests(Interests, Institute = Filters.Institute) {
    Filters.Interests = [...Interests];
    Filters.Institute = Institute;

    CloseFiltersPopUp();
    UpdateCatalog();
    RenderInterestTags();
}

// Filtros - Tags Ativas //

function CreateFilterTag(TopicName, Remove) {
    const Tag = document.createElement("button");
    Tag.type = "button";
    Tag.className = "ActiveInterestTag";

    Tag.textContent = TopicName;

    Tag.setAttribute("aria-label", "Remover filtro: " + TopicName);

    const RemoveIcon = document.createElement("span");
    RemoveIcon.textContent = "×";
    RemoveIcon.setAttribute("aria-hidden", "true");

    Tag.appendChild(RemoveIcon);

    Tag.addEventListener("click", Remove);
    ActiveInterestTags.appendChild(Tag);
}

function RenderInterestTags() {

    ActiveInterestTags.replaceChildren();

    if (Filters.Institute) {
        CreateFilterTag(Filters.Institute, function () {
            ApplyInterests(Filters.Interests, "");
        });
    }

    for (const Topic of FiltersOptions) {

        if (Filters.Interests.includes(Topic.value)) {

            const TopicName = Topic.closest("label").textContent.trim();

            CreateFilterTag(TopicName, function () {

                const RemainingInterests = Filters.Interests.filter(
                    Interest => Interest !== Topic.value
                );

                ApplyInterests(RemainingInterests);
            });
        }
    }

    if (ActiveInterestTags.childElementCount === 0) {
        ActiveInterestTags.setAttribute("hidden", TagsHidden);
    } else {
        ActiveInterestTags.hidden = false;
    }
}

// Barra de Pesquisa //

SearchInput.addEventListener("input", function () {
    Filters.Search = NormalizeText(SearchInput.value);
    UpdateCatalog();
});

// Filtros - Categorias //

for (const Button of CategoryButtons) {

    Button.addEventListener("click", function () {

        Filters.Category = Button.value;

        for (const OtherButton of CategoryButtons) {
            OtherButton.classList.remove("Active");
        }

        Button.classList.add("Active");

        UpdateCatalog();
    });
}

// Filtros - Tipos de Extra //

const Types = new Set();

for (const Extra of Extras) {
    if (Extra.Type) Types.add(Extra.Type);
}

for (const Type of [...Types].sort((A, B) => A.localeCompare(B, "pt-BR"))) {
    SelectedType.add(new Option(Type, Type));
}

SelectedType.addEventListener("change", function () {
    Filters.Type = SelectedType.value;
    UpdateCatalog();
});

// Filtros - Institutos //

SelectedInstitute.addEventListener("change", UpdateViewResults);

// Filtros - Seleção de Interesses //

for (const Topic of FiltersOptions) {

    Topic.addEventListener("change", function () {

        PendingInterests = [];

        const SelectedTopics = document.querySelectorAll(
            ".FiltersPopUp input:checked"
        );

        for (const SelectedTopic of SelectedTopics) {
            PendingInterests.push(SelectedTopic.value);
        }

        UpdateViewResults();
    });
}

// Filtros - Eventos //

FiltersKey.addEventListener("click", function () {

    if (FiltersOpen.hidden) {
        OpenFiltersPopUp();
    } else {
        CloseFiltersPopUp();
    }
});

FiltersClose.addEventListener("click", CloseFiltersPopUp);

FiltersTakeEffect.addEventListener("click", function () {
    ApplyInterests(PendingInterests, SelectedInstitute.value);
});

FiltersClear.addEventListener("click", function () {
    ApplyInterests([], "");
});

// Filtros - Clique Externo //

document.addEventListener("click", function (event) {

    if (!FiltersOpen.hidden &&
        !FiltersOpen.contains(event.target) &&
        !FiltersKey.contains(event.target)) {

        CloseFiltersPopUp();
    }
});

// Configurações - Elementos //

const SettingsButton = document.querySelector(".SettingsButton");
const Settings = document.querySelector(".SettingsPopUp");
const SystemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const SettingsHidden = Settings.getAttribute("hidden");

// Configurações - Visualização e Tema //

function ApplySettings() {
    const View = Settings.elements.View.value;
    const Theme = Settings.elements.Theme.value;

    const Dark = Theme === "Dark" ||
        (Theme === "Auto" && SystemTheme.matches);

    document.documentElement.classList.toggle("Dark", Dark);
    document.querySelector(".Cards").classList.toggle("List", View === "List");
}

// Configurações - Tema compartilhado com o perfil //

function ReadTheme() {
    try {
        const Theme = localStorage.getItem("EdU:Theme");
        if (["Light", "Dark", "Auto"].includes(Theme)) {
            Settings.elements.Theme.value = Theme;
        }
    } catch {
        // O tema continua funcionando sem armazenamento local.
    }
}

function SaveSettings() {
    ApplySettings();

    try {
        localStorage.setItem("EdU:Theme", Settings.elements.Theme.value);
    } catch {
        // A preferência vale durante a visita atual.
    }
}

// Configurações - Alterações //

Settings.addEventListener("change", SaveSettings);

SystemTheme.addEventListener("change", ApplySettings);

// Configurações - Restaurar Padrão //

Settings.querySelector(".ResetSettings").addEventListener("click", function () {
    Settings.reset();
    SaveSettings();
});

// Configurações - Abertura e Fechamento //

function CloseSettings() {
    Settings.setAttribute("hidden", SettingsHidden);
    SettingsButton.setAttribute("aria-expanded", "false");
}

SettingsButton.addEventListener("click", function () {
    if (Settings.hidden) {
        CloseFiltersPopUp();
        CloseCardPreview();
        Settings.hidden = false;
        SettingsButton.setAttribute("aria-expanded", "true");
    } else {
        CloseSettings();
    }
});

Settings.querySelector(".CloseSettings").addEventListener("click", CloseSettings);

// Configurações - Clique Externo //

document.addEventListener("click", function (event) {
    if (!Settings.hidden &&
        !Settings.contains(event.target) &&
        !SettingsButton.contains(event.target)) {

        CloseSettings();
    }
});

// Filtros e Configurações - Teclado //

document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;

    if (!FiltersOpen.hidden) {
        CloseFiltersPopUp();
        FiltersKey.focus();
    } else if (!Settings.hidden) {
        CloseSettings();
        SettingsButton.focus();
    }
});

// Catálogo - Retorno do perfil //

const Catalog = document.querySelector(".Catalog");

Catalog.addEventListener("click", function (event) {
    const Link = event.target.closest(".CardTitle[href], .ProfileLink");

    if (!Link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    const EdU = {
        Filters,
        Search: SearchInput.value,
        Order: CatalogOrder(),
        View: Settings.elements.View.value,
        Scroll: Catalog.scrollTop,
        PageScroll: window.scrollY
    };

    history.replaceState({ ...history.state, EdU }, "");
});

function RestoreCatalog(State) {
    RestoreOrder(State.Order);
    Object.assign(Filters, State.Filters);

    SearchInput.value = State.Search;
    SelectedType.value = Filters.Type;
    Settings.elements.View.value = State.View;

    for (const Button of CategoryButtons) {
        Button.classList.toggle("Active", Button.value === Filters.Category);
    }
}

window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        CloseCardPreview();
        ReadTheme();
        ApplySettings();
    }
});

// Carregamento Inicial //

const Returning = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
const State = Returning && history.state?.EdU;

if (State) RestoreCatalog(State);

ReadTheme();
ApplySettings();
SyncPendingInterests();
UpdateCatalog();
RenderInterestTags();

if (State) {
    document.fonts.ready.then(function () {
        Catalog.scrollTop = State.Scroll;
        window.scrollTo(0, State.PageScroll);
    });
}
