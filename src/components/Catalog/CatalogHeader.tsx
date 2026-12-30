/* eslint-disable @next/next/no-img-element */

// Tipos //

export type ViewMode = "Grid" | "List";
export type ThemeMode = "Light" | "Dark" | "Auto";

// Ícones //

export function Icon({ Name, ClassName }: { Name: string; ClassName?: string }) {
    return <img className={ClassName} src={`/legacy/Images/Icons/${Name}.svg`} alt="" />;
}

// Cabeçalho //

type Props = {
    Open: boolean; Toggle: () => void; Close: () => void;
    View: ViewMode; Theme: ThemeMode;
    SetView: (View: ViewMode) => void; SetTheme: (Theme: ThemeMode) => void;
};

export default function CatalogHeader({ Open, Toggle, Close, View, Theme, SetView, SetTheme }: Props) {
    // Configurações - Opções //

    const Views = [{ Value: "Grid", Label: "Grade", Icon: "layout-grid" }, { Value: "List", Label: "Lista", Icon: "list" }] as const;
    const Themes = [{ Value: "Light", Label: "Claro", Icon: "sun" }, { Value: "Dark", Label: "Escuro", Icon: "moon" }, { Value: "Auto", Label: "Automático", Icon: "monitor" }] as const;

    // Estrutura //

    return (
        <header className="SiteHeader" id="Inicio">
            <h1>EdU</h1>

            {/* Navegação */}

            <nav className="SiteNav">
                <a href="#Inicio">Início</a>
                <a href="#Catalogo" className="Active" aria-current="page">Explorar</a>
                <a aria-disabled="true">Sobre</a>

                {/* Configurações */}

                <button type="button" className="SettingsButton" aria-label="Configurações" aria-expanded={Open} aria-controls="SettingsPopUp" onClick={Toggle}>
                    <Icon Name="settings" ClassName="SettingsIcon" />
                </button>
                <form className="SettingsPopUp" id="SettingsPopUp" hidden={!Open} onSubmit={Event => Event.preventDefault()}>
                    <div className="SettingsHeader">
                        <h2>Configurações</h2>
                        <button type="button" className="CloseSettings" aria-label="Fechar configurações" onClick={Close}><Icon Name="x" /></button>
                    </div>
                    <fieldset>
                        <legend>Visualização</legend>
                        <div className="SettingsOptions">
                            {Views.map(Option => <label key={Option.Value}>
                                <input type="radio" name="View" value={Option.Value} checked={View === Option.Value} onChange={() => SetView(Option.Value)} />
                                <Icon Name={Option.Icon} />{Option.Label}
                            </label>)}
                        </div>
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
                    <label htmlFor="Language">Idioma</label>
                    <select id="Language" disabled><option value="pt-BR">Português (BR)</option><option value="en">English</option></select>
                    <button type="button" className="ResetSettings" onClick={() => { SetView("Grid"); SetTheme("Auto"); }}>Restaurar padrão</button>
                </form>
            </nav>
        </header>
    );
}
