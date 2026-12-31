// Ícone do EdU //

export const EdUFavicon = "/Images/EdU.png";

// Ícones das Extras //

export function GetExtraFavicon(
    Logo: string | null | undefined,
    Files: readonly string[] = JSON.parse(process.env.EDU_FAVICON_FILES ?? "[]")
): string {
    if (!Logo || !/^[^/\\]+\.(png|jpe?g|webp|svg|avif|gif)$/i.test(Logo) || !Files.includes(Logo)) return EdUFavicon;
    return "/Images/" + encodeURIComponent(Logo);
}
