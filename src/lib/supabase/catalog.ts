// Dependências //

import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { GetSupabaseConfiguration } from "./config";

// Configuração //

export function GetCatalogClient() {
    const { URL, Key } = GetSupabaseConfiguration();

    return createClient<Database>(URL, Key, {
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
