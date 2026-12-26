// Dependências //

import { RenderCards, NormalizeText } from "./card_creation.js";

// Filtro Neutro //

const Filters = {
    Search: "",
    Institute: "",
    Category: ""
};

// Barra de Pesquisa //

const SearchInput = document.querySelector("#SearchText");

SearchInput.addEventListener("input", function() {
    Filters.Search = NormalizeText(SearchInput.value);
    RenderCards(Filters);
});


// Categorias e Filtros //

const CategoryButtons = document.querySelectorAll(".Categories button");

for (const Button of CategoryButtons) {

    Button.addEventListener("click", function() {

        Filters.Category = Button.value;

        for (const OtherButton of CategoryButtons) {
            OtherButton.classList.remove("Active");
        }

        Button.classList.add("Active");

        RenderCards(Filters);
    });
}


// Filtros de Institutos //

const SelectedInstitute = document.querySelector("#InstituteFilter");

SelectedInstitute.addEventListener("change", function() {
    Filters.Institute = SelectedInstitute.value;
    RenderCards(Filters);
});


// Carregamento Inicial //

RenderCards(Filters);