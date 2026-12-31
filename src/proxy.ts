// Dependências //

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { GetAuthConfiguration, HasSessionCookie } from "@/lib/supabase/config";

// Renovação da sessão //

export async function proxy(Request: NextRequest) {
    const Auth = GetAuthConfiguration();
    if (!Auth) return NextResponse.next();
    if (!HasSessionCookie(Request.cookies.getAll().map(Cookie => Cookie.name), Auth.CookieOptions.name)) {
        const Response = NextResponse.next();
        Response.headers.set("Cache-Control", "private, no-store");
        if (Request.nextUrl.pathname.startsWith("/auth/")) Response.headers.set("Referrer-Policy", "no-referrer");
        return Response;
    }

    const PendingCookies = new Map<string, { name: string; value: string; options: CookieOptions }>();
    const PendingHeaders = new Headers();

    const Client = createServerClient<Database>(Auth.URL, Auth.Key, {
        cookieOptions: Auth.CookieOptions,
        cookies: {
            getAll: () => Request.cookies.getAll(),
            setAll: (Entries, Headers) => {
                for (const Entry of Entries) {
                    Request.cookies.set(Entry.name, Entry.value);
                    PendingCookies.set(Entry.name, Entry);
                }
                for (const [Name, Value] of Object.entries(Headers)) PendingHeaders.set(Name, Value);
            }
        },
        global: {
            fetch: (Input, Init) => fetch(Input, { ...Init, cache: "no-store" })
        }
    });

    await Client.auth.getClaims();

    const Response = NextResponse.next({ request: { headers: Request.headers } });
    for (const { name, value, options } of PendingCookies.values()) Response.cookies.set(name, value, options);
    PendingHeaders.forEach((Value, Name) => Response.headers.set(Name, Value));
    Response.headers.set("Cache-Control", "private, no-store");
    if (Request.nextUrl.pathname.startsWith("/auth/")) Response.headers.set("Referrer-Policy", "no-referrer");
    return Response;
}

// Rotas //

export const config = {
    matcher: ["/((?!_next/|Images/|Fonts/|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)"]
};
