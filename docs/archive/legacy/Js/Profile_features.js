// Configurações - Elementos //

const SettingsButton = document.querySelector(".SettingsButton");
const Settings = document.querySelector(".SettingsPopUp");
const SystemTheme = window.matchMedia("(prefers-color-scheme: dark)");

// Configurações - Preferências deste navegador //

function ReadSetting(Key, Options, Default) {
    try {
        const Value = localStorage.getItem(Key);
        if (Options.includes(Value)) return Value;
    } catch {
        // Com o armazenamento bloqueado, a página continua funcionando.
    }

    return Default;
}

function SaveSettings() {
    try {
        localStorage.setItem("EdU:Theme", Settings.elements.Theme.value);
        localStorage.setItem("EdU:Profile:TextSize", Settings.elements.TextSize.value);
    } catch {
        // As opções continuam ativas enquanto a página estiver aberta.
    }
}

// Configurações - Texto e tema //

function ApplySettings() {
    const Theme = Settings.elements.Theme.value;
    const Dark = Theme === "Dark" || (Theme === "Auto" && SystemTheme.matches);
    const Large = Settings.elements.TextSize.value === "Large";

    document.documentElement.classList.toggle("Dark", Dark);
    document.documentElement.classList.toggle("LargeText", Large);
}

Settings.elements.Theme.value = ReadSetting("EdU:Theme", ["Auto", "Dark", "Light"], "Auto");
Settings.elements.TextSize.value = ReadSetting("EdU:Profile:TextSize", ["Default", "Large"], "Default");
ApplySettings();

Settings.addEventListener("change", function () {
    ApplySettings();
    SaveSettings();
});

SystemTheme.addEventListener("change", ApplySettings);

Settings.querySelector(".ResetSettings").addEventListener("click", function () {
    Settings.reset();
    ApplySettings();
    SaveSettings();
});

// Configurações - Abertura e fechamento //

function CloseSettings(ReturnFocus = false) {
    Settings.hidden = true;
    SettingsButton.setAttribute("aria-expanded", "false");
    if (ReturnFocus) SettingsButton.focus();
}

SettingsButton.addEventListener("click", function () {
    if (!Settings.hidden) {
        CloseSettings(true);
        return;
    }

    Settings.hidden = false;
    SettingsButton.setAttribute("aria-expanded", "true");
    Settings.scrollTop = 0;
    Settings.querySelector(".CloseSettings").focus({ preventScroll: true });
});

Settings.querySelector(".CloseSettings").addEventListener("click", function () {
    CloseSettings(true);
});

document.addEventListener("keydown", function (Event) {
    if (!Settings.hidden && Event.key === "Escape") CloseSettings(true);
});

function CloseOutside(Event) {
    if (Settings.hidden || Settings.contains(Event.target) || SettingsButton.contains(Event.target)) return;
    CloseSettings();
}

document.addEventListener("click", CloseOutside);
document.addEventListener("focusin", CloseOutside);
