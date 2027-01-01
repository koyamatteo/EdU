// Dependências //

import type { RefObject } from "react";
import { HeaderAccount, AccountSettingsPanel, NotificationsPanel, type HeaderPanel } from "../Account/HeaderAccount";
import type { AccountView } from "@/features/accounts/validation";
import { ProfileIcon } from "./ProfileUI";
import type { ThemeMode } from "../Catalog/CatalogHeader";

// Configurações //

export type TextSize = "Default" | "Large";

type Props = {
    Account: AccountView | null; Next: string;
    Open: HeaderPanel | null; Toggle: (Panel: HeaderPanel) => void; Close: () => void;
    Theme: ThemeMode; Size: TextSize;
    OnTheme: (Theme: ThemeMode) => void; OnSize: (Size: TextSize) => void;
    About: () => void; ButtonRef: RefObject<HTMLButtonElement | null>; PanelRef: RefObject<HTMLDivElement | null>;
    NotificationButtonRef: RefObject<HTMLButtonElement | null>; NotificationPanelRef: RefObject<HTMLDivElement | null>;
};

const CatalogURL = "/explorar";

const Themes = [
    ["Light", "Claro", "sun"],
    ["Dark", "Escuro", "moon"],
    ["Auto", "Auto", "monitor"]
] as const;

// Cabeçalho //

export default function ProfileHeader({ Account, Next, Open, Toggle, Close, Theme, Size, OnTheme, OnSize, About, ButtonRef, PanelRef, NotificationButtonRef, NotificationPanelRef }: Props) {
    return (
        <header className="SiteHeader">
            <div className="HeaderContent">
                <a className="Wordmark" href={CatalogURL + "#Inicio"} aria-label="EdU, início">EdU</a>
                <nav className="SiteNav" aria-label="Navegação principal">
                    <a href={CatalogURL + "#Inicio"}>Início</a>
                    <a href={CatalogURL + "#Catalogo"} aria-current="true">Explorar</a>
                    <button id="AboutButton" type="button" onClick={About}>Sobre</button>
                </nav>
                <HeaderAccount Account={Account} Next={Next} Open={Open} Toggle={Toggle} ButtonRef={ButtonRef} NotificationButtonRef={NotificationButtonRef} />

                {/* Configurações */}

                <AccountSettingsPanel Account={Account} Next={Next} Open={Open === "Settings"} Close={Close} PanelRef={PanelRef}>
                    <fieldset>
                        <legend>Tamanho do texto</legend>
                        <div className="SettingsOptions">
                            <label><input type="radio" name="TextSize" value="Default" checked={Size === "Default"} onChange={() => OnSize("Default")} /><span aria-hidden="true">A</span> Padrão</label>
                            <label><input type="radio" name="TextSize" value="Large" checked={Size === "Large"} onChange={() => OnSize("Large")} /><span aria-hidden="true">A</span> Ampliado</label>
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend>Tema</legend>
                        <div className="SettingsOptions ThemeOptions">
                            {Themes.map(([Value, Label, Icon]) => <label key={Value}>
                                <input type="radio" name="Theme" value={Value} checked={Theme === Value} onChange={() => OnTheme(Value)} /><ProfileIcon Name={Icon} ClassName="" />{Label}
                            </label>)}
                        </div>
                    </fieldset>
                    <div className="SettingsLanguage"><span>Idioma</span><span>Português (BR)</span></div>
                    <button className="ResetSettings" type="button" onClick={() => { OnTheme("Auto"); OnSize("Default"); }}>Restaurar padrão</button>
                </AccountSettingsPanel>
                <NotificationsPanel Account={Account} Open={Open === "Notifications"} Close={Close} PanelRef={NotificationPanelRef} />
            </div>
        </header>
    );
}
