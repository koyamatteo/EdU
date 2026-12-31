// Dependências //

import { test, expect } from "@playwright/test";

// Favicons //

test("EdU - favicon geral e favicon do perfil", async ({ page, request }) => {
    await page.goto("/explorar");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/Images/EdU.png");

    await page.getByRole("searchbox", { name: "Pesquisar Extras" }).fill("AntenadoHz");
    await page.getByRole("link", { name: "AntenadoHz", exact: true }).click();

    await expect(page).toHaveTitle("AntenadoHz - EdU");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/Images/antenadohz.png");
    expect((await request.get("/Images/antenadohz.png")).ok()).toBeTruthy();
    expect((await request.get("/Images/EdU.png")).ok()).toBeTruthy();

    await page.getByRole("link", { name: "Voltar ao catálogo" }).click();
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/Images/EdU.png");
});

test("EdU - favicon de perfil inexistente", async ({ page }) => {
    await page.goto("/extras/edu-slug-inexistente");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/Images/EdU.png");
});
