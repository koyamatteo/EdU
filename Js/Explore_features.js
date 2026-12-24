
// Estado dos Filtros //

const Filters = {
    Search: "",
    Institute: "",
    Category: ""
};

// Normalizadora de textos //

function NormalizeText(Text) {
    return Text.toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/\p{M}/gu, "");
}

// Barra de Pesquisa //

const SearchInput = document.querySelector("#SearchText");

SearchInput.addEventListener("input", function() {
    Filters.Search = NormalizeText(SearchInput.value);
    RenderCards();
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

        RenderCards();
    });
}


// Filtros de Institutos //

const SelectedInstitute = document.querySelector("#InstituteFilter");

SelectedInstitute.addEventListener("change", function() {
    Filters.Institute = SelectedInstitute.value;
    RenderCards();
});


// Carregamento Inicial //

RenderCards();