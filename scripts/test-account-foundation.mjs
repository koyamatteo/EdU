// Dependências //

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, existsSync } from "node:fs";
import { EdUFavicon, GetExtraFavicon } from "../src/features/extras/favicon.ts";
import { GetAuthConfiguration, GetSupabaseConfiguration, HasSessionCookie } from "../src/lib/supabase/config.ts";

// Favicon //

const ImageDirectory = new URL("../public/Images/", import.meta.url);
const Files = readdirSync(ImageDirectory, { withFileTypes: true }).filter(Entry => Entry.isFile()).map(Entry => Entry.name);

test("Favicons - logo local e fallback do EdU", () => {
    assert.equal(GetExtraFavicon("antenadohz.png", Files), "/Images/antenadohz.png");
    assert.equal(GetExtraFavicon("Ecocar.png", Files), "/Images/Ecocar.png");
    for (const Missing of [null, undefined, "", "nao-existe.png", "../antenadohz.png", "https://example.com/logo.png"]) {
        assert.equal(GetExtraFavicon(Missing, Files), EdUFavicon);
    }
    assert.equal(GetExtraFavicon("Logo teste.png", ["Logo teste.png"]), "/Images/Logo%20teste.png");
    assert.ok(existsSync(new URL(EdUFavicon.replace("/Images/", ""), ImageDirectory)));
});

// Sessões //

const Environment = {
    EDU_AUTH_ENABLED: "true",
    SUPABASE_URL: "https://edu-teste.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "sb_publishable_teste",
    NODE_ENV: "production"
};

test("Auth - desativado por padrão e somente por configuração explícita", () => {
    assert.equal(GetAuthConfiguration({}), null);
    assert.equal(GetAuthConfiguration({ EDU_AUTH_ENABLED: "false" }), null);
    assert.throws(() => GetAuthConfiguration({ EDU_AUTH_ENABLED: "enabled" }));
    assert.throws(() => GetAuthConfiguration({ EDU_AUTH_ENABLED: "true" }));
});

test("Auth - aceita somente chave publicável e URL HTTPS raiz", () => {
    assert.equal(GetSupabaseConfiguration(Environment).URL, "https://edu-teste.supabase.co");
    assert.throws(() => GetSupabaseConfiguration({ ...Environment, SUPABASE_PUBLISHABLE_KEY: "sb_secret_nao-usar" }));
    for (const URL of ["http://edu-teste.supabase.co", "https://edu-teste.supabase.co/auth", "https://user@edu-teste.supabase.co", "https://edu-teste.supabase.co/?x=1"]) {
        assert.throws(() => GetSupabaseConfiguration({ ...Environment, SUPABASE_URL: URL }));
    }
});

test("Auth - cookie isolado, seguro e exclusivo do servidor", () => {
    const { CookieOptions } = GetAuthConfiguration(Environment);
    assert.equal(CookieOptions.name, "edu-edu-teste-auth");
    assert.equal(CookieOptions.path, "/");
    assert.equal(CookieOptions.httpOnly, true);
    assert.equal(CookieOptions.secure, true);
    assert.equal(CookieOptions.sameSite, "lax");
    assert.equal(GetAuthConfiguration({ ...Environment, NODE_ENV: "development" }).CookieOptions.secure, false);
});

test("Auth - distingue sessão de verificador PKCE e cookies alheios", () => {
    const Name = GetAuthConfiguration(Environment).CookieOptions.name;
    assert.ok(HasSessionCookie([Name], Name));
    assert.ok(HasSessionCookie([Name + ".0", Name + ".1"], Name));
    assert.equal(HasSessionCookie([Name + "-code-verifier", Name + ".false", "outro-auth"], Name), false);
});
