
// Função-Template //

function CreateCard(CardsInfo) {

    // Atribuições Infinitas //

    const Article = document.createElement("article");
    const CardOverview = document.createElement("div");
    const CardHeader = document.createElement("div");
    const CardIdentity = document.createElement("div");
    const CardPreview = document.createElement("div");
    const CardDetails = document.createElement("div");
    const Img = document.createElement("img");
    const H2 = document.createElement("h2");
    const Category = document.createElement("span");
    const Chevron = document.createElement("span");
    const P = document.createElement("p");
    const Hr = document.createElement("hr");
    const AreasSection = document.createElement("section");
    const AreasTitle = document.createElement("h3");
    const AreasList = document.createElement("ul");
    const ContactSection = document.createElement("section");
    const ContactTitle = document.createElement("h3");
    const ContactList = document.createElement("ul");

    // Classes Usadas //

    Article.classList.add("ExtraCard");
    Article.classList.add("CompactCard");
    CardOverview.classList.add("CardOverview");
    CardHeader.classList.add("CardHeader");
    CardIdentity.classList.add("CardIdentity");
    CardPreview.classList.add("CardPreview");
    CardDetails.classList.add("CardDetails");
    Img.classList.add("CardLogo");
    Chevron.classList.add("CardChevronRight");

    // Propriedades Utilizadas //

    Img.src = `../Images/${CardsInfo.Logo}`;
    Img.alt = `Logo de ${CardsInfo.Name}`;

    // Textos //

    H2.textContent = CardsInfo.Name;
    Category.textContent = CardsInfo.Category;
    Chevron.textContent = "›";
    P.textContent = CardsInfo.Description;
    AreasTitle.textContent = "Áreas de Atuação";
    ContactTitle.textContent = "Contato";

    // Inclusões - Externas //

    CardIdentity.appendChild(H2);
    CardIdentity.appendChild(Category);
    CardHeader.appendChild(Img);
    CardHeader.appendChild(CardIdentity);
    CardHeader.appendChild(Chevron);
    CardOverview.appendChild(CardHeader);

    // Inclusões - Internas //

    AreasSection.appendChild(AreasTitle);
    AreasSection.appendChild(AreasList);
    for (let i = 0; i < CardsInfo.Areas.length; i++) {
        const Li = document.createElement("li");
        Li.textContent = CardsInfo.Areas[i];
        AreasList.appendChild(Li);
    }
    ContactSection.appendChild(ContactTitle);
    ContactSection.appendChild(ContactList);
    for (let i = 0; i < CardsInfo.Contacts.length; i++) {
        const Li = document.createElement("li");
        const A = document.createElement("a");
        A.href = CardsInfo.Contacts[i].URL;
        A.textContent = CardsInfo.Contacts[i].Name;
        Li.appendChild(A);
        ContactList.appendChild(Li);
    }
    CardDetails.appendChild(AreasSection);
    CardDetails.appendChild(ContactSection);
    CardPreview.appendChild(P);
    CardPreview.appendChild(Hr);
    CardPreview.appendChild(CardDetails);
    Article.appendChild(CardOverview);
    Article.appendChild(CardPreview);

    // Encerramento //

    const Catalog = document.querySelector(".Cards");
    Catalog.appendChild(Article);
    console.log(Article.outerHTML);
}

// Repetições - Integrado com Pesquisa e Filtros //

function RenderCards() {
    const TotalFound = document.querySelector(".SearchVariable");
    const Catalog = document.querySelector(".Cards");
    Catalog.replaceChildren();
    let Found = 0;
    for (const Test of Extras) {
        const TestName = NormalizeText(Test.Name);
        const MatchesSearch = TestName.includes(Filters.Search);
        const MatchesCategory = Filters.Category === "" || Test.CategoryFilter === Filters.Category;
        const MatchesInstitute = Filters.Institute === "" || Test.Institute.includes(Filters.Institute);
        if (MatchesSearch && MatchesCategory && MatchesInstitute) {
            CreateCard(Test);
            Found++;
        }
    }
    if (Found === 1) {
        TotalFound.textContent = `${Found} Extra encontrada`;
    } else {
        TotalFound.textContent = `${Found} Extras encontradas`;
    }
}



