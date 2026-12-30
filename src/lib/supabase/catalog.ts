// Dependências //

import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Configuração //

export function GetCatalogClient() {
    const URL = process.env.SUPABASE_URL?.trim();
    const Key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();

    if (!URL || !Key || !Key.startsWith("sb_publishable_")) {
        throw new Error("Configure SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY com a chave publicável do projeto.");
    }

    const Address = new globalThis.URL(URL);
    if (Address.protocol !== "https:" || Address.username || Address.password || Address.pathname !== "/" || Address.search || Address.hash) {
        throw new Error("SUPABASE_URL deve ser a URL HTTPS raiz do projeto.");
    }

    return createClient<Database>(Address.origin, Key, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
        },
        global: {
            fetch: (Input, Init) => fetch(Input, { ...Init, cache: "no-store" })
        }
    });
}
