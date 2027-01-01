"use client";

// Dependências //

import { useEffect, useRef } from "react";

// Tooltip compartilhado — um único elemento fora dos contêineres com overflow.
// Os rótulos acessíveis permanecem nos controles, sem depender do tooltip.

const Selector = "[data-tooltip]";
const Margin = 8;
const Gap = 7;
const HoverDelay = 380;

function AnchorFrom(Target: EventTarget | null): HTMLElement | null {
    if (!(Target instanceof Element)) return null;
    const Anchor = Target.closest<HTMLElement>(Selector);
    if (!Anchor?.dataset.tooltip || Anchor.matches(":disabled") || Anchor.closest("[hidden], [inert]")) return null;
    // Ações com rótulo visível no desktop só precisam da dica na versão compacta.
    if (Anchor.hasAttribute("data-tooltip-compact") && !window.matchMedia("(max-width: 640px)").matches) return null;
    return Anchor;
}

function IsVisible(Anchor: HTMLElement) {
    if (!Anchor.getClientRects().length) return false;
    const Bounds = Anchor.getBoundingClientRect();
    let Left = 0, Top = 0, Right = document.documentElement.clientWidth, Bottom = document.documentElement.clientHeight;
    for (let Parent = Anchor.parentElement; Parent && Parent !== document.body; Parent = Parent.parentElement) {
        const Style = getComputedStyle(Parent);
        const Clip = Parent.getBoundingClientRect();
        if (/^(auto|scroll|hidden|clip)$/.test(Style.overflowX)) { Left = Math.max(Left, Clip.left); Right = Math.min(Right, Clip.right); }
        if (/^(auto|scroll|hidden|clip)$/.test(Style.overflowY)) { Top = Math.max(Top, Clip.top); Bottom = Math.min(Bottom, Clip.bottom); }
    }
    return Bounds.right > Left && Bounds.left < Right && Bounds.bottom > Top && Bounds.top < Bottom;
}

function Position(Bubble: HTMLElement, Anchor: HTMLElement) {
    const Bounds = Anchor.getBoundingClientRect();
    const Size = Bubble.getBoundingClientRect();
    const Width = document.documentElement.clientWidth;
    const Height = document.documentElement.clientHeight;
    const Clamp = (Value: number, Limit: number) => Math.max(Margin, Math.min(Value, Limit - Margin));
    const Below = Height - Bounds.bottom - Gap - Margin;
    const Above = Bounds.top - Gap - Margin;
    let Left = Bounds.left + (Bounds.width - Size.width) / 2;
    let Top = Bounds.bottom + Gap;

    // As siglas do seletor de institutos usam a lateral, sem encobrir outras opções.
    if (Anchor.dataset.tooltipPlacement === "right" && Bounds.right + Gap + Size.width + Margin <= Width) {
        Left = Bounds.right + Gap;
        Top = Bounds.top + (Bounds.height - Size.height) / 2;
    } else if ((Anchor.dataset.tooltipPlacement === "top" && Above >= Size.height) || (Below < Size.height && Above > Below)) {
        Top = Bounds.top - Gap - Size.height;
    }

    Bubble.style.left = Clamp(Left, Width - Size.width) + "px";
    Bubble.style.top = Clamp(Top, Height - Size.height) + "px";
}

