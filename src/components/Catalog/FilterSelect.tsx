// Dependências //

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { NormalizeText } from "@/features/extras/search";
import { Icon } from "./CatalogHeader";

// Seletor — lista própria, sem depender da aparência do sistema operacional //

type Option = { Value: string; Label: string; SearchText?: string };

type Props = {
    Id: string; Label: string; Value: string; Options: Option[];
    Change: (Value: string) => void; Searchable?: boolean;
};

export default function FilterSelect({ Id, Label, Value, Options, Change, Searchable = false }: Props) {
    const [Open, SetOpen] = useState(false);
    const [Query, SetQuery] = useState("");
    const [Focused, SetFocused] = useState(Value);
    const [Placement, SetPlacement] = useState({ Above: false, Height: 320 });
    const Root = useRef<HTMLDivElement>(null);
    const Trigger = useRef<HTMLButtonElement>(null);
    const Search = useRef<HTMLInputElement>(null);
    const List = useRef<HTMLDivElement>(null);
    const Terms = NormalizeText(Query).split(/\s+/).filter(Boolean);
    const Visible = Options.filter(Option => Terms.every(Term =>
        NormalizeText([Option.Label, Option.SearchText].join(" ")).includes(Term)
    ));
    const FocusedOption = Visible.some(Option => Option.Value === Focused) ? Focused : Visible[0]?.Value;

    function Close(ReturnFocus = false) {
        SetOpen(false);
        SetQuery("");
        if (ReturnFocus) Trigger.current?.focus({ preventScroll: true });
    }

    function Show() {
        // O seletor da barra lateral flutua para o lado com mais espaço.
        // Dentro do painel de filtros a lista curta permanece no próprio fluxo.
        if (!Searchable && Trigger.current) {
            const Bounds = Trigger.current.getBoundingClientRect();
            const Sidebar = Root.current?.closest(".SideBar");
            const Clip = Sidebar && getComputedStyle(Sidebar).overflowY !== "visible" ? Sidebar.getBoundingClientRect() : null;
            const Above = Bounds.top - Math.max(0, Clip?.top ?? 0);
            const Below = Math.min(window.innerHeight, Clip?.bottom ?? window.innerHeight) - Bounds.bottom;
            const OpenAbove = Below < 330 && Above > Below;
            SetPlacement({ Above: OpenAbove, Height: Math.max(64, Math.min(320, (OpenAbove ? Above : Below) - 18)) });
        }
        SetQuery("");
        SetFocused(Value);
        SetOpen(true);
    }

    function Choose(Next: string) {
        Change(Next);
        Close(true);
    }

    function FocusOption(Index: number) {
        const Items = List.current?.querySelectorAll<HTMLButtonElement>('[role="option"]');
        if (!Items?.length) return;
        const Item = Items[Math.max(0, Math.min(Items.length - 1, Index))];
        Item.focus();
    }

    useLayoutEffect(() => {
        if (!Open) return;
        if (Searchable) Search.current?.focus();
        else List.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    }, [Open, Searchable]);

    useEffect(() => {
        if (!Open) return;
        function Outside(Event: PointerEvent) {
            if (Root.current && !Event.composedPath().includes(Root.current)) {
                SetOpen(false);
                SetQuery("");
            }
        }
        document.addEventListener("pointerdown", Outside);
        return () => document.removeEventListener("pointerdown", Outside);
    }, [Open]);

    // Navegação por teclado: setas, Home/End, Escape; Enter/Espaço nativos nos botões.
    function Navigate(Event: KeyboardEvent<HTMLDivElement>) {
        if (Event.key === "Escape" && Open) {
            Event.preventDefault();
            Event.stopPropagation();
            Close(true);
            return;
        }
        const InSearch = Event.target === Search.current;
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(Event.key) ||
            (InSearch && ["Home", "End"].includes(Event.key))) return;
        Event.preventDefault();
        if (!Open) { Show(); return; }
        if (Event.key === "Home") { FocusOption(0); return; }
        if (Event.key === "End") { FocusOption(Visible.length - 1); return; }
        if (InSearch) { FocusOption(Event.key === "ArrowDown" ? 0 : Visible.length - 1); return; }
        const Index = Visible.findIndex(Option => Option.Value === FocusedOption);
        FocusOption(Index + (Event.key === "ArrowDown" ? 1 : -1));
    }

    return (
        <div className="FilterSelect" ref={Root} onKeyDown={Navigate} onBlur={Event => {
            if (Event.relatedTarget instanceof Node && !Event.currentTarget.contains(Event.relatedTarget)) Close();
        }}>
            <button className="FilterSelectTrigger" id={Id} type="button" ref={Trigger}
                aria-label={Label} aria-describedby={Id + "-value"} aria-haspopup="listbox" aria-expanded={Open}
                aria-controls={Open ? Id + "-options" : undefined} onClick={() => Open ? Close() : Show()}>
                <span id={Id + "-value"}>{Options.find(Option => Option.Value === Value)?.Label ?? "Todos"}</span>
                <Icon Name="chevron-down" />
            </button>
            {Open && <div className={"FilterSelectMenu" + (!Searchable ? " Floating" + (Placement.Above ? " Above" : "") : "")}
                style={!Searchable ? { "--FilterSelectHeight": Placement.Height + "px" } as CSSProperties : undefined}>
                {Searchable && <div className="FilterSelectSearch">
                    <Icon Name="search" />
                    <input ref={Search} type="search" aria-label={"Pesquisar " + Label.toLowerCase()} placeholder="Pesquisar..." value={Query}
                        onChange={Event => SetQuery(Event.target.value)} onKeyDown={Event => {
                            if (Event.key === "Enter" && Visible.length === 1) {
                                Event.preventDefault();
                                Choose(Visible[0].Value);
                            }
                        }} />
                    {Query && <button className="SearchClear" type="button" aria-label="Limpar pesquisa de institutos" data-tooltip="Limpar pesquisa"
                        onClick={() => { SetQuery(""); Search.current?.focus(); }}><Icon Name="x" /></button>}
                </div>}
                <div className="FilterSelectOptions" id={Id + "-options"} role="listbox" aria-label={Label} ref={List}>
                    {Visible.map(Option => <button key={Option.Value} type="button" role="option" aria-selected={Option.Value === Value}
                        aria-label={Option.SearchText ? Option.Label + " — " + Option.SearchText : Option.Label}
                        data-tooltip={Option.SearchText} data-tooltip-placement="right" tabIndex={FocusedOption === Option.Value ? 0 : -1}
                        onFocus={() => SetFocused(Option.Value)} onClick={() => Choose(Option.Value)}>
                        <span>{Option.Label}</span>
                        {Option.Value === Value && <span className="FilterSelectCheck" aria-hidden="true" />}
                    </button>)}
                </div>
                {Visible.length === 0 && <p className="FilterSelectEmpty" role="status">Nenhuma opção encontrada.</p>}
            </div>}
        </div>
    );
}
