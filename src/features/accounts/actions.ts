"use server";

// Dependências //

import { redirect } from "next/navigation";
import { GetSessionClient } from "@/lib/supabase/auth";
import { ClearRecoveryUser, EndLocalSession, EnsureAccountProfile, GetRecoveryUser, SetRecoveryUser } from "@/lib/supabase/account";
import {
    ConfirmSchema, DisplayNameSchema, EmailSchema, GetAccountReturn, GetAuthSiteURL,
    LoginPasswordSchema, PasswordSchema, type AuthState
} from "./validation";

// Mensagens //

const Unavailable = { Message: "A autenticação ainda não está disponível neste ambiente." };
const InvalidEmail = { Message: "Informe um e-mail válido." };
const InvalidPassword = { Message: "Use uma senha de 8 a 128 caracteres." };
const MessageFailed = { Message: "Não foi possível concluir a operação. Tente novamente." };

// Entrada //

export async function SignIn(_: AuthState, Form: FormData): Promise<AuthState> {
    const Email = EmailSchema.safeParse(Form.get("Email"));
    const Password = LoginPasswordSchema.safeParse(Form.get("Password"));
    if (!Email.success || !Password.success) return { Message: "Confira o e-mail e a senha." };

    const Client = await GetSessionClient(true);
    if (!Client) return Unavailable;
    const { data, error } = await Client.auth.signInWithPassword({ email: Email.data, password: Password.data });
    if (error || !data.user || !data.session) return { Message: "Não foi possível entrar. Confira suas credenciais e a confirmação do e-mail." };
    if (!await EnsureAccountProfile(Client, data.user)) {
        await EndLocalSession(Client);
        return MessageFailed;
    }
    await ClearRecoveryUser();
    redirect(GetAccountReturn(Form.get("Next")));
}

// Cadastro //

export async function SignUp(_: AuthState, Form: FormData): Promise<AuthState> {
    const Email = EmailSchema.safeParse(Form.get("Email"));
    const Name = DisplayNameSchema.safeParse(Form.get("Name"));
    const Password = PasswordSchema.safeParse(Form.get("Password"));
    if (!Name.success) return { Message: "Informe seu nome (até 100 caracteres)." };
    if (!Email.success) return InvalidEmail;
    if (!Password.success) return InvalidPassword;
    if (Form.get("ConfirmPassword") !== Password.data) return { Message: "As senhas não coincidem." };

    const Client = await GetSessionClient(true);
    const Site = GetAuthSiteURL();
    if (!Client || !Site) return Unavailable;

    const { data, error } = await Client.auth.signUp({
        email: Email.data, password: Password.data,
        options: { data: { display_name: Name.data }, emailRedirectTo: Site + "/auth/confirm" }
    });
    if (data.session) await EndLocalSession(Client);
    if (error && error.code === "weak_password") return { Message: "Escolha uma senha mais forte." };
    return { Message: "Se for possível cadastrar esse e-mail, você receberá as instruções de confirmação.", Success: true };
}

// Recuperação //

export async function RecoverPassword(_: AuthState, Form: FormData): Promise<AuthState> {
    const Email = EmailSchema.safeParse(Form.get("Email"));
    if (!Email.success) return InvalidEmail;

    const Client = await GetSessionClient(true);
    const Site = GetAuthSiteURL();
    if (!Client || !Site) return Unavailable;
    await Client.auth.resetPasswordForEmail(Email.data, { redirectTo: Site + "/auth/confirm" });
    return { Message: "Se houver uma conta correspondente, você receberá as instruções de recuperação.", Success: true };
}

// Confirmação de e-mail //

export async function ConfirmEmail(_: AuthState, Form: FormData): Promise<AuthState> {
    const Input = ConfirmSchema.safeParse({ Token: Form.get("Token"), Type: Form.get("Type") });
    if (!Input.success) return { Message: "O link é inválido ou expirou." };

    const Client = await GetSessionClient(true);
    if (!Client) return Unavailable;
    const { data, error } = await Client.auth.verifyOtp({ token_hash: Input.data.Token, type: Input.data.Type });
    if (error || !data.user || !data.session) return { Message: "O link é inválido ou expirou. Solicite um novo." };

    if (Input.data.Type === "recovery") {
        await SetRecoveryUser(data.user.id);
        redirect("/redefinir-senha");
    }
    await ClearRecoveryUser();
    if (!await EnsureAccountProfile(Client, data.user)) {
        await EndLocalSession(Client);
        return MessageFailed;
    }
    redirect("/explorar");
}

// Redefinição //

export async function ResetPassword(_: AuthState, Form: FormData): Promise<AuthState> {
    const Password = PasswordSchema.safeParse(Form.get("Password"));
    if (!Password.success) return InvalidPassword;
    if (Form.get("ConfirmPassword") !== Password.data) return { Message: "As senhas não coincidem." };

    const User = await GetRecoveryUser();
    const Client = await GetSessionClient(true);
    if (!User || !Client) return { Message: "Sua recuperação expirou. Solicite um novo link." };
    const { error } = await Client.auth.updateUser({ password: Password.data });
    if (error) return { Message: "Não foi possível redefinir a senha. Escolha outra ou solicite um novo link." };
    await ClearRecoveryUser();
    await EndLocalSession(Client);
    redirect("/entrar?redefinida=1");
}

// Saída //

export async function SignOut(Form: FormData) {
    const Client = await GetSessionClient(true);
    if (Client) await EndLocalSession(Client);
    await ClearRecoveryUser();
    redirect(GetAccountReturn(Form.get("Next")));
}
