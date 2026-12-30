// Dependências //

import { Icon } from "./CatalogHeader";
import type { CatalogFilters as FilterState } from "@/features/extras/search";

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

const Units = {
    Faculdades: "FCA FCF FCM FE FEA FEAGRI FECFAU FEEC FEF FEM FENF FEQ FOP FT".split(" "),
    Institutos: "IA IB IC IE IEL IFCH IFGW IG IMECC IQ".split(" ")
};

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
                <button type="button" className="FilterButton" aria-label="Filtros adicionais" aria-expanded={Open} aria-controls="FiltersPopUp" onClick={Toggle}><Icon Name="sliders-horizontal" /></button>
                <div className="FiltersPopUp" id="FiltersPopUp" hidden={!Open}>
                    <section className="FilterHeader">
                        <h3>Área de Interesse</h3>
                        <button type="button" className="CloseFilters" aria-label="Fechar filtros" onClick={Close}><Icon Name="x" /></button>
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
                        <select className="InstituteFilter" id="InstituteFilter" value={Pending.Institute} onChange={Event => ChangePending({ Institute: Event.target.value })}>
                            <option value="">Todos</option>
                            {Object.entries(Units).map(([Label, Options]) => <optgroup key={Label} label={Label}>
                                {Options.map(Unit => <option key={Unit} value={Unit}>{Unit}</option>)}
                            </optgroup>)}
                        </select>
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
                <select className="TypeFilter" id="TypeFilter" value={Filters.Type} onChange={Event => Change({ Type: Event.target.value })}>
                    <option value="">Todos</option>
                    {Types.map(Type => <option key={Type} value={Type}>{Type}</option>)}
                </select>
            </div>
        </aside>
    );
}
