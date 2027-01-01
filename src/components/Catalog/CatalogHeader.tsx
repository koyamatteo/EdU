/* eslint-disable @next/next/no-img-element */

import { HeaderAccount, AccountSettingsPanel, NotificationsPanel, type HeaderPanel } from "../Account/HeaderAccount";
import { PreviewSpanOptions, type PreviewSpan } from "@/features/extras/catalogPreferences";
import type { AccountView } from "@/features/accounts/validation";

// Tipos //

export type ViewMode = "Grid" | "List";
export type ThemeMode = "Light" | "Dark" | "Auto";

// Ícones //

export function Icon({ Name, ClassName }: { Name: string; ClassName?: string }) {
    return <img className={ClassName} src={`/Images/Icons/${Name}.svg`} alt="" />;
}

// Cabeçalho //

type Props = {
    Account: AccountView | null;
    Open: HeaderPanel | null; Toggle: (Panel: HeaderPanel) => void; Close: () => void;
    View: ViewMode; Theme: ThemeMode; HoverEnabled: boolean; Span: PreviewSpan;
    SetHoverEnabled: (Enabled: boolean) => void; SetSpan: (Span: PreviewSpan) => void;
    SetView: (View: ViewMode) => void; SetTheme: (Theme: ThemeMode) => void;
};

export default function CatalogHeader({ Account, Open, Toggle, Close, View, Theme, SetView, SetTheme, HoverEnabled, Span, SetHoverEnabled, SetSpan }: Props) {
    // Configurações - Opções //

    const Views = [{ Value: "Grid", Label: "Grade", Icon: "layout-grid" }, { Value: "List", Label: "Lista", Icon: "list" }] as const;
    const Themes = [{ Value: "Light", Label: "Claro", Icon: "sun" }, { Value: "Dark", Label: "Escuro", Icon: "moon" }, { Value: "Auto", Label: "Auto", Icon: "monitor" }] as const;

    // Estrutura //

    return (
        <header className="SiteHeader" id="Inicio">
            <h1>EdU</h1>

            {/* Navegação */}

            <nav className="SiteNav" aria-label="Navegação principal">
                <a href="#Inicio">Início</a>
                <a href="#Catalogo" className="Active" aria-current="page">Explorar</a>
                <a aria-disabled="true">Sobre</a>
            </nav>

            {/* Conta e configurações */}

            <HeaderAccount Account={Account} Next="/explorar" Open={Open} Toggle={Toggle} />
            <AccountSettingsPanel Account={Account} Next="/explorar" Open={Open === "Settings"} Close={Close}>
                <fieldset>
                    <legend>Visualização</legend>
                    <div className="SettingsOptions">
                        {Views.map(Option => <label key={Option.Value}>
                            <input type="radio" name="View" value={Option.Value} checked={View === Option.Value} onChange={() => SetView(Option.Value)} />
                            <Icon Name={Option.Icon} />{Option.Label}
                        </label>)}
                    </div>
                </fieldset>
                <fieldset className="PreviewPreferences">
                    <legend>Expansão dos cards</legend>
                    <label className="HoverPreference">
                        <span>Abrir ao passar o mouse</span>
                        <input type="checkbox" checked={HoverEnabled} onChange={Event => SetHoverEnabled(Event.target.checked)} />
                    </label>
                    {View === "Grid" && <div className="PreviewWidth">
                        <span id="PreviewWidthLabel">Largura</span>
                        <div className="PreviewWidthOptions" role="radiogroup" aria-labelledby="PreviewWidthLabel">
                            {PreviewSpanOptions.map(Option => <label key={Option}>
                                <input type="radio" name="PreviewSpan" value={Option} checked={Span === Option} onChange={() => SetSpan(Option)}
                                    aria-label={Option === "All" ? "Todas as colunas" : Option + (Option === "1" ? " coluna" : " colunas")} />
                                {Option === "All" ? "Todas" : Option}
                            </label>)}
                        </div>
                    </div>}
                </fieldset>
                <fieldset>
                    <legend>Tema</legend>
                    <div className="SettingsOptions ThemeOptions">
                        {Themes.map(Option => <label key={Option.Value}>
                            <input type="radio" name="Theme" value={Option.Value} checked={Theme === Option.Value} onChange={() => SetTheme(Option.Value)} />
                            <Icon Name={Option.Icon} />{Option.Label}
                        </label>)}
                    </div>
                </fieldset>
                <div className="SettingsLanguage"><span>Idioma</span><span>Português (BR)</span></div>
                <button type="button" className="ResetSettings" onClick={() => { SetView("Grid"); SetTheme("Auto"); SetHoverEnabled(true); SetSpan("All"); }}>Restaurar padrão</button>
            </AccountSettingsPanel>
            <NotificationsPanel Account={Account} Open={Open === "Notifications"} Close={Close} />
        </header>
    );
}
