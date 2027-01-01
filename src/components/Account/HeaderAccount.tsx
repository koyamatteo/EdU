"use client";

/* eslint-disable @next/next/no-img-element */

// Dependências //

import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { GetAuthPageURL, type AccountView } from "@/features/accounts/validation";
import { SignOut } from "@/features/accounts/actions";

// Conta - Cabeçalho //

export type HeaderPanel = "Settings" | "Notifications";

type Props = {
    Account: AccountView | null; Next: string; Open: HeaderPanel | null; Toggle: (Panel: HeaderPanel) => void;
    ButtonRef?: RefObject<HTMLButtonElement | null>; NotificationButtonRef?: RefObject<HTMLButtonElement | null>;
};

function AccountAvatar({ Name }: { Name: string }) {
    const Initials = Name.trim().split(/\s+/).slice(0, 2).map(Word => Array.from(Word)[0]).join("").toUpperCase();
    return <span className="AccountAvatar" aria-hidden="true">{Initials}</span>;
}

export function HeaderAccount({ Account, Next, Open, Toggle, ButtonRef, NotificationButtonRef }: Props) {
    return <div className="HeaderActions">
        {Account
            ? <button ref={NotificationButtonRef} className="HeaderAction NotificationsButton" type="button" aria-label="Notificações" data-tooltip={Open === "Notifications" ? undefined : "Notificações"}
                aria-expanded={Open === "Notifications"} aria-controls="NotificationsPopUp" onClick={() => Toggle("Notifications")}>
                <img src="/Images/Icons/bell.svg" alt="" />
            </button>
            : <a className="HeaderAction HeaderSignIn" href={GetAuthPageURL("/entrar", Next)} aria-label="Entrar" data-tooltip="Entrar">
                <img src="/Images/Icons/user-round.svg" alt="" />
            </a>}
        <button ref={ButtonRef} type="button" className={"HeaderAction SettingsButton" + (Account ? " HeaderAccountButton" : "")}
            aria-label={Account ? "Conta e configurações" : "Configurações"} data-tooltip={Open === "Settings" ? undefined : Account ? "Conta e configurações" : "Configurações"}
            aria-expanded={Open === "Settings"} aria-controls="SettingsPopUp" onClick={() => Toggle("Settings")}>
            {Account ? <AccountAvatar Name={Account.Name} /> : <img className="SettingsIcon" src="/Images/Icons/settings.svg" alt="" />}
        </button>
    </div>;
}

// Conta - Menu //

function SettingsMenu({ Account, Next, Close, children }: {
    Account: AccountView | null; Next: string; Close: () => void; children: ReactNode;
}) {
    const [Preferences, SetPreferences] = useState(!Account);
    const OpenSettings = useRef<HTMLButtonElement>(null);
    const Back = useRef<HTMLButtonElement>(null);
    const Changed = useRef(false);
    useLayoutEffect(() => {
        if (!Changed.current) return;
        (Preferences ? Back : OpenSettings).current?.focus({ preventScroll: true });
    }, [Preferences]);

    const CloseButton = <button type="button" className="CloseSettings" aria-label="Fechar configurações" data-tooltip="Fechar configurações" onClick={Close}><img src="/Images/Icons/x.svg" alt="" /></button>;
    if (!Preferences && Account) return <>
        <div className="SettingsHeader AccountIdentity">
            <AccountAvatar Name={Account.Name} /><strong>{Account.Name}</strong>{CloseButton}
        </div>
        <button ref={OpenSettings} type="button" className="AccountMenuRow" onClick={() => { Changed.current = true; SetPreferences(true); }}>
            <img src="/Images/Icons/settings.svg" alt="" />Configurações<span className="AccountMenuChevron" aria-hidden="true">›</span>
        </button>
        <div className="AccountMenu">
            <form action={SignOut}><input type="hidden" name="Next" value={Next} /><button className="AccountSignOut" type="submit"><img src="/Images/Icons/log-out.svg" alt="" />Sair da conta</button></form>
        </div>
    </>;

    return <>
        <div className="SettingsHeader">
            {Account && <button ref={Back} type="button" className="SettingsBack" aria-label="Voltar à conta" data-tooltip="Voltar à conta" onClick={() => { Changed.current = true; SetPreferences(false); }}><img src="/Images/Icons/arrow-left.svg" alt="" /></button>}
            <h2>Configurações</h2>{CloseButton}
        </div>
        {children}
    </>;
}

// Menu compartilhado entre catálogo e perfil. Reabrir sempre começa no primeiro nível.
export function AccountSettingsPanel({ Account, Next, Open, Close, PanelRef, children }: {
    Account: AccountView | null; Next: string; Open: boolean; Close: () => void;
    PanelRef?: RefObject<HTMLDivElement | null>; children: ReactNode;
}) {
    return <div ref={PanelRef} id="SettingsPopUp" className="SettingsPopUp AccountSettingsPanel" role="region"
        aria-label={Account ? "Conta e configurações" : "Configurações"} hidden={!Open}>
        {Open && <SettingsMenu Account={Account} Next={Next} Close={Close}>{children}</SettingsMenu>}
    </div>;
}

// Notificações //

export function NotificationsPanel({ Account, Open, Close, PanelRef }: {
    Account: AccountView | null; Open: boolean; Close: () => void; PanelRef?: RefObject<HTMLDivElement | null>;
}) {
    if (!Account) return null;
    return <div ref={PanelRef} className="SettingsPopUp NotificationsPopUp" id="NotificationsPopUp" aria-label="Notificações" role="region" hidden={!Open}>
        <div className="SettingsHeader">
            <h2>Notificações</h2>
            <button type="button" className="CloseSettings" aria-label="Fechar notificações" data-tooltip="Fechar notificações" onClick={Close}><img src="/Images/Icons/x.svg" alt="" /></button>
        </div>
        <p className="NotificationsEmpty">Nenhuma notificação por enquanto.</p>
    </div>;
}
