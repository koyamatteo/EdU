// Dependências //

import { test } from "node:test";
import assert from "node:assert/strict";
import {
    GetAccountReturn, GetAuthPageURL, GetAuthSiteURL, ConfirmSchema,
    EmailSchema, DisplayNameSchema, PasswordSchema
} from "../src/features/accounts/validation.ts";

// Redirecionamentos //

test("Retorno de conta aceita apenas rotas conhecidas", () => {
    assert.equal(GetAccountReturn("/explorar"), "/explorar");
    assert.equal(GetAccountReturn("/extras/antenadohz"), "/extras/antenadohz");
    for (const Value of ["//evil.example", "https://evil.example", "/\\evil.example", "/extras/../../x", "/extras/antenadohz\n", "/extras/x?next=https://evil.example", "/auth/confirm", "/%2f%2fevil.example", null]) {
        assert.equal(GetAccountReturn(Value), "/explorar");
    }
    assert.equal(GetAuthPageURL("/entrar", "/extras/antenadohz"), "/entrar?next=%2Fextras%2Fantenadohz");
});

test("Origem de e-mail exige endereço confiável, sem caminho ou consulta", () => {
    assert.equal(GetAuthSiteURL("http://localhost:3000"), "http://localhost:3000");
    assert.equal(GetAuthSiteURL("https://edu.example"), "https://edu.example");
    for (const Value of ["http://edu.example", "https://edu.example/path", "https://edu.example?next=1", "https://user:pass@edu.example", "javascript:alert(1)", ""]) {
        assert.equal(GetAuthSiteURL(Value), null);
    }
});

// Formulários //

test("Validação de e-mail, nome e senha", () => {
    assert.equal(EmailSchema.safeParse("nome@exemplo.com").success, true);
    assert.equal(EmailSchema.safeParse("nome").success, false);
    assert.equal(DisplayNameSchema.parse("  Nome  "), "Nome");
    assert.equal(DisplayNameSchema.safeParse("  ").success, false);
    assert.equal(PasswordSchema.safeParse("1234567").success, false);
    assert.equal(PasswordSchema.safeParse("a1B2c3D4").success, true);
});

test("Confirmação aceita somente os tipos de e-mail previstos", () => {
    const Token = "a".repeat(64);
    assert.equal(ConfirmSchema.safeParse({ Token, Type: "email" }).success, true);
    assert.equal(ConfirmSchema.safeParse({ Token, Type: "recovery" }).success, true);
    assert.equal(ConfirmSchema.safeParse({ Token, Type: "magiclink" }).success, false);
    assert.equal(ConfirmSchema.safeParse({ Token: "x", Type: "email" }).success, false);
});
