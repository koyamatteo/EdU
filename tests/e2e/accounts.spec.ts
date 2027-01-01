// Dependências //

import { test, expect } from "@playwright/test";

// Visitante e autenticação //

test("Cabeçalho visitante preserva configurações e leva à página de entrada", async ({ page }) => {
    await page.goto("/explorar");
    await expect(page.getByRole("link", { name: "Entrar", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Notificações", exact: true })).toHaveCount(0);
    await expect(page.locator(".HeaderSignIn")).toHaveText("");
    await page.getByRole("button", { name: "Configurações", exact: true }).click();
    await expect(page.locator("#SettingsPopUp")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "Entrar", exact: true }).click();
    await expect(page).toHaveURL(/\/entrar\?next=/);
    await expect(page.getByRole("heading", { name: "Entrar no EdU" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Entrar", exact: true })).toBeDisabled();
    await expect(page.getByLabel("Senha", { exact: true })).toHaveAttribute("type", "password");
    await expect(page.getByRole("button", { name: "Mostrar senha", exact: true })).toBeDisabled();
    await page.getByRole("link", { name: "Criar conta", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Criar conta", exact: true })).toBeVisible();
    await expect(page.getByLabel("Confirmar senha")).toBeVisible();
    await expect(page.getByLabel("Confirmar senha")).toHaveAttribute("type", "password");
    await expect(page.getByRole("button", { name: "Mostrar confirmação de senha" })).toBeDisabled();
    await page.getByRole("link", { name: "Voltar", exact: true }).click();
    await expect(page).toHaveURL(/\/explorar$/);
});

test("Agenda usa datas compactas e seções sem ícones genéricos", async ({ page }) => {
    await page.goto("/extras/antenadohz");
    await expect(page.getByRole("link", { name: "Entrar", exact: true })).toHaveAttribute("href", "/entrar?next=%2Fextras%2Fantenadohz");
    await expect(page.locator("#Events .EventDate").first()).toHaveText("19JUN");
    await expect(page.locator("#Events .Subtitle").first()).toContainText("Público");
    await expect(page.locator("#Events .Subtitle").nth(1)).toContainText("Privado");
    await expect(page.locator("#More .Badge")).toHaveCount(0);
    await page.locator("#More summary").first().click();
    await expect(page.locator("#More details").first()).toHaveAttribute("open", "");
});

test("Retorno não aceita destino externo e confirmação inválida não autentica", async ({ page }) => {
    await page.goto("/entrar?next=https%3A%2F%2Fexample.com");
    await expect(page.getByRole("link", { name: "Voltar", exact: true })).toHaveAttribute("href", "/explorar");
    await page.goto("/auth/confirm?type=magiclink&token_hash=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
    await expect(page.getByText("O link é inválido ou expirou.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Continuar" })).toHaveCount(0);
});
