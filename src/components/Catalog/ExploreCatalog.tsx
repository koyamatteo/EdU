"use client";

// Dependências //

import { useEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import type { AccountView } from "@/features/accounts/validation";
import type { CatalogExtra } from "@/features/extras/schema";
import { EmptyFilters, GetMatchingExtras, type CatalogFilters as FilterState } from "@/features/extras/search";
import CatalogHeader, { Icon, type ThemeMode, type ViewMode } from "./CatalogHeader";
import CatalogFilters, { InterestOptions } from "./CatalogFilters";
import CatalogCard from "./CatalogCard";

// Tipos //

type PreviewState = { Id: string; Hover: boolean } | null;
type ReturnState = { Filters: FilterState; Order: string[]; View: ViewMode; Scroll: number; PageScroll: number };
type Panel = "Filters" | "Settings" | null;

// Ordenação //
function Shuffle(IDs: string[]) {
    const Result = [...IDs];
    for (let I = Result.length - 1; I > 0; I--) {
        const J = Math.floor(Math.random() * (I + 1));
        [Result[I], Result[J]] = [Result[J], Result[I]];
    }
    return Result;
}

// Tema //

function ReadTheme(): ThemeMode {
    try {
        const Value = localStorage.getItem("EdU:Theme");
        if (Value === "Light" || Value === "Dark" || Value === "Auto") return Value;
    } catch { return "Auto"; }
    return "Auto";
}

// Catálogo //

export default function ExploreCatalog({ Extras, Account }: { Extras: CatalogExtra[]; Account: AccountView | null }) {
    // Estados //

    const [Filters, SetFilters] = useState<FilterState>(EmptyFilters);
    const [Pending, SetPending] = useState<FilterState>(EmptyFilters);
    const [Order, SetOrder] = useState(() => Extras.map(Extra => Extra.Id));
    const [View, SetView] = useState<ViewMode>("Grid");
    const [Theme, SetTheme] = useState<ThemeMode>("Auto");
    const [SystemDark, SetSystemDark] = useState(false);
    const [OpenPanel, SetOpenPanel] = useState<Panel>(null);
    const [Preview, SetPreview] = useState<PreviewState>(null);

    // Referências //

    const Catalog = useRef<HTMLElement>(null);
    const PreviewRef = useRef<PreviewState>(null);
    const HoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const CloseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    // Ordenação e filtros //

    const Ordered = useMemo(() => {
        const Positions = new Map(Order.map((Id, Index) => [Id, Index]));
        return [...Extras].sort((A, B) => (Positions.get(A.Id) ?? Order.length) - (Positions.get(B.Id) ?? Order.length));
    }, [Extras, Order]);
    const Matching = useMemo(() => GetMatchingExtras(Ordered, Filters), [Ordered, Filters]);
    const PendingCount = GetMatchingExtras(Ordered, { ...Filters, Institute: Pending.Institute, Interests: Pending.Interests }).length;
    const Types = useMemo(() => [...new Set(Extras.map(Extra => Extra.Type))].sort((A, B) => A.localeCompare(B, "pt-BR")), [Extras]);

    // Prévia - Temporizadores e estado //

    function ClearTimers() {
        clearTimeout(HoverTimer.current);
        clearTimeout(CloseTimer.current);
    }

    function UpdatePreview(Next: PreviewState) {
        ClearTimers();
        PreviewRef.current = Next;
        SetPreview(Next);
    }

    // Filtros //

    function ChangeFilters(Update: Partial<FilterState>) {
        UpdatePreview(null);
        SetFilters(Current => ({ ...Current, ...Update }));
    }

    // Painéis //

    function TogglePanel(Next: Exclude<Panel, null>) {
        UpdatePreview(null);
        if (Next === "Filters") SetPending({ ...Filters, Interests: [...Filters.Interests] });
        SetOpenPanel(Current => Current === Next ? null : Next);
    }

    // Tema - Preferência //

    function ChangeTheme(Next: ThemeMode) {
        SetTheme(Next);
        try { localStorage.setItem("EdU:Theme", Next); } catch { return; }
    }

    // Catálogo - Histórico //

    function SaveCatalog(Event: MouseEvent<HTMLAnchorElement>) {
        if (Event.ctrlKey || Event.metaKey || Event.shiftKey || Event.altKey || Event.button !== 0) return;
        const State: ReturnState = { Filters, Order, View, Scroll: Catalog.current?.scrollTop ?? 0, PageScroll: window.scrollY };
        history.replaceState({ ...history.state, EdUCatalogV2: State }, "");
    }

    // Catálogo - Inicialização e retorno //

    useEffect(() => {
        const System = window.matchMedia("(prefers-color-scheme: dark)");
        const Returning = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "back_forward";
        const State = Returning ? history.state?.EdUCatalogV2 as ReturnState | undefined : undefined;
        let Cancelled = false;
        const Frame = requestAnimationFrame(() => {
            SetTheme(ReadTheme());
            SetSystemDark(System.matches);
            if (State && Array.isArray(State.Order) && State.Filters) {
                SetFilters(State.Filters);
                SetPending(State.Filters);
                SetOrder(State.Order);
                SetView(State.View);
                void document.fonts.ready.then(() => requestAnimationFrame(() => {
                    if (Cancelled) return;
                    if (Catalog.current) Catalog.current.scrollTop = State.Scroll;
                    window.scrollTo(0, State.PageScroll);
                }));
            } else {
                SetOrder(Shuffle(Extras.map(Extra => Extra.Id)));
            }
        });

        const SystemChanged = (Event: MediaQueryListEvent) => SetSystemDark(Event.matches);
        const PageShown = (Event: PageTransitionEvent) => {
            if (!Event.persisted) return;
            clearTimeout(HoverTimer.current);
            clearTimeout(CloseTimer.current);
            PreviewRef.current = null;
            SetPreview(null);
            SetOpenPanel(null);
            SetTheme(ReadTheme());
            SetSystemDark(System.matches);
        };
        System.addEventListener("change", SystemChanged);
        window.addEventListener("pageshow", PageShown);
        return () => {
            Cancelled = true;
            cancelAnimationFrame(Frame);
            System.removeEventListener("change", SystemChanged);
            window.removeEventListener("pageshow", PageShown);
            clearTimeout(HoverTimer.current);
            clearTimeout(CloseTimer.current);
        };
    }, [Extras]);

    // Painéis e prévias - Interações //

    useEffect(() => {
        function ClosePreview() {
            clearTimeout(HoverTimer.current);
            clearTimeout(CloseTimer.current);
            PreviewRef.current = null;
            SetPreview(null);
        }
        function ClickOutside(Event: globalThis.MouseEvent) {
            const Target = Event.target;
            if (!(Target instanceof Element)) return;
            if (OpenPanel === "Settings" && !Target.closest(".SettingsPopUp, .SettingsButton")) SetOpenPanel(null);
            if (OpenPanel === "Filters" && !Target.closest(".FiltersPopUp, .FilterButton")) SetOpenPanel(null);
            const Open = PreviewRef.current;
            if (Open && Target.closest("[data-extra-id]")?.getAttribute("data-extra-id") !== Open.Id) {
                if (!Target.closest(".CardChevronRight")) ClosePreview();
            }
        }
        function Escape(Event: KeyboardEvent) {
            if (Event.key !== "Escape") return;
            if (OpenPanel) {
                document.querySelector<HTMLButtonElement>(OpenPanel === "Settings" ? ".SettingsButton" : ".FilterButton")?.focus();
                SetOpenPanel(null);
            } else if (PreviewRef.current) {
                const Card = document.querySelector<HTMLElement>('[data-extra-id="' + CSS.escape(PreviewRef.current.Id) + '"]');
                Card?.querySelector<HTMLButtonElement>(".CardChevronRight")?.focus();
                ClosePreview();
            }
        }
        document.addEventListener("click", ClickOutside);
        document.addEventListener("keydown", Escape);
        return () => {
            document.removeEventListener("click", ClickOutside);
            document.removeEventListener("keydown", Escape);
        };
    }, [OpenPanel]);

    // Prévia - Mouse //

    function HoverCard(Id: string, Event: PointerEvent<HTMLElement>) {
        if (Event.pointerType !== "mouse" || Event.buttons || OpenPanel) return;
        const Current = PreviewRef.current;
        if (Current?.Id === Id) { clearTimeout(CloseTimer.current); return; }
        if (Current && !Current.Hover) return;
        const Header = Event.currentTarget;
        clearTimeout(HoverTimer.current);
        HoverTimer.current = setTimeout(() => {
            if (!Header.isConnected || !Header.matches(":hover") || Header.querySelector(".CardChevronRight:hover")) return;
            UpdatePreview({ Id, Hover: true });
        }, 250);
    }

    function LeaveCard(Id: string) {
        clearTimeout(HoverTimer.current);
        if (PreviewRef.current?.Id === Id && PreviewRef.current.Hover) {
            clearTimeout(CloseTimer.current);
            CloseTimer.current = setTimeout(() => {
                if (PreviewRef.current?.Id === Id && PreviewRef.current.Hover) UpdatePreview(null);
            }, 300);
        }
    }

    // Tema - Aparência //

    const Dark = Theme === "Dark" || (Theme === "Auto" && SystemDark);
    // Filtros ativos - Tags //

    const Tags = [
        ...(Filters.Institute ? [{
            Value: Filters.Institute,
            Label: Filters.Institute,
            Kind: "Institute"
        }] : []),

        ...InterestOptions
            .filter(([Value]) => Filters.Interests.includes(Value))
            .map(([Value, Label]) => ({
                Value,
                Label,
                Kind: "Interest"
            }))
    ];

    // Estrutura //

    return (
        <div className={"EduExplore" + (Dark ? " Dark" : "")}>
            <CatalogHeader Account={Account} Open={OpenPanel === "Settings"} Toggle={() => TogglePanel("Settings")} Close={() => SetOpenPanel(null)}
                View={View} Theme={Theme} SetView={SetView} SetTheme={ChangeTheme} />
            <main className="ExploreLayout">
                <CatalogFilters Filters={Filters} Pending={Pending} Types={Types} Count={PendingCount}
                    Open={OpenPanel === "Filters"} Toggle={() => TogglePanel("Filters")} Close={() => SetOpenPanel(null)}
                    Change={ChangeFilters} ChangePending={Update => SetPending(Current => ({ ...Current, ...Update }))}
                    Apply={Update => { ChangeFilters(Update); SetOpenPanel(null); }} />
                <section className="Catalog" id="Catalogo" ref={Catalog}>
                    <h2 className="Title">Explorar Extras</h2>

                    {/* Pesquisa */}

                    <div className="SearchBar">
                        <Icon Name="search" />
                        <input type="search" id="SearchText" name="SearchText" placeholder="Pesquisar Extras..." aria-label="Pesquisar Extras"
                            value={Filters.Search} onChange={Event => ChangeFilters({ Search: Event.target.value })} />
                    </div>

                    {/* Filtros ativos */}

                    <div className="ActiveInterestTags" hidden={Tags.length === 0}>
                        {Tags.map(Tag => <button key={Tag.Value} type="button" className="ActiveInterestTag" aria-label={"Remover filtro: " + Tag.Label} onClick={() => ChangeFilters(
                            Tag.Kind === "Institute"
                                ? { Institute: "" }
                                : { Interests: Filters.Interests.filter(Interest => Interest !== Tag.Value) }
                        )}>
                            {Tag.Label}<span aria-hidden="true">×</span>
                        </button>)}
                    </div>

                    {/* Resultados */}

                    <div className="SearchVariable" aria-live="polite">{Matching.length} {Matching.length === 1 ? "Extra encontrada" : "Extras encontradas"}</div>

                    {/* Cards */}

                    <div className={"Cards" + (View === "List" ? " List" : "")}>
                        {Matching.map(Extra => <CatalogCard key={Extra.Id} Extra={Extra} Open={Preview?.Id === Extra.Id}
                            Toggle={() => UpdatePreview(PreviewRef.current?.Id === Extra.Id ? null : { Id: Extra.Id, Hover: false })}
                            Hover={Event => HoverCard(Extra.Id, Event)} Leave={() => LeaveCard(Extra.Id)}
                            Enter={() => clearTimeout(CloseTimer.current)}
                            Pin={() => { if (PreviewRef.current?.Id === Extra.Id) UpdatePreview({ Id: Extra.Id, Hover: false }); }}
                            Save={SaveCatalog} />)}
                    </div>

                    {/* Estado vazio */}

                    <div className="NoResults" hidden={Matching.length !== 0}>
                        <Icon Name="search-x" /><h4>Nenhum resultado encontrado</h4><p>Experimente outros termos ou filtros.</p>
                    </div>
                </section>
            </main>
        </div>
    );
}
