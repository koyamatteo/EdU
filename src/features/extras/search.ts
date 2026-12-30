// Dependências //

import type { CatalogExtra } from "./schema";

// Filtros //

export type CatalogFilters = { Search: string; Institute: string; Type: string; Category: string; Interests: string[] };

export const EmptyFilters: CatalogFilters = { Search: "", Institute: "", Type: "", Category: "", Interests: [] };

// Normalizadora de textos //

export function NormalizeText(Text: string | null | undefined) {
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

function SimilarWord(Term: string, Word: string) {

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

function MatchesText(Test: CatalogExtra, Terms: string[]) {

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

// Catálogo - Resultados //

export function GetMatchingExtras(Extras: CatalogExtra[], Filters: CatalogFilters) {

    const Terms = NormalizeText(Filters.Search).split(/\s+/);

    return Extras.filter(Test => {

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

