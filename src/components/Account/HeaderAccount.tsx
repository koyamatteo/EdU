"use client";

/* eslint-disable @next/next/no-img-element */

// Dependências //

import type { RefObject } from "react";
import { GetAuthPageURL, type AccountView } from "@/features/accounts/validation";
import { SignOut } from "@/features/accounts/actions";

// Conta - Cabeçalho //

type Props = {
    Account: AccountView | null; Next: string; Open: boolean; Toggle: () => void;
    ButtonRef?: RefObject<HTMLButtonElement | null>;
};

export function HeaderAccount({ Account, Next, Open, Toggle, ButtonRef }: Props) {
    const Initials = Account?.Name.trim().split(/\s+/).slice(0, 2).map(Word => Array.from(Word)[0]).join("").toUpperCase();
    return <>
        {!Account && <a className="HeaderSignIn" href={GetAuthPageURL("/entrar", Next)}>
            <img src="/Images/Icons/user-round.svg" alt="" /><span>Entrar</span>
        </a>}
        <button ref={ButtonRef} type="button" className={"SettingsButton" + (Account ? " HeaderAccountButton" : "")}
            aria-label={Account ? "Conta e configurações" : "Configurações"} aria-expanded={Open} aria-controls="SettingsPopUp" onClick={Toggle}>
            {Account
                ? <><span className="AccountAvatar" aria-hidden="true">{Initials}</span><span className="AccountName">{Account.Name}</span><img className="AccountChevron" src="/Images/Icons/chevron-down.svg" alt="" /></>
                : <img className="SettingsIcon" src="/Images/Icons/settings.svg" alt="" />}
        </button>
    </>;
}

// Conta - Menu //

export function AccountMenu({ Account, Next }: { Account: AccountView | null; Next: string }) {
    if (!Account) return null;
    return <div className="AccountMenu">
        <form action={SignOut}><input type="hidden" name="Next" value={Next} /><button className="AccountSignOut" type="submit">Sair da conta</button></form>
    </div>;
}
