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
    await page.getByRole("button", { name: "Tipo de Extra", exact: true }).click();
    await page.getByRole("option", { name: "Equipe de competição", exact: true }).click();
    await expect(page.locator(".ExtraCard")).toHaveCount(2);
    await page.getByRole("button", { name: "Filtros adicionais" }).click();
    await page.getByRole("button", { name: "Institutos", exact: true }).click();
    await page.getByRole("searchbox", { name: "Pesquisar institutos" }).fill("engenharia elétrica");
    await page.getByRole("option", { name: /^FEEC —/ }).click();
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

test("Busca pelo nome da unidade com erro de escrita", async ({ page }) => {
    await page.goto("/explorar");
    await page.getByRole("searchbox").fill("Instuto de Computação");
    await expect(page.getByRole("link", { name: "GAMUX", exact: true })).toBeVisible();
});

test("Prévia não navega por hover nem transforma descrição em link", async ({ page }) => {
    await page.goto("/explorar");
    await page.getByRole("searchbox").fill("GAMUX");
    const Card = page.locator(".CardHeader");
    await Card.hover();
    const Link = page.getByRole("link", { name: "Ver perfil de GAMUX" });
    await expect(Link).toBeVisible();
    await Link.hover();
    await expect(page).toHaveURL(/\/explorar$/);
    await page.locator(".CardDetails p").click();
    await expect(page).toHaveURL(/\/explorar$/);
    await expect(Link).toBeVisible();
    await Link.focus();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Prévia de GAMUX" })).toBeFocused();
    await expect(page.locator(".CardPreview")).toHaveAttribute("inert", "");
    await expect(Link).toBeHidden();
});

