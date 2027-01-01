// Dependências //

import { Icon } from "./CatalogHeader";
import { UnitNames, type CatalogFilters as FilterState } from "@/features/extras/search";
import FilterSelect from "./FilterSelect";

// Áreas de interesse //

export const InterestOptions = [
    ["Arte", "Artes e Comunicação"], ["Exatas", "Ciências Exatas e Naturais"],
    ["Economia", "Economia e Negócios"], ["Educação", "Educação"],
    ["Engenharia", "Engenharia e Tecnologia"], ["Esportes", "Esportes e integração"],
    ["Saúde", "Saúde"], ["Sociedade", "Sociedade e Inclusão"]
] as const;

// Categorias //

const Categories = [
    ["All", "", "Todos", "layout-grid-circles"], ["Study", "Estudo", "Estudo", "book-open"],
    ["Competition", "Competição", "Competição", "trophy"], ["Career", "Carreira", "Carreira", "briefcase-business"],
    ["Impact", "Impacto", "Impacto", "hand-heart"], ["Expression", "Expressão", "Cultura", "palette"]
] as const;

// Institutos e faculdades //

const Units = [
    { Value: "", Label: "Todos" },
    ...Object.keys(UnitNames).sort((A, B) => A.localeCompare(B, "pt-BR")).map(Unit => ({
        Value: Unit, Label: Unit, SearchText: UnitNames[Unit]
    }))
];

// Filtros //

type Props = {
    Filters: FilterState; Pending: FilterState; Types: string[]; Count: number;
    Open: boolean; Toggle: () => void; Close: () => void;
    Change: (Update: Partial<FilterState>) => void;
    ChangePending: (Update: Partial<FilterState>) => void;
    Apply: (Update: Partial<FilterState>) => void;
};

export default function CatalogFilters({ Filters, Pending, Types, Count, Open, Toggle, Close, Change, ChangePending, Apply }: Props) {
    return (
        <aside className="SideBar">
            {/* Filtros adicionais */}

            <div className="Filter">
                <h2>Filtros</h2>
                <button type="button" className="FilterButton" aria-label="Filtros adicionais" data-tooltip={Open ? undefined : "Filtros adicionais"} aria-expanded={Open} aria-controls="FiltersPopUp" onClick={Toggle}><Icon Name="sliders-horizontal" /></button>
                <div className="FiltersPopUp" id="FiltersPopUp" hidden={!Open}>
                    <section className="FilterHeader">
                        <h3>Área de Interesse</h3>
                        <button type="button" className="CloseFilters" aria-label="Fechar filtros" data-tooltip="Fechar filtros" onClick={Close}><Icon Name="x" /></button>
                    </section>

                    {/* Áreas de interesse */}

                    <fieldset aria-label="Área de Interesse">
                        {InterestOptions.map(([Value, Label]) => <label key={Value}>
                            <input type="checkbox" value={Value} checked={Pending.Interests.includes(Value)} onChange={Event =>
                                ChangePending({ Interests: Event.target.checked ? [...Pending.Interests, Value] : Pending.Interests.filter(Interest => Interest !== Value) })} />
                            {Label}
                        </label>)}
                    </fieldset>

                    {/* Institutos */}

                    <div className="InstituteGroup">
                        <label htmlFor="InstituteFilter">Institutos</label>
                        {Open && <FilterSelect Id="InstituteFilter" Label="Institutos" Value={Pending.Institute} Options={Units}
                            Searchable Change={Institute => ChangePending({ Institute })} />}
                    </div>

                    {/* Rodapé */}

                    <section className="FilterActions">
                        <button type="button" className="ClearFilters" onClick={() => Apply({ Institute: "", Interests: [] })}>Limpar</button>
                        <button type="button" className="ViewResults" onClick={() => Apply({ Institute: Pending.Institute, Interests: Pending.Interests })}>Ver {Count} {Count === 1 ? "Extra" : "Extras"}</button>
                    </section>
                </div>
            </div>

            {/* Categorias */}

            <section className="Categories">
                <h3>Categorias</h3>
                <ul>{Categories.map(([ClassName, Value, Label, IconName]) => <li className={ClassName} key={ClassName}>
                    <button type="button" value={Value} className={Filters.Category === Value ? "Active" : undefined} aria-pressed={Filters.Category === Value} onClick={() => Change({ Category: Value })}>
                        {Label}<Icon Name={IconName} />
                    </button>
                </li>)}</ul>
            </section>

            {/* Tipos de Extra */}

            <div className="TypeGroup">
                <label htmlFor="TypeFilter">Tipo de Extra</label>
                <FilterSelect Id="TypeFilter" Label="Tipo de Extra" Value={Filters.Type}
                    Options={[{ Value: "", Label: "Todos" }, ...Types.map(Type => ({ Value: Type, Label: Type }))]}
                    Change={Type => Change({ Type })} />
            </div>
        </aside>
    );
}
