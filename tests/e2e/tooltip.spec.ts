// Dependências //

import { test, expect } from "@playwright/test";

// Dicas compartilhadas //

test("Tooltip do cabeçalho usa o estilo EdU, cabe no viewport e fecha por Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/explorar");
    const Settings = page.getByRole("button", { name: "Configurações", exact: true });
    const Tip = page.locator(".EduTooltip");
    await expect(page.locator("[title]")).toHaveCount(0);
    await Settings.hover();
    await expect(Tip).toHaveText("Configurações");
    await expect(Tip).toBeVisible();
    const Bounds = (await Tip.boundingBox())!;
    const Anchor = (await Settings.boundingBox())!;
    expect(Bounds.x).toBeGreaterThanOrEqual(7);
    expect(Bounds.x + Bounds.width).toBeLessThanOrEqual(383);
    expect(Bounds.y).toBeGreaterThanOrEqual(Anchor.y + Anchor.height);
    await page.keyboard.press("Escape");
    await expect(Tip).toBeHidden();
    await page.mouse.move(10, 200);
    await page.getByRole("link", { name: "Entrar", exact: true }).hover();
    await expect(Tip).toHaveText("Entrar");
    await expect(Tip).toBeVisible();
    await page.mouse.move(10, 200);
    await expect(Tip).toBeHidden();
    await page.keyboard.press("Tab");
    await Settings.focus();
    await expect(Tip).toHaveText("Configurações");
    await expect(Tip).toBeVisible();
    await Settings.press("Enter");
    await expect(Tip).toBeHidden();
    await expect(page.locator("#SettingsPopUp")).toBeVisible();
});

test("Dicas de filtros e contatos são compartilhadas; pesquisas podem ser limpas por botão", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/explorar");
    const Tip = page.locator(".EduTooltip");
    const Filters = page.getByRole("button", { name: "Filtros adicionais" });
    await Filters.hover();
    await expect(Tip).toHaveText("Filtros adicionais");
    await Filters.click();
    await page.getByRole("button", { name: "Institutos", exact: true }).click();
    const UnitSearch = page.getByRole("searchbox", { name: "Pesquisar institutos" });
    await UnitSearch.fill("instituto de computacao");
    const IC = page.getByRole("option", { name: /^IC —/ });
    await IC.hover();
    await expect(Tip).toHaveText("Instituto de Computação");
    await expect(Tip).toBeVisible();
    await page.getByRole("button", { name: "Limpar pesquisa de institutos" }).click();
    await expect(UnitSearch).toHaveValue("");
    await expect(UnitSearch).toBeFocused();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    const Search = page.getByRole("searchbox", { name: "Pesquisar Extras" });
    await Search.fill("GAMUX");
    const Chevron = page.getByRole("button", { name: "Prévia de GAMUX" });
    await Chevron.click();
    const Channel = page.locator(".CardChannels a").first();
    await Channel.hover();
    await expect(Tip).toHaveText((await Channel.getAttribute("data-tooltip"))!);
    await expect(Tip).toBeVisible();
    await page.getByRole("button", { name: "Limpar pesquisa", exact: true }).click();
    await expect(Tip).toBeHidden();
    await expect(Search).toHaveValue("");
    await expect(Search).toBeFocused();
    await expect(page.locator(".ExtraCard")).toHaveCount(10);
});

test("Perfil, data da agenda e tema escuro usam a mesma dica", async ({ page }) => {
    await page.goto("/extras/antenadohz");
    await page.getByRole("button", { name: "Configurações", exact: true }).click();
    await page.locator(".SettingsOptions label").filter({ hasText: /^Escuro$/ }).click();
    await page.getByRole("button", { name: "Fechar configurações" }).click();
    const Tip = page.locator(".EduTooltip");
    const Date = page.locator(".EventDate").first();
    await Date.scrollIntoViewIfNeeded();
    await Date.hover();
    await expect(Tip).toBeVisible();
    await expect(Tip).toHaveText("19/06/2027");
    await expect(Tip).toHaveClass(/\bDark\b/);
    await expect(Date).not.toHaveAttribute("title");
    await page.keyboard.press("Escape");
    await expect(Tip).toBeHidden();
});

test("Checkbox dos filtros preserva seleção e aspecto próprio do EdU", async ({ page }) => {
    await page.goto("/explorar");
    await page.getByRole("button", { name: "Filtros adicionais" }).click();
    const Checkbox = page.getByRole("checkbox", { name: "Engenharia e Tecnologia" });
    await Checkbox.check();
    await expect(Checkbox).toBeChecked();
    expect(await Checkbox.evaluate(Element => getComputedStyle(Element).appearance)).toBe("none");
    await page.getByRole("button", { name: /^Ver \d+ Extras?$/ }).click();
    await expect(page.getByRole("button", { name: "Remover filtro: Engenharia e Tecnologia" })).toBeVisible();
});

test("Ações do perfil exibem dica quando o texto está oculto no formato compacto", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/extras/antenadohz");
    const Copy = page.getByRole("button", { name: "Copiar link" });
    const Tip = page.locator(".EduTooltip");
    await Copy.hover();
    await expect(Tip).toHaveText("Copiar link");
    await expect(Tip).toBeVisible();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.mouse.move(10, 200);
    await Copy.hover();
    await page.waitForTimeout(500);
    await expect(Tip).toBeHidden();
});
