// Dependências //

import { z } from "zod";

// Retorno //

export function GetAccountReturn(Value: unknown): string {
    return typeof Value === "string" && !/\s/.test(Value) && (Value === "/explorar" || /^\/extras\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(Value)) ? Value : "/explorar";
}

export function GetAuthPageURL(Path: "/entrar" | "/cadastro" | "/recuperar-senha", Next: string) {
    return Path + "?next=" + encodeURIComponent(GetAccountReturn(Next));
}

// Validação //

export const EmailSchema = z.email().max(254);
export const PasswordSchema = z.string().min(8).max(128);
export const LoginPasswordSchema = z.string().min(1).max(128);
export const DisplayNameSchema = z.string().trim().min(1).max(100);
export const ConfirmSchema = z.object({
    Token: z.string().min(16).max(256).regex(/^[a-zA-Z0-9_-]+$/),
    Type: z.enum(["email", "recovery"])
});

// Endereço de autenticação //

export function GetAuthSiteURL(Value = process.env.EDU_AUTH_SITE_URL) {
    if (!Value) return null;
    try {
        const Address = new URL(Value);
        if (Address.username || Address.password || Address.pathname !== "/" || Address.search || Address.hash) return null;
        if (Address.protocol !== "https:" && !(Address.protocol === "http:" && ["localhost", "127.0.0.1"].includes(Address.hostname))) return null;
        return Address.origin;
    } catch { return null; }
}

// Interface //

export type AccountView = { Name: string };
export type AuthState = { Message: string; Success?: boolean };
