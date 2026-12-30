// Dependências //

import { test, expect } from "@playwright/test";

// Catálogo //

test("Entrada e catálogo com dez Extras", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/explorar$/);
    await expect(page.getByRole("heading", { name: "Explorar Extras", exact: true })).toBeVisible();
    await expect(page.locator(".ExtraCard")).toHaveCount(10);
    await expect(page.locator(".SearchVariable")).toHaveText("10 Extras encontradas");
});

test("Pesquisa tolerante a acentos e estado vazio", async ({ page }) => {
    await page.goto("/explorar");
    const Search = page.getByRole("searchbox", { name: "Pesquisar Extras" });
    await Search.fill("empresa junior");
    await expect(page.locator(".ExtraCard")).toHaveCount(2);
    await Search.fill("AntenadoHz");
    await expect(page.locator(".ExtraCard")).toHaveCount(1);
    await expect(page.getByRole("link", { name: "AntenadoHz", exact: true })).toBeVisible();
    await Search.fill("zzzzsemresultados");
    await expect(page.locator(".ExtraCard")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Nenhum resultado encontrado" })).toBeVisible();
    await Search.clear();
    await expect(page.locator(".ExtraCard")).toHaveCount(10);
});

// Filtros //

test("Categorias, tipos, institutos e interesses", async ({ page }) => {
    await page.goto("/explorar");
    await page.getByRole("button", { name: "Competição", exact: true }).click();
    await expect(page.locator(".ExtraCard")).toHaveCount(3);
    await page.getByLabel("Tipo de Extra", { exact: true }).selectOption("Equipe de competição");
    await expect(page.locator(".ExtraCard")).toHaveCount(2);
    await page.getByRole("button", { name: "Filtros adicionais" }).click();
    await page.getByLabel("Institutos", { exact: true }).selectOption("FEEC");
    await page.getByLabel("Engenharia e Tecnologia", { exact: true }).check();
    await page.getByRole("button", { name: "Ver 1 Extra", exact: true }).click();
    await expect(page.locator(".ExtraCard")).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Phoenix", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Remover filtro: FEEC", exact: true }).click();
    await expect(page.locator(".ExtraCard")).toHaveCount(2);
});

// Prévia e navegação //

test("Prévia por teclado e abertura de perfil", async ({ page }) => {
    await page.goto("/explorar");
    const Search = page.getByRole("searchbox", { name: "Pesquisar Extras" });
    await Search.fill("AntenadoHz");
    const Preview = page.getByRole("button", { name: "Prévia de AntenadoHz" });
    await Preview.focus();
    await Preview.press("Enter");
    await expect(Preview).toHaveAttribute("aria-expanded", "true");
    const Link = page.getByRole("link", { name: "Ver perfil de AntenadoHz" });
    await expect(Link).toBeVisible();
    await Link.click();
    await expect(page).toHaveURL(/\/extras\/antenadohz$/);
    await expect(page.getByRole("heading", { name: "AntenadoHz", level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "Voltar ao catálogo" }).click();
    await expect(page).toHaveURL(/\/explorar(?:#Catalogo)?$/);
    await expect(Search).toHaveValue("AntenadoHz");
});

// Preferências //

test("Alternância entre grade e lista", async ({ page }) => {
    await page.goto("/explorar");
    await page.getByRole("button", { name: "Configurações", exact: true }).click();
    await page.locator(".SettingsOptions label").filter({ hasText: /^Lista$/ }).click();
    await expect(page.locator(".Cards")).toHaveClass(/\bList\b/);
    await page.locator(".SettingsOptions label").filter({ hasText: /^Grade$/ }).click();
    await expect(page.locator(".Cards")).not.toHaveClass(/\bList\b/);
});
