// Dependências //

import { test, expect } from "@playwright/test";

// Autenticação simulada - Cabeçalho //

test("Login, cabeçalho autenticado, painéis exclusivos e saída", async ({ page }) => {
    await page.goto("/explorar");
    const Visitor = await page.locator(".HeaderActions").boundingBox();
    await page.getByRole("link", { name: "Entrar", exact: true }).click();
    await page.getByLabel("E-mail").fill("conta@example.invalid");
    const Password = page.getByLabel("Senha", { exact: true });
    await Password.fill("TesteEdU123");
    await page.getByRole("button", { name: "Mostrar senha", exact: true }).click();
    await expect(Password).toHaveAttribute("type", "text");
    await expect(Password).toHaveValue("TesteEdU123");
    await page.getByRole("button", { name: "Ocultar senha", exact: true }).click();
    await expect(Password).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page).toHaveURL(/\/explorar$/);
    await expect(page.getByRole("link", { name: "Entrar", exact: true })).toHaveCount(0);
    const Bell = page.getByRole("button", { name: "Notificações", exact: true });
    const Account = page.getByRole("button", { name: "Conta e configurações", exact: true });
    await expect(Bell).toBeVisible();
    await expect(Account).toBeVisible();
    await Account.hover();
    await expect(page.locator(".EduTooltip")).toHaveText("Conta e configurações");
    await expect(page.locator(".EduTooltip")).toBeVisible();
    expect((await page.locator(".HeaderActions").boundingBox())?.width).toBe(Visitor?.width);
    await Bell.click();
    await expect(page.locator("#NotificationsPopUp")).toBeVisible();
    await expect(page.getByText("Nenhuma notificação por enquanto.")).toBeVisible();
    await Account.click();
    await expect(page.locator("#NotificationsPopUp")).toBeHidden();
    await expect(page.locator("#SettingsPopUp")).toBeVisible();
    await expect(page.locator(".AccountIdentity")).toHaveText(/Conta de teste/);
    const Settings = page.getByRole("button", { name: "Configurações", exact: true });
    await expect(page.getByText("Visualização", { exact: true })).toHaveCount(0);
    await Settings.click();
    await expect(page.getByRole("heading", { name: "Configurações" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Voltar à conta" })).toBeFocused();
    await page.locator(".SettingsOptions label").filter({ hasText: /^Lista$/ }).click();
    await expect(page.locator(".Cards")).toHaveClass(/\bList\b/);
    await page.getByRole("button", { name: "Voltar à conta" }).click();
    await expect(Settings).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(Account).toBeFocused();
    await page.goto("/extras/antenadohz");
    await expect(Account).toBeVisible();
    await Account.click();
    await expect(page.locator("#SettingsPopUp")).toBeVisible();
    await Settings.click();
    await expect(page.getByText("Tamanho do texto", { exact: true })).toBeVisible();
    await page.locator(".SettingsOptions label").filter({ hasText: /Ampliado/ }).click();
    await page.getByRole("button", { name: "Voltar à conta" }).click();
    await expect(page.locator(".AccountIdentity")).toBeVisible();
    await Bell.click();
    await expect(page.locator("#SettingsPopUp")).toBeHidden();
    await expect(page.locator("#NotificationsPopUp")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(Bell).toBeFocused();
    await expect(page.locator("#NotificationsPopUp")).toBeHidden();
    await Account.click();
    await page.getByRole("button", { name: "Sair da conta" }).click();
    await expect(page.getByRole("link", { name: "Entrar", exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("link", { name: "Entrar", exact: true })).toBeVisible();
});

// Autenticação simulada - Cadastro e redefinição //

test("Revelar campos separadamente e validar senhas divergentes", async ({ page }) => {
    await page.goto("/cadastro");
    const Password = page.getByLabel("Senha", { exact: true });
    const Confirm = page.getByLabel("Confirmar senha", { exact: true });
    await page.getByLabel("Nome", { exact: true }).fill("Conta de teste");
    await page.getByLabel("E-mail").fill("conta@example.invalid");
    await Password.fill("TesteEdU123");
    await Confirm.fill("Diferente123");
    const ShowPassword = page.getByRole("button", { name: "Mostrar senha", exact: true });
    await ShowPassword.hover();
    await expect(page.locator(".EduTooltip")).toHaveText("Mostrar senha");
    await expect(page.locator(".EduTooltip")).toBeVisible();
    await ShowPassword.click();
    await expect(page.locator(".EduTooltip")).toBeHidden();
    await expect(Password).toHaveAttribute("type", "text");
    await expect(Confirm).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Mostrar confirmação de senha" }).click();
    await expect(Confirm).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Criar conta", exact: true }).click();
    await expect(page.getByText("As senhas não coincidem.")).toBeVisible();
    await page.goto("/auth/confirm?type=recovery&token_hash=token-recuperacao-apenas-teste");
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page).toHaveURL(/\/redefinir-senha$/);
    await page.getByLabel("Nova senha").fill("TesteEdU123");
    await Confirm.fill("Diferente123");
    await page.getByRole("button", { name: "Mostrar confirmação de senha" }).click();
    await expect(Confirm).toHaveValue("Diferente123");
    await page.getByRole("button", { name: "Redefinir senha" }).click();
    await expect(page.getByText("As senhas não coincidem.")).toBeVisible();
    await page.getByLabel("Nova senha").fill("TesteEdU123");
    await Confirm.fill("TesteEdU123");
    await page.getByRole("button", { name: "Redefinir senha" }).click();
    await expect(page).toHaveURL(/\/entrar\?redefinida=1$/);
});
