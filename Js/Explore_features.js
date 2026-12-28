// Dependências //

import {
    RenderCards,
    NormalizeText,
    CloseCardPreview,
    GetMatchingExtras
} from "./card_creation.js";

// Filtro Neutro //

const Filters = {
    Search: "",
    Institute: "",
    Category: "",
    Interests: []
};

let PendingInterests = [];

// Elementos - Catálogo //

const SearchInput = document.querySelector("#SearchText");
const CategoryButtons = document.querySelectorAll(".Categories button");
const SelectedInstitute = document.querySelector("#InstituteFilter");

// Elementos - Filtros //

const FiltersKey = document.querySelector(".FilterButton");
const FiltersOpen = document.querySelector(".FiltersPopUp");
const FiltersClose = document.querySelector(".CloseFilters");
const FiltersTakeEffect = document.querySelector(".ViewResults");
const FiltersClear = document.querySelector(".ClearFilters");
const FiltersOptions = document.querySelectorAll(".FiltersPopUp fieldset input");
const ActiveInterestTags = document.querySelector(".ActiveInterestTags");

// Catálogo - Atualização //

function UpdateCatalog() {
    RenderCards(Filters);
    UpdateViewResults();
}

// Filtros - Contador //

function UpdateViewResults() {

    const PendingFilters = {
        ...Filters,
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

    for (const Topic of FiltersOptions) {
        Topic.checked = Filters.Interests.includes(Topic.value);
    }
}

// Filtros - Abertura e Fechamento //

function OpenFiltersPopUp() {
    CloseCardPreview();
    SyncPendingInterests();
    UpdateViewResults();

    FiltersOpen.hidden = false;
    FiltersKey.setAttribute("aria-expanded", "true");
}

function CloseFiltersPopUp() {
    FiltersOpen.hidden = true;
    FiltersKey.setAttribute("aria-expanded", "false");

    SyncPendingInterests();
}

// Filtros - Aplicação //

function ApplyInterests(Interests) {
    Filters.Interests = [...Interests];

    CloseFiltersPopUp();
    UpdateCatalog();
    RenderInterestTags();
}

// Filtros - Tags Ativas //

function RenderInterestTags() {

    ActiveInterestTags.replaceChildren();

    for (const Topic of FiltersOptions) {

        if (Filters.Interests.includes(Topic.value)) {

            const TopicName = Topic.closest("label").textContent.trim();

            const Tag = document.createElement("button");
            Tag.type = "button";
            Tag.className = "ActiveInterestTag";

            Tag.textContent = TopicName;

            Tag.setAttribute("aria-label", "Remover filtro: " + TopicName);

            const RemoveIcon = document.createElement("span");
            RemoveIcon.textContent = "×";
            RemoveIcon.setAttribute("aria-hidden", "true");

            Tag.appendChild(RemoveIcon);

            Tag.addEventListener("click", function () {

                const RemainingInterests = Filters.Interests.filter(
                    Interest => Interest !== Topic.value
                );

                ApplyInterests(RemainingInterests);
            });

            ActiveInterestTags.appendChild(Tag);
        }
    }

    ActiveInterestTags.hidden = Filters.Interests.length === 0;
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

// Filtros - Institutos //

SelectedInstitute.addEventListener("change", function () {
    Filters.Institute = SelectedInstitute.value;
    UpdateCatalog();
});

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
    ApplyInterests(PendingInterests);
});

FiltersClear.addEventListener("click", function () {
    ApplyInterests([]);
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

// Configurações - Visualização e Tema //

function ApplySettings() {
    const View = Settings.elements.View.value;
    const Theme = Settings.elements.Theme.value;

    const Dark = Theme === "Dark" ||
        (Theme === "Auto" && SystemTheme.matches);

    document.documentElement.classList.toggle("Dark", Dark);
    document.querySelector(".Cards").classList.toggle("List", View === "List");
}

// Configurações - Alterações //

Settings.addEventListener("change", ApplySettings);

SystemTheme.addEventListener("change", ApplySettings);

// Configurações - Restaurar Padrão //

Settings.querySelector(".ResetSettings").addEventListener("click", function () {
    Settings.reset();
    ApplySettings();
});

// Configurações - Abertura e Fechamento //

function CloseSettings() {
    Settings.hidden = true;
    SettingsButton.setAttribute("aria-expanded", "false");
}

SettingsButton.addEventListener("click", function () {
    if (Settings.hidden) {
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

// Carregamento Inicial //

ApplySettings();
SyncPendingInterests();
UpdateCatalog();
RenderInterestTags();
