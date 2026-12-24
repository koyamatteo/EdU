
// Barra de Pesquisa //

const Filters = {
    Search: "",
    Institute: "",
    Category: ""
};

const SearchInput = document.querySelector("#SearchText");
SearchInput.addEventListener("input", function() {
    const Search = SearchInput.value.toLowerCase().trim();
    RenderCards(Search);
});

// Categorias e Filtros //

const CategoryButtons = document.querySelectorAll(".Categories button");
for (const Button of CategoryButtons) {
    Button.addEventListener("click", function() {
        Filters.Category = Button.value;
        RenderCards(Filters.Search);
        for (const buttom of CategoryButtons) {
            buttom.classList.remove("Active");
        }
        Button.classList.add("Active");
    });
}

RenderCards("");