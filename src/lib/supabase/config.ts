// Configuração do projeto //

export function GetSupabaseConfiguration(Environment: NodeJS.ProcessEnv = process.env) {
    const URL = Environment.SUPABASE_URL?.trim();
    const Key = Environment.SUPABASE_PUBLISHABLE_KEY?.trim();

    if (!URL || !Key || !Key.startsWith("sb_publishable_")) {
        throw new Error("Configure SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY com a chave publicável do projeto.");
    }

    const Address = new globalThis.URL(URL);
    if (Address.protocol !== "https:" || Address.username || Address.password || Address.pathname !== "/" || Address.search || Address.hash) {
        throw new Error("SUPABASE_URL deve ser a URL HTTPS raiz do projeto.");
    }

    return { URL: Address.origin, Key };
}

// Sessão //

export function GetAuthConfiguration(Environment: NodeJS.ProcessEnv = process.env) {
    const Enabled = Environment.EDU_AUTH_ENABLED ?? "false";
    if (Enabled !== "true" && Enabled !== "false") throw new Error("EDU_AUTH_ENABLED deve ser true ou false.");
    if (Enabled === "false") return null;

    const Project = GetSupabaseConfiguration(Environment);
    const Reference = new globalThis.URL(Project.URL).hostname.split(".")[0];

    return {
        ...Project,
        CookieOptions: {
            name: "edu-" + Reference + "-auth",
            path: "/",
            httpOnly: true,
            sameSite: "lax" as const,
            secure: Environment.NODE_ENV === "production"
        }
    };
}

export function HasSessionCookie(Names: readonly string[], CookieName: string): boolean {
    return Names.some(Name => Name === CookieName || (Name.startsWith(CookieName + ".") && /^\d+$/.test(Name.slice(CookieName.length + 1))));
}
