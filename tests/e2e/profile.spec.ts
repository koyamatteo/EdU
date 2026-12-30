// Dependências //

import { test, expect } from "@playwright/test";

// Perfil //

test("Perfil detalhado e expansão de áreas", async ({ page }) => {
    await page.goto("/extras/antenadohz");
    await expect(page.getByRole("heading", { name: "AntenadoHz", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Como participar", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Áreas e funções", exact: true })).toBeVisible();
    const Entry = page.locator("#Roles details").filter({ has: page.locator("summary").filter({ hasText: "Marketing" }) });
    await expect(Entry).toHaveCount(1);
    await expect(Entry).toHaveJSProperty("open", false);
    await Entry.locator("summary").click();
    await expect(Entry).toHaveJSProperty("open", true);
    await expect(Entry.getByText("Canva e Trello", { exact: true })).toBeVisible();
    await Entry.locator("summary").click();
    await expect(Entry).toHaveJSProperty("open", false);
    await expect(page.getByRole("heading", { name: "Conheça o projeto", exact: true })).toBeVisible();
});

test("Perfil simples, contatos e recursos locais", async ({ page }) => {
    await page.goto("/extras/quanta-jr");
    await expect(page.getByRole("heading", { name: "Quanta Jr", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Áreas de atuação", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Contatos", exact: true })).toBeVisible();
    await expect(page.locator("#Funcoes")).toBeHidden();
    const Logo = page.locator(".LogoImage");
    await expect(Logo).toBeVisible();
    await expect.poll(() => Logo.evaluate(Image => Image instanceof HTMLImageElement ? Image.naturalWidth : 0)).toBeGreaterThan(0);
});

test("Perfil inexistente retorna 404", async ({ page }) => {
    const Response = await page.goto("/extras/edu-slug-inexistente");
    expect(Response?.status()).toBe(404);
});

// Preferências //

test("Favorito e tema persistem no navegador", async ({ page }) => {
    await page.goto("/extras/antenadohz");
    const Save = page.getByRole("button", { name: "Salvar", exact: true });
    await Save.click();
    await expect(page.getByRole("button", { name: "Salvo", exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(page.getByRole("button", { name: "Salvo", exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Configurações", exact: true }).click();
    await page.locator(".SettingsOptions label").filter({ hasText: /^Escuro$/ }).click();
    await expect(page.locator(".EduProfile")).toHaveClass(/\bDark\b/);
    await page.goto("/explorar");
    await expect(page.locator(".EduExplore")).toHaveClass(/\bDark\b/);
});

// Mobile //

test("Catálogo e perfil em viewport móvel", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/explorar");
    await page.getByRole("searchbox", { name: "Pesquisar Extras" }).fill("Quanta Jr");
    await expect(page.locator(".ExtraCard")).toHaveCount(1);
    await page.getByRole("link", { name: "Quanta Jr", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Quanta Jr", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Como participar", exact: true })).toBeVisible();
});