export default function EduTooltip() {
    const Bubble = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const Current = Bubble.current;
        if (!Current) return;
        const Element: HTMLDivElement = Current;

        let Active: HTMLElement | null = null;
        let ShowTimer: ReturnType<typeof setTimeout> | undefined;
        let HideTimer: ReturnType<typeof setTimeout> | undefined;

        function Hide() {
            clearTimeout(ShowTimer);
            clearTimeout(HideTimer);
            Active = null;
            Element.hidden = true;
        }

        function Reveal(Anchor: HTMLElement, Delay: number) {
            clearTimeout(HideTimer);
            if (Active === Anchor) return;
            Hide();
            Active = Anchor;
            ShowTimer = setTimeout(() => {
                if (Active !== Anchor || !Anchor.isConnected || AnchorFrom(Anchor) !== Anchor ||
                    !IsVisible(Anchor)) { Hide(); return; }
                Element.textContent = Anchor.dataset.tooltip ?? "";
                Element.classList.toggle("Dark", !!Anchor.closest(".Dark"));
                Element.hidden = false;
                Position(Element, Anchor);
            }, Delay);
        }

        function Leave() {
            clearTimeout(ShowTimer);
            clearTimeout(HideTimer);
            if (Element.hidden) { Hide(); return; }
            // Permite alcançar a própria dica, sem fazê-la desaparecer no pequeno intervalo.
            HideTimer = setTimeout(Hide, 180);
        }

        function PointerOver(Event: PointerEvent) {
            if (Event.pointerType === "touch") return;
            const Target = Event.target;
            if (Target instanceof Node && Element.contains(Target)) {
                clearTimeout(HideTimer);
                return;
            }
            const Anchor = AnchorFrom(Target);
            if (Anchor) Reveal(Anchor, HoverDelay);
        }

        function PointerOut(Event: PointerEvent) {
            if (Event.pointerType === "touch") return;
            const FromBubble = Event.target instanceof Node && Element.contains(Event.target);
            if (!Active || (!FromBubble && AnchorFrom(Event.target) !== Active)) return;
            if (Event.relatedTarget instanceof Node &&
                (Active.contains(Event.relatedTarget) || Element.contains(Event.relatedTarget))) return;
            if (Active.matches(":focus-visible")) return;
            Leave();
        }

        function FocusIn(Event: FocusEvent) {
            const Anchor = AnchorFrom(Event.target);
            if (Anchor?.matches(":focus-visible")) Reveal(Anchor, 120);
            else if (Active && Anchor !== Active) Hide();
        }

        function FocusOut(Event: FocusEvent) {
            if (Active && Active.contains(Event.target as Node) &&
                !(Event.relatedTarget instanceof Node && Active.contains(Event.relatedTarget)) &&
                !Active.matches(":hover")) Hide();
        }

        function Scroll() {
            // A rolagem automática durante a navegação por setas/Tab não deve apagar
            // a dica do controle que acabou de receber foco.
            if (Active?.matches(":focus-visible") && IsVisible(Active)) {
                if (!Element.hidden) Position(Element, Active);
                return;
            }
            Hide();
        }

        function KeyDown(Event: KeyboardEvent) {
            // Não interfere no tratamento de Escape pelos painéis e pela prévia.
            if (Event.key === "Escape" || Event.key === "Enter" || Event.key === " ") Hide();
        }

        // Oculta dicas de elementos desmontados, desabilitados ou tornados inert.
        const Observer = new MutationObserver(() => {
            if (Active && (!Active.isConnected || AnchorFrom(Active) !== Active || !Active.getClientRects().length)) Hide();
        });
        Observer.observe(document.body, {
            subtree: true, childList: true, attributes: true,
            attributeFilter: ["hidden", "inert", "disabled", "data-tooltip"]
        });

        document.addEventListener("pointerover", PointerOver);
        document.addEventListener("pointerout", PointerOut);
        document.addEventListener("pointerdown", Hide, true);
        document.addEventListener("focusin", FocusIn);
        document.addEventListener("focusout", FocusOut);
        document.addEventListener("keydown", KeyDown, true);
        document.addEventListener("scroll", Scroll, true);
        window.addEventListener("resize", Hide);
        window.addEventListener("blur", Hide);
        window.addEventListener("pagehide", Hide);

        return () => {
            Observer.disconnect();
            document.removeEventListener("pointerover", PointerOver);
            document.removeEventListener("pointerout", PointerOut);
            document.removeEventListener("pointerdown", Hide, true);
            document.removeEventListener("focusin", FocusIn);
            document.removeEventListener("focusout", FocusOut);
            document.removeEventListener("keydown", KeyDown, true);
            document.removeEventListener("scroll", Scroll, true);
            window.removeEventListener("resize", Hide);
            window.removeEventListener("blur", Hide);
            window.removeEventListener("pagehide", Hide);
            Hide();
        };
    }, []);

    return <div ref={Bubble} className="EduTooltip" aria-hidden="true" hidden />;
}
