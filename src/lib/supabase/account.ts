// Dependências //

import "server-only";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { DisplayNameSchema, type AccountView } from "@/features/accounts/validation";
import { GetSessionClient } from "./auth";
import { GetAuthConfiguration, HasSessionCookie } from "./config";

// Nome da conta //

function GetDisplayName(User: User) {
    const Name = DisplayNameSchema.safeParse(User.user_metadata.display_name);
    return Name.success ? Name.data : null;
}

// Perfil de conta //

export async function EnsureAccountProfile(Client: NonNullable<Awaited<ReturnType<typeof GetSessionClient>>>, User: User) {
    const Existing = await Client.from("user_profiles").select("user_id").eq("user_id", User.id).maybeSingle();
    if (Existing.error) return false;
    if (Existing.data) return true;
    const { error } = await Client.from("user_profiles").insert({ user_id: User.id, display_name: GetDisplayName(User) });
    return !error || error.code === "23505";
}

export async function GetAccountView(): Promise<AccountView | null> {
    const Auth = GetAuthConfiguration();
    if (!Auth) return null;

    const Store = await cookies();
    if (!HasSessionCookie(Store.getAll().map(Cookie => Cookie.name), Auth.CookieOptions.name)) return null;

    const Client = await GetSessionClient();
    if (!Client) return null;
    const { data, error } = await Client.auth.getUser();
    if (error || !data.user) return null;

    const Profile = await Client.from("user_profiles").select("display_name").eq("user_id", data.user.id).maybeSingle();
    return { Name: Profile.data?.display_name || GetDisplayName(data.user) || "Minha conta" };
}

// Recuperação //

const RecoveryCookie = "EdU-Recovery";

export async function SetRecoveryUser(UserId: string) {
    const Auth = GetAuthConfiguration();
    if (!Auth) return;
    (await cookies()).set(RecoveryCookie, UserId, { httpOnly: true, sameSite: "lax", secure: Auth.CookieOptions.secure, path: "/", maxAge: 600 });
}

export async function ClearRecoveryUser() {
    (await cookies()).delete(RecoveryCookie);
}

export async function GetRecoveryUser() {
    const Client = await GetSessionClient();
    if (!Client) return null;
    const Marker = (await cookies()).get(RecoveryCookie)?.value;
    if (!Marker) return null;
    const { data, error } = await Client.auth.getUser();
    return !error && data.user?.id === Marker ? data.user : null;
}

// Encerramento local //

export async function EndLocalSession(Client: NonNullable<Awaited<ReturnType<typeof GetSessionClient>>>) {
    try { await Client.auth.signOut({ scope: "local" }); } catch {}
    const Auth = GetAuthConfiguration();
    if (!Auth) return;
    const Store = await cookies();
    const Name = Auth.CookieOptions.name;
    for (const Cookie of Store.getAll()) {
        if (Cookie.name === Name || Cookie.name.startsWith(Name + ".") || Cookie.name.startsWith(Name + "-")) Store.delete(Cookie.name);
    }
}
