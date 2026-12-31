// Dependências //

import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { GetAuthConfiguration } from "./config";

// Cliente de sessão //

export async function GetSessionClient(WriteCookies = false) {
    const Auth = GetAuthConfiguration();
    if (!Auth) return null;

    const Store = await cookies();

    return createServerClient<Database>(Auth.URL, Auth.Key, {
        cookieOptions: Auth.CookieOptions,
        cookies: {
            getAll: () => Store.getAll(),
            setAll: Entries => {
                if (!WriteCookies) return;
                for (const { name, value, options } of Entries) Store.set(name, value, options);
            }
        },
        global: {
            fetch: (Input, Init) => fetch(Input, { ...Init, cache: "no-store" })
        }
    });
}

// Identidade verificada //

export async function GetCurrentUser() {
    const Client = await GetSessionClient();
    if (!Client) return null;

    const { data, error } = await Client.auth.getUser();
    return error ? null : data.user;
}
