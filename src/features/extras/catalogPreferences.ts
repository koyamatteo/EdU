// Preferências locais do catálogo //

export const PreviewSpanOptions = ["All", "1", "2", "3", "4"] as const;
export type PreviewSpan = typeof PreviewSpanOptions[number];

export const CatalogPreferenceKeys = {
    Hover: "EdU:Catalog:HoverPreview",
    Span: "EdU:Catalog:PreviewSpan"
} as const;

export function ParsePreviewSpan(Value: string | null): PreviewSpan {
    return PreviewSpanOptions.find(Option => Option === Value) ?? "All";
}

export function ParseHoverPreview(Value: string | null): boolean {
    return Value !== "false";
}
