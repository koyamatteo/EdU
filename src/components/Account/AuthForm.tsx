"use client";

/* eslint-disable @next/next/no-img-element */

// Dependências //

import { useActionState, useState } from "react";
import { ConfirmEmail, RecoverPassword, ResetPassword, SignIn, SignUp } from "@/features/accounts/actions";
import { GetAuthPageURL, type AuthState } from "@/features/accounts/validation";

// Senhas //

function PasswordField({ Name, Label, AutoComplete, MinLength }: {
    Name: "Password" | "ConfirmPassword"; Label: string; AutoComplete: "current-password" | "new-password"; MinLength: number;
}) {
    const [Visible, SetVisible] = useState(false);
    const Id = "Auth" + Name;
    const Description = Name === "ConfirmPassword" ? "confirmação de senha" : "senha";
    return <div className="AuthPasswordField">
        <label htmlFor={Id}>{Label}</label>
        <div className="AuthPasswordInput">
            <input id={Id} type={Visible ? "text" : "password"} name={Name} autoComplete={AutoComplete} minLength={MinLength} maxLength={128} required />
            <button type="button" className="AuthPasswordToggle" aria-label={(Visible ? "Ocultar " : "Mostrar ") + Description}
                data-tooltip={(Visible ? "Ocultar " : "Mostrar ") + Description}
                aria-controls={Id} onClick={() => SetVisible(Current => !Current)}>
                <img src={Visible ? "/Images/Icons/eye-off.svg" : "/Images/Icons/eye.svg"} alt="" />
            </button>
        </div>
    </div>;
}

// Formulários //

export type AuthMode = "login" | "register" | "recover" | "reset" | "confirm";

const Actions = {
    login: SignIn, register: SignUp, recover: RecoverPassword, reset: ResetPassword, confirm: ConfirmEmail
};
const Labels = {
    login: "Entrar", register: "Criar conta", recover: "Enviar link", reset: "Redefinir senha", confirm: "Continuar"
};
const InitialState: AuthState = { Message: "" };

type Props = { Mode: AuthMode; Enabled: boolean; Next: string; Token?: string; ConfirmType?: "email" | "recovery" };

export default function AuthForm({ Mode, Enabled, Next, Token, ConfirmType }: Props) {
    const [State, Action, Pending] = useActionState(Actions[Mode], InitialState);
    const Disabled = !Enabled || Pending || State.Success;

    return <>
        {!Enabled && <p className="AuthNotice" role="status">A autenticação ainda não está disponível neste ambiente.</p>}
        <form className="AuthForm" action={Action}>
            <input type="hidden" name="Next" value={Next} />
            {Mode === "confirm" && <>
                <input type="hidden" name="Token" value={Token ?? ""} />
                <input type="hidden" name="Type" value={ConfirmType ?? ""} />
            </>}
            <fieldset disabled={Disabled}>
                {Mode === "register" && <label>Nome<input name="Name" autoComplete="name" placeholder="Seu nome" maxLength={100} required /></label>}
                {(Mode === "login" || Mode === "register" || Mode === "recover") &&
                    <label>E-mail<input type="email" name="Email" autoComplete="email" placeholder="nome@exemplo.com" maxLength={254} required /></label>}
                {(Mode === "login" || Mode === "register" || Mode === "reset") &&
                    <PasswordField Name="Password" Label={Mode === "reset" ? "Nova senha" : "Senha"} AutoComplete={Mode === "login" ? "current-password" : "new-password"} MinLength={Mode === "login" ? 1 : 8} />}
                {(Mode === "register" || Mode === "reset") && <PasswordField Name="ConfirmPassword" Label="Confirmar senha" AutoComplete="new-password" MinLength={8} />}
                {Mode === "login" && <a className="AuthSmallLink" href={GetAuthPageURL("/recuperar-senha", Next)}>Esqueci minha senha</a>}
                {State.Message && <p className={"AuthNotice" + (State.Success ? " Success" : " Error")} role="status">{State.Message}</p>}
                <button className="AuthPrimary" type="submit" disabled={Disabled}>{Pending ? "Aguarde..." : Labels[Mode]}</button>
            </fieldset>
        </form>
        <div className="AuthAlternative">
            {Mode === "login" ? <>Ainda não tem conta? <a href={GetAuthPageURL("/cadastro", Next)}>Criar conta</a></>
                : <a href={GetAuthPageURL("/entrar", Next)}>Voltar para entrar</a>}
        </div>
    </>;
}