test("Prévia única resiste à troca rápida e aos filtros", async ({ page }) => {
    await page.goto("/explorar");
    const Buttons = page.locator(".CardChevronRight");
    await Buttons.first().focus();
    await Buttons.first().press("Enter");
    await Buttons.nth(1).focus();
    await Buttons.nth(1).press("Enter");
    await expect(page.locator(".CardChevronRight[aria-expanded=true]")).toHaveCount(1);
    await expect(page.locator(".CardPreview:not([inert])")).toHaveCount(1);
    await page.getByRole("searchbox").fill("GAMUX");
    await expect(page.locator(".CardPreview:not([inert])")).toHaveCount(0);
    await expect(page.locator(".CardPreview:visible")).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Prévia de GAMUX" }).press("Enter");
    await expect(page.getByRole("link", { name: "Ver perfil de GAMUX" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".CardPreview:visible")).toHaveCount(0);
});

test("Cabeçalho aumenta wordmark, textos e espaçamento gradualmente", async ({ page }) => {
    await page.setViewportSize({ width: 824, height: 720 });
    await page.goto("/explorar");
    const Sizes = () => page.locator(".SiteHeader").evaluate(Header => ({
        height: Header.getBoundingClientRect().height,
        wordmark: parseFloat(getComputedStyle(Header.querySelector("h1")!).fontSize),
        nav: parseFloat(getComputedStyle(Header.querySelector(".SiteNav a")!).fontSize),
        gap: parseFloat(getComputedStyle(Header.querySelector(".SiteNav")!).gap)
    }));
    const Small = await Sizes();
    await page.setViewportSize({ width: 1440, height: 900 });
    const Large = await Sizes();
    expect(Small.wordmark).toBeCloseTo(20, 0);
    expect(Large.wordmark).toBeCloseTo(28, 0);
    expect(Large.nav).toBeCloseTo(16, 0);
    expect(Large.gap).toBeCloseTo(28, 0);
    expect(Large.height).toBeGreaterThan(Small.height);
});


test("Seletor de tipo personalizado possui seleção, teclado e Escape", async ({ page }) => {
    await page.goto("/explorar");
    const Trigger = page.getByRole("button", { name: "Tipo de Extra", exact: true });
    await Trigger.focus();
    await Trigger.press("ArrowDown");
    await expect(page.getByRole("listbox", { name: "Tipo de Extra" })).toBeVisible();
    await expect(page.getByRole("option", { name: "Todos", exact: true })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option", { name: "Empresa júnior", exact: true })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(Trigger).toBeFocused();
    await expect(Trigger).toHaveText("Empresa júnior");
    await expect(page.locator(".ExtraCard")).toHaveCount(2);
    await Trigger.press("Space");
    await expect(page.getByRole("option", { name: "Empresa júnior" })).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Escape");
    await expect(Trigger).toBeFocused();
    await expect(Trigger).toHaveAttribute("aria-expanded", "false");
});

test("Institutos: siglas compactas, busca por nome e Escape sem fechar o painel", async ({ page }) => {
    await page.goto("/explorar");
    await page.getByRole("button", { name: "Filtros adicionais" }).click();
    await page.getByRole("button", { name: "Institutos", exact: true }).click();
    const Search = page.getByRole("searchbox", { name: "Pesquisar institutos" });
    await expect(Search).toBeFocused();
    await Search.fill("instituto de computacao");
    await expect(page.getByRole("option", { name: /^IC —/ })).toBeVisible();
    await Search.fill("zzzzzzz");
    await expect(page.getByRole("status")).toHaveText("Nenhuma opção encontrada.");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Institutos", exact: true })).toBeFocused();
    await expect(page.locator(".FiltersPopUp")).toBeVisible();
});

test("Áreas específicas são cumulativas, cápsulas e filtros removíveis", async ({ page }) => {
    await page.goto("/explorar");
    await page.getByRole("button", { name: "Prévia de GAMUX" }).click();
    await page.getByRole("button", { name: "Filtrar por área: Programação", exact: true }).click();
    await expect(page.locator(".ExtraCard")).toHaveCount(2);
    const Tag = page.getByRole("button", { name: "Remover filtro: Programação" });
    await expect(Tag).toHaveClass(/ActiveAreaTag/);
    await page.getByRole("button", { name: "Prévia de GAMUX" }).click();
    await page.getByRole("button", { name: "Filtrar por área: Game Jams", exact: true }).click();
    await expect(page.locator(".ExtraCard")).toHaveCount(1);
    await expect(page.getByRole("link", { name: "GAMUX", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Remover filtro: Game Jams" }).click();
    await expect(page.locator(".ExtraCard")).toHaveCount(2);
    await Tag.click();
    await expect(page.locator(".ExtraCard")).toHaveCount(10);
});

test("Preferência de hover e largura, persistência, limite responsivo e restauração", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/explorar");
    await page.getByRole("button", { name: "Configurações", exact: true }).click();
    await page.getByRole("checkbox", { name: "Abrir ao passar o mouse" }).uncheck();
    await page.getByRole("radio", { name: "2 colunas", exact: true }).check();
    await page.getByRole("button", { name: "Fechar configurações" }).click();
    await page.reload();
    const Buttons = page.locator(".CardChevronRight");
    const Overview = page.locator(".CardHeader").nth(1);
    await Overview.hover();
    await page.waitForTimeout(650);
    await expect(page.locator(".CardPreview:not([inert])")).toHaveCount(0);
    await Buttons.nth(1).click();
    const Preview = page.locator(".CardPreview:not([inert]) .CardPreviewInner");
    await expect(Preview).toBeVisible();
    const Grid = page.locator(".Cards");
    const Compact = (await Overview.boundingBox())!;
    const Full = (await Grid.boundingBox())!;
    const Expanded = (await Preview.boundingBox())!;
    expect(Expanded.width).toBeGreaterThan(Compact.width * 1.9);
    expect(Expanded.width).toBeLessThan(Full.width - 20);
    expect(Math.abs(Expanded.x - Compact.x)).toBeLessThan(2);
    await page.setViewportSize({ width: 600, height: 800 });
    await expect.poll(async () => {
        const Full = (await Grid.boundingBox())!;
        const Expanded = (await Preview.boundingBox())!;
        return Math.abs(Full.width - Expanded.width);
    }).toBeLessThan(2);
    await page.getByRole("button", { name: "Configurações", exact: true }).click();
    await page.locator(".SettingsOptions label").filter({ hasText: /^Lista$/ }).click();
    await expect(page.getByRole("radiogroup", { name: "Largura" })).toBeHidden();
    await page.getByRole("button", { name: "Restaurar padrão" }).click();
    await expect(page.getByRole("checkbox", { name: "Abrir ao passar o mouse" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Todas as colunas" })).toBeChecked();
});

test("Rodapé mantém perfil e contatos na mesma linha e clique no card abre perfil", async ({ page }) => {
    await page.goto("/explorar");
    await page.getByRole("searchbox", { name: "Pesquisar Extras" }).fill("GAMUX");
    await page.getByRole("button", { name: "Prévia de GAMUX" }).click();
    const Link = page.getByRole("link", { name: "Ver perfil de GAMUX" });
    const Channel = page.locator(".CardChannels a").first();
    await expect(Channel).toBeVisible();
    await expect(Link).toBeVisible();
    const Geometry = await page.locator(".CardFooter").evaluate(Footer => {
        const L = Footer.querySelector(".ProfileLink")!.getBoundingClientRect();
        const C = Footer.querySelector(".CardChannels a")!.getBoundingClientRect();

        return {
            SideBySide: C.left > L.right,
            CenterDifference: Math.abs(
                (L.y + L.height / 2) - (C.y + C.height / 2)
            )
        };
    });

    expect(Geometry.SideBySide).toBe(true);
    expect(Geometry.CenterDifference).toBeLessThan(2);  
    await page.locator(".CardHeader").click({ position: { x: 15, y: 15 } });
    await expect(page).toHaveURL(/\/extras\/gamux$/);
});
