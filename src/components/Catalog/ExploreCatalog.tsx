"use client";

// Dependências //

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import type { AccountView } from "@/features/accounts/validation";
import type { CatalogExtra } from "@/features/extras/schema";
import { EmptyFilters, GetMatchingExtras, NormalizeText, type CatalogFilters as FilterState } from "@/features/extras/search";
import { CatalogPreferenceKeys, ParseHoverPreview, ParsePreviewSpan, type PreviewSpan } from "@/features/extras/catalogPreferences";
import type { HeaderPanel } from "../Account/HeaderAccount";
import CatalogHeader, { Icon, type ThemeMode, type ViewMode } from "./CatalogHeader";
import CatalogFilters, { InterestOptions } from "./CatalogFilters";
import CatalogCard from "./CatalogCard";

// Tipos //

type PreviewState = { Id: string; Hover: boolean } | null;
type ReturnState = { Filters: FilterState; Order: string[]; View: ViewMode; Scroll: number; PageScroll: number };
type Panel = "Filters" | HeaderPanel | null;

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
    const [HoverEnabled, SetHoverEnabled] = useState(true);
    const [Span, SetSpan] = useState<PreviewSpan>("All");
    const [Theme, SetTheme] = useState<ThemeMode>("Auto");
    const [SystemDark, SetSystemDark] = useState(false);
    const [OpenPanel, SetOpenPanel] = useState<Panel>(null);
    const [Preview, SetPreview] = useState<PreviewState>(null);

    // Referências //

    const Catalog = useRef<HTMLElement>(null);
    const SearchInput = useRef<HTMLInputElement>(null);
    const PreviewRef = useRef<PreviewState>(null);
    const HoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const CloseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const ScrollTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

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
        clearTimeout(ScrollTimer.current);
    }

    function UpdatePreview(Next: PreviewState) {
        ClearTimers();
        PreviewRef.current = Next;
        SetPreview(Next);
    }

    function TogglePreview(Id: string) {
        if (PreviewRef.current?.Id === Id) { UpdatePreview(null); return; }
        UpdatePreview({ Id, Hover: false });
        const Reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        ScrollTimer.current = setTimeout(() => {
            if (PreviewRef.current?.Id !== Id) return;
            const Element = document.getElementById("CardPreview-" + Id);
            if (!Element) return;
            const Bounds = Element.getBoundingClientRect();
            const Container = Catalog.current?.getBoundingClientRect();
            const Top = Math.max(0, Container?.top ?? 0);
            const Bottom = Math.min(window.innerHeight, Container?.bottom ?? window.innerHeight);
            if (Bounds.bottom > Bottom || Bounds.top < Top) {
                Element.scrollIntoView({ block: "nearest", behavior: Reduced ? "instant" : "smooth" });
            }
        }, Reduced ? 0 : 260);
    }

    // Filtros //

    function ChangeFilters(Update: Partial<FilterState>) {
        UpdatePreview(null);
        SetFilters(Current => ({ ...Current, ...Update }));
    }

    function ToggleArea(Area: string) {
        const Key = NormalizeText(Area);
        const Active = Filters.Areas.some(Value => NormalizeText(Value) === Key);
        ChangeFilters({ Areas: Active ? Filters.Areas.filter(Value => NormalizeText(Value) !== Key) : [...Filters.Areas, Area] });
        Catalog.current?.scrollTo({ top: 0, behavior: "instant" });
        // No formato móvel, a página (em vez do catálogo) possui a rolagem.
        if (window.matchMedia("(max-width: 719px)").matches) {
            document.getElementById("SearchText")?.scrollIntoView({ block: "nearest", behavior: "instant" });
        }
    }

    // Preferências da prévia //

    function ChangeHover(Next: boolean) {
        SetHoverEnabled(Next);
        ClearTimers();
        if (!Next && PreviewRef.current?.Hover) UpdatePreview(null);
        try { localStorage.setItem(CatalogPreferenceKeys.Hover, String(Next)); } catch { return; }
    }

    function ChangeSpan(Next: PreviewSpan) {
        SetSpan(Next);
        UpdatePreview(null);
        try { localStorage.setItem(CatalogPreferenceKeys.Span, Next); } catch { return; }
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
            try {
                SetHoverEnabled(ParseHoverPreview(localStorage.getItem(CatalogPreferenceKeys.Hover)));
                SetSpan(ParsePreviewSpan(localStorage.getItem(CatalogPreferenceKeys.Span)));
            } catch { /* Preferências permanecem no padrão. */ }
            SetSystemDark(System.matches);
            if (State && Array.isArray(State.Order) && State.Filters) {
                SetFilters({ ...EmptyFilters, ...State.Filters });
                SetPending({ ...EmptyFilters, ...State.Filters });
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
            clearTimeout(ScrollTimer.current);
            PreviewRef.current = null;
            SetPreview(null);
            SetOpenPanel(null);
            SetTheme(ReadTheme());
            try {
                SetHoverEnabled(ParseHoverPreview(localStorage.getItem(CatalogPreferenceKeys.Hover)));
                SetSpan(ParsePreviewSpan(localStorage.getItem(CatalogPreferenceKeys.Span)));
            } catch { /* Preferências permanecem no padrão. */ }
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
            clearTimeout(ScrollTimer.current);
        };
    }, [Extras]);

    // Painéis e prévias - Interações //

    useEffect(() => {
        function ClosePreview() {
            clearTimeout(HoverTimer.current);
            clearTimeout(CloseTimer.current);
            clearTimeout(ScrollTimer.current);
            PreviewRef.current = null;
            SetPreview(null);
        }
        function ClickOutside(Event: globalThis.MouseEvent) {
            // O caminho do evento preserva o painel original mesmo quando
            // React troca o conteúdo do menu durante o clique.
            const Path = Event.composedPath();
            const Within = (Selector: string) => Path.some(Item => Item instanceof Element && Item.matches(Selector));
            if ((OpenPanel === "Settings" || OpenPanel === "Notifications") && !Within(".SettingsPopUp, .HeaderActions")) SetOpenPanel(null);
            if (OpenPanel === "Filters" && !Within(".FiltersPopUp, .FilterButton")) SetOpenPanel(null);
            const Open = PreviewRef.current;
            if (Open && !Within('[data-extra-id="' + CSS.escape(Open.Id) + '"]')) {
                if (!Within(".CardChevronRight")) ClosePreview();
            }
        }
        function Escape(Event: KeyboardEvent) {
            if (Event.key !== "Escape" || Event.defaultPrevented) return;
            // O primeiro Escape pertence à lista interna, não ao painel de filtros.
            if (Event.target instanceof Element &&
                Event.target.closest(".FilterSelect")?.querySelector('.FilterSelectTrigger[aria-expanded="true"]')) return;
            if (OpenPanel) {
                document.querySelector<HTMLButtonElement>(OpenPanel === "Settings" ? ".SettingsButton" : OpenPanel === "Notifications" ? ".NotificationsButton" : ".FilterButton")?.focus();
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
        if (!HoverEnabled || Event.pointerType !== "mouse" || Event.buttons || OpenPanel) return;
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
            }, 450);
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
            })),
        ...Filters.Areas.map(Area => ({ Value: Area, Label: Area, Kind: "Area" }))
    ];

    // Estrutura //

    return (
        <div className={"EduExplore" + (Dark ? " Dark" : "")}>
            <CatalogHeader Account={Account} Open={OpenPanel === "Filters" ? null : OpenPanel} Toggle={TogglePanel} Close={() => {
                document.querySelector<HTMLButtonElement>(OpenPanel === "Notifications" ? ".NotificationsButton" : ".SettingsButton")?.focus();
                SetOpenPanel(null);
            }}
                View={View} Theme={Theme} SetView={SetView} SetTheme={ChangeTheme}
                HoverEnabled={HoverEnabled} Span={Span} SetHoverEnabled={ChangeHover} SetSpan={ChangeSpan} />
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
                        <input ref={SearchInput} type="search" id="SearchText" name="SearchText" placeholder="Pesquisar Extras..." aria-label="Pesquisar Extras"
                            value={Filters.Search} onChange={Event => ChangeFilters({ Search: Event.target.value })} />
                        {Filters.Search && <button type="button" className="SearchClear" aria-label="Limpar pesquisa" data-tooltip="Limpar pesquisa"
                            onClick={() => { ChangeFilters({ Search: "" }); SearchInput.current?.focus(); }}><Icon Name="x" /></button>}
                    </div>

                    {/* Filtros ativos */}

                    <div className="ActiveInterestTags" hidden={Tags.length === 0}>
                        {Tags.map(Tag => <button key={Tag.Kind + ":" + Tag.Value} type="button" className={"ActiveInterestTag" + (Tag.Kind === "Area" ? " ActiveAreaTag" : "")} aria-label={"Remover filtro: " + Tag.Label} data-tooltip={"Remover filtro: " + Tag.Label} onClick={() => ChangeFilters(
                            Tag.Kind === "Institute"
                                ? { Institute: "" }
                                : Tag.Kind === "Area" ? { Areas: Filters.Areas.filter(Area => Area !== Tag.Value) }
                                    : { Interests: Filters.Interests.filter(Interest => Interest !== Tag.Value) }
                        )}>
                            {Tag.Label}<Icon Name="x" />
                        </button>)}
                    </div>

                    {/* Resultados */}

                    <div className="SearchVariable" aria-live="polite">{Matching.length} {Matching.length === 1 ? "Extra encontrada" : "Extras encontradas"}</div>

                    {/* Cards */}

                    <div className={"Cards" + (View === "List" ? " List" : "")} style={{ "--RequestedPreviewColumns": Span === "All" ? "var(--GridColumns)" : Number(Span) } as CSSProperties}>
                        {Matching.map((Extra, Index) => <CatalogCard key={Extra.Id} Extra={Extra} Index={Index} ActiveAreas={Filters.Areas} ToggleArea={ToggleArea} Open={Preview?.Id === Extra.Id} AnotherOpen={!!Preview && Preview.Id !== Extra.Id}
                            Toggle={() => TogglePreview(Extra.Id)}
                            Hover={Event => HoverCard(Extra.Id, Event)} Leave={() => LeaveCard(Extra.Id)}
                            Enter={() => clearTimeout(CloseTimer.current)}
                            Pin={() => { if (PreviewRef.current?.Id === Extra.Id && PreviewRef.current.Hover) UpdatePreview({ Id: Extra.Id, Hover: false }); }}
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
