"use client";

// Dependências //

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import type { AccountView } from "@/features/accounts/validation";
import type { Extra } from "@/features/extras/schema";
import { GetToday } from "@/features/extras/profile";
import type { ThemeMode } from "../Catalog/CatalogHeader";
import type { HeaderPanel } from "../Account/HeaderAccount";
import ProfileHeader, { type TextSize } from "./ProfileHeader";
import ProfileBody from "./ProfileBody";
import { ProfileIcon } from "./ProfileUI";

// Catálogo //

const CatalogURL = "/explorar";

// Preferências //

function ReadSetting<T extends string>(Key: string, Options: readonly T[], Default: T): T {
    try { return Options.find(Option => Option === localStorage.getItem(Key)) ?? Default; }
    catch { return Default; }
}

function StoreSetting(Key: string, Value: string) {
    try { localStorage.setItem(Key, Value); }
    catch { return; }
}

// Perfil //

export default function ExtraProfile({ Extra, InitialDay, Account }: { Extra: Extra; InitialDay: string; Account: AccountView | null }) {

    // Estados //

    const [Today, SetToday] = useState(InitialDay);
    const [Theme, SetTheme] = useState<ThemeMode>("Auto");
    const [Size, SetSize] = useState<TextSize>("Default");
    const [SystemDark, SetSystemDark] = useState(false);
    const [Open, SetOpen] = useState<HeaderPanel | null>(null);
    const [Saved, SetSaved] = useState(false);
    const [CanSave, SetCanSave] = useState(true);
    const [Notice, SetNotice] = useState("");
    const [Active, SetActive] = useState("");

    // Referências //

    const Button = useRef<HTMLButtonElement>(null);
    const Panel = useRef<HTMLDivElement>(null);
    const NotificationButton = useRef<HTMLButtonElement>(null);
    const NotificationPanel = useRef<HTMLDivElement>(null);
    const About = useRef<HTMLDialogElement>(null);
    const SavedKey = "EdU:Saved:" + Extra.Id;

    // Perfil - Inicialização e retorno //

    useEffect(() => {
        const System = window.matchMedia("(prefers-color-scheme: dark)");
        function ReadPreferences() {
            SetToday(GetToday());
            SetTheme(ReadSetting<ThemeMode>("EdU:Theme", ["Auto", "Dark", "Light"], "Auto"));
            SetSize(ReadSetting<TextSize>("EdU:Profile:TextSize", ["Default", "Large"], "Default"));
            SetSystemDark(System.matches);
            try {
                SetSaved(localStorage.getItem(SavedKey) === "true");
                SetCanSave(true);
            } catch { SetCanSave(false); }
        }
        const Frame = requestAnimationFrame(ReadPreferences);
        const SystemChanged = (Event: MediaQueryListEvent) => SetSystemDark(Event.matches);
        const PageShown = (Event: PageTransitionEvent) => { if (Event.persisted) { ReadPreferences(); SetOpen(null); } };
        function Visibility() { if (document.visibilityState === "visible") SetToday(GetToday()); }
        System.addEventListener("change", SystemChanged);
        window.addEventListener("pageshow", PageShown);
        document.addEventListener("visibilitychange", Visibility);
        return () => {
            cancelAnimationFrame(Frame);
            System.removeEventListener("change", SystemChanged);
            window.removeEventListener("pageshow", PageShown);
            document.removeEventListener("visibilitychange", Visibility);
        };
    }, [SavedKey]);

    // Configurações - Abertura e fechamento //

    useEffect(() => {
        if (!Open) return;
        const CurrentPanel = Open === "Notifications" ? NotificationPanel : Panel;
        const CurrentButton = Open === "Notifications" ? NotificationButton : Button;
        const Frame = requestAnimationFrame(() => {
            if (CurrentPanel.current) CurrentPanel.current.scrollTop = 0;
            CurrentPanel.current?.querySelector<HTMLButtonElement>(".CloseSettings")?.focus({ preventScroll: true });
        });
        function CloseOutside(Event: Event) {
            const Path = Event.composedPath();
            if (![CurrentPanel.current, Button.current, NotificationButton.current].some(Node => Node && Path.includes(Node))) SetOpen(null);
        }
        function Escape(Event: KeyboardEvent) {
            if (Event.key === "Escape") { SetOpen(null); CurrentButton.current?.focus(); }
        }
        document.addEventListener("click", CloseOutside);
        document.addEventListener("focusin", CloseOutside);
        document.addEventListener("keydown", Escape);
        return () => {
            cancelAnimationFrame(Frame);
            document.removeEventListener("click", CloseOutside);
            document.removeEventListener("focusin", CloseOutside);
            document.removeEventListener("keydown", Escape);
        };
    }, [Open]);

    function CloseSettings() {
        SetOpen(null);
        (Open === "Notifications" ? NotificationButton : Button).current?.focus();
    }

    // Configurações - Tema e leitura //

    function ChangeTheme(Next: ThemeMode) {
        SetTheme(Next);
        StoreSetting("EdU:Theme", Next);
    }

    function ChangeSize(Next: TextSize) {
        SetSize(Next);
        StoreSetting("EdU:Profile:TextSize", Next);
    }

    // Perfil - Ações //

    function ToggleSaved() {
        try {
            if (Saved) localStorage.removeItem(SavedKey);
            else localStorage.setItem(SavedKey, "true");
            SetSaved(!Saved);
        } catch { SetNotice("Não foi possível salvar neste navegador."); }
    }

    async function CopyLink() {
        const Address = new URL(window.location.href);
        Address.hash = "";
        Address.search = "";
        try {
            await navigator.clipboard.writeText(Address.href);
            SetNotice("Link copiado.");
        } catch { window.prompt("Copie o endereço do perfil", Address.href); }
    }

    // Perfil - Navegação //

    function BackToCatalog(Event: MouseEvent<HTMLAnchorElement>) {
        if (Event.ctrlKey || Event.metaKey || Event.shiftKey || Event.altKey || Event.button !== 0) return;
        if (!document.referrer || history.length <= 1) return;
        const Previous = new URL(document.referrer);
        if (Previous.origin === window.location.origin && Previous.pathname.replace(/\/$/, "") === "/explorar") {
            Event.preventDefault();
            history.back();
        }
    }

    function Navigate(Event: MouseEvent<HTMLAnchorElement>, Id: string, InIndex = false) {
        if (Event.ctrlKey || Event.metaKey || Event.shiftKey || Event.altKey || Event.button !== 0) return;
        const Target = document.getElementById(Id);
        if (!Target) return;
        Event.preventDefault();
        SetActive(InIndex ? Id : "");
        Target.tabIndex = -1;
        Target.focus({ preventScroll: true });
        Target.scrollIntoView();
    }

    // Aparência //

    const Dark = Theme === "Dark" || (Theme === "Auto" && SystemDark);

    return (
        <div id="Inicio" className={"EduProfile" + (Dark ? " Dark" : "") + (Size === "Large" ? " LargeText" : "")}>
            <a className="Skip" href="#Perfil" onClick={Event => Navigate(Event, "Perfil")}>Ir para o perfil</a>
            <ProfileHeader Account={Account} Next={"/extras/" + Extra.Slug} Open={Open} Toggle={Next => Open === Next ? CloseSettings() : SetOpen(Next)} Close={CloseSettings} Theme={Theme} Size={Size}
                OnTheme={ChangeTheme} OnSize={ChangeSize} About={() => About.current?.showModal()} ButtonRef={Button} PanelRef={Panel} NotificationButtonRef={NotificationButton} NotificationPanelRef={NotificationPanel} />

            {/* Ações e perfil */}

            <main className="Wrap" id="Perfil" tabIndex={-1}>
                <div className="Tools">
                    <a href={CatalogURL + "#Catalogo"} id="Back" onClick={BackToCatalog}><ProfileIcon Name="arrow-left" /> Voltar ao catálogo</a>
                    <div id="Actions">
                        <button id="Save" type="button" data-tooltip={Saved ? "Remover dos salvos" : "Salvar"} data-tooltip-compact="" aria-pressed={Saved} hidden={!CanSave} onClick={ToggleSaved}>
                            <ProfileIcon Name={Saved ? "bookmark-check" : "bookmark"} /> <span>{Saved ? "Salvo" : "Salvar"}</span>
                        </button>
                        <button id="Copy" type="button" data-tooltip="Copiar link" data-tooltip-compact="" onClick={CopyLink}><ProfileIcon Name="link-2" /> <span>Copiar link</span></button>
                    </div>
                </div>
                <p className="Notice" id="Notice" role="status">{Notice}</p>
                <ProfileBody Extra={Extra} Today={Today} Active={Active} Navigate={Navigate} />
            </main>

            {/* Sobre */}

            <dialog ref={About} id="About" aria-labelledby="AboutTitle">
                <h2 id="AboutTitle">Extras da Unicamp</h2>
                <p>O EdU é um catálogo independente de iniciativas estudantis. Consulte os canais de cada organização para confirmar horários e formas de ingresso.</p>
                <form method="dialog"><button className="Primary">Fechar</button></form>
            </dialog>
        </div>
    );
}
