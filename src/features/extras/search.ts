// Dependências //

import type { CatalogExtra } from "./schema";

// Filtros //

export type CatalogFilters = { Search: string; Institute: string; Type: string; Category: string; Interests: string[]; Areas: string[] };
export const EmptyFilters: CatalogFilters = { Search: "", Institute: "", Type: "", Category: "", Interests: [], Areas: [] };

// Normalizadora de textos //

export function NormalizeText(Text: string | null | undefined) {
    return (Text ?? "").toLowerCase().trim().normalize("NFD").replace(/\p{M}/gu, "");
}

// Unidades — siglas e nomes pesquisáveis (não alteram os dados da Extra).

export const UnitNames: Record<string, string> = {
    FCA: "Faculdade de Ciências Aplicadas", FCF: "Faculdade de Ciências Farmacêuticas",
    FCM: "Faculdade de Ciências Médicas", FE: "Faculdade de Educação",
    FEA: "Faculdade de Engenharia de Alimentos", FEAGRI: "Faculdade de Engenharia Agrícola",
    FECFAU: "Faculdade de Engenharia Civil, Arquitetura e Urbanismo",
    FEEC: "Faculdade de Engenharia Elétrica e de Computação", FEF: "Faculdade de Educação Física",
    FEM: "Faculdade de Engenharia Mecânica", FENF: "Faculdade de Enfermagem",
    FEQ: "Faculdade de Engenharia Química", FOP: "Faculdade de Odontologia de Piracicaba",
    FT: "Faculdade de Tecnologia", IA: "Instituto de Artes", IB: "Instituto de Biologia",
    IC: "Instituto de Computação", IE: "Instituto de Economia", IEL: "Instituto de Estudos da Linguagem",
    IFCH: "Instituto de Filosofia e Ciências Humanas", IFGW: "Instituto de Física Gleb Wataghin",
    IG: "Instituto de Geociências", IMECC: "Instituto de Matemática, Estatística e Computação Científica",
    IQ: "Instituto de Química"
};

const UnitCodes = new Set(Object.keys(UnitNames).map(NormalizeText));
const StopWords = new Set(["a", "o", "as", "os", "de", "do", "da", "dos", "das", "e", "em", "no", "na", "para"]);

function Words(Text: string) {
    return NormalizeText(Text).match(/[\p{L}\p{N}]+/gu) ?? [];
}

// Distância de edição com inversão adjacente; limita aproximações para termos curtos.
function SimilarWord(Term: string, Word: string) {
    if (Term === Word || (Term === "juniores" && Word === "junior")) return true;
    const Limit = Term.length >= 7 && Word.length >= 7 ? 2 : Term.length >= 5 ? 1 : 0;
    if (!Limit || Math.abs(Term.length - Word.length) > Limit) return false;
    const Rows = [Array.from({ length: Word.length + 1 }, (_, Index) => Index)];
    for (let I = 1; I <= Term.length; I++) {
        const Row = [I];
        for (let J = 1; J <= Word.length; J++) {
            let Cost = Math.min(Row[J - 1] + 1, Rows[I - 1][J] + 1, Rows[I - 1][J - 1] + Number(Term[I - 1] !== Word[J - 1]));
            if (I > 1 && J > 1 && Term[I - 1] === Word[J - 2] && Term[I - 2] === Word[J - 1]) {
                Cost = Math.min(Cost, Rows[I - 2][J - 2] + 1);
            }
            Row.push(Cost);
        }
        Rows.push(Row);
    }
    return Rows[Term.length][Word.length] <= Limit;
}

// Pesquisa — nome, classificação, unidades, áreas e interesses.
function MatchesText(Extra: CatalogExtra, Terms: string[]) {
    const Units = Extra.Institute ?? [];
    const Fields = [
        Extra.Name, Extra.Category, Extra.CategoryFilter, Extra.Type,
        ...(Extra.Areas ?? []), ...(Extra.Interests ?? []),
        ...Units, ...Units.map(Unit => UnitNames[Unit.toUpperCase()] ?? "")
    ].filter((Field): Field is string => typeof Field === "string");
    const Tokens = Fields.flatMap(Words);
    return Terms.every(Term => Tokens.some(Word =>
        UnitCodes.has(Term)
            ? Word === Term
            : (Term.length >= 3 ? Word.includes(Term) : Word.startsWith(Term)) || SimilarWord(Term, Word)
    ));
}

// Catálogo - Resultados //

export function GetMatchingExtras(Extras: CatalogExtra[], Filters: CatalogFilters) {
    const AllTerms = Words(Filters.Search);
    const Significant = AllTerms.filter(Term => !StopWords.has(Term));
    const Terms = Significant.length ? Significant : AllTerms;
    return Extras.filter(Test => {
        const MatchesSearch = MatchesText(Test, Terms);
        const MatchesCategory = Filters.Category === "" || Test.CategoryFilter === Filters.Category;
        const MatchesType = !Filters.Type || Test.Type === Filters.Type;
        const MatchesInstitute = Filters.Institute === "" || (Test.Institute || []).includes(Filters.Institute);
        const Interests = Test.Interests || [];
        const MatchesInterest = Filters.Interests.length === 0 ||
            Filters.Interests.some(Interest =>
                Interests.includes(Interest) || (Interest === "Esportes" && Interests.includes("Integração"))
            );
        // Áreas específicas: igualdade normalizada, cumulativas entre si e independentes dos interesses.
        const ExtraAreas = new Set((Test.Areas ?? []).map(NormalizeText));
        const MatchesAreas = (Filters.Areas ?? []).every(Area => ExtraAreas.has(NormalizeText(Area)));
        return MatchesSearch && MatchesCategory && MatchesType && MatchesInstitute && MatchesInterest && MatchesAreas;
    });
}
