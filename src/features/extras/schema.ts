// Dependências //

import { z } from "zod";

// Campos básicos //

const Text = z.string().trim().min(1);
const OptionalText = z.string().nullable().optional();
const WebURL = z.string().refine(Value => {
    try {
        const Parsed = new URL(Value);
        return Parsed.protocol === "https:" || Parsed.protocol === "http:";
    } catch { return false; }
}, "URL HTTP(S) inválida");
const ContactURL = z.union([WebURL, z.string().regex(/^mailto:[^\s@]+@[^\s@]+$/)]);
const OptionalURL = WebURL.nullable().optional();
const Asset = z.string().regex(/^[^/\\]+\.(png|jpe?g|webp|svg|avif|gif)$/i).nullable().optional();
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional();

// Contatos //

export const ContactSchema = z.object({
    Name: Text, Type: Text, URL: ContactURL, Featured: z.boolean().default(false)
});

// Extra //

export const ExtraSchema = z.object({
    Id: z.string().regex(/^[A-Z]+-\d+$/),
    Slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    Name: Text, Category: Text, Description: Text,
    Type: Text, CategoryFilter: Text,
    Institute: z.array(Text), Interests: z.array(Text),
    Contacts: z.array(ContactSchema),
    Logo: Asset, Banner: Asset,
    Members: z.number().int().nonnegative().nullable().optional(),
    Founded: z.number().int().positive().nullable().optional(),
    Participation: z.object({ Text: OptionalText, Label: OptionalText, URL: OptionalURL }).nullable().optional(),
    Selection: z.object({ Start: Day, End: Day, Description: OptionalText, URL: OptionalURL }).nullable().optional(),
    Routine: z.object({ Audience: OptionalText, Workload: OptionalText, Meetings: OptionalText, Location: OptionalText }).nullable().optional(),
    Events: z.array(z.object({ Name: Text, Date: Day, Visibility: z.enum(["public", "internal"]).optional(), Time: OptionalText, Location: OptionalText, Description: OptionalText, URL: OptionalURL })).default([]),
    Sections: z.array(z.object({ Title: Text, Text: OptionalText, Label: OptionalText, URL: OptionalURL })).default([]),
    Areas: z.array(Text).default([]),
    Roles: z.array(z.object({ Name: Text, Icon: OptionalText, Task: OptionalText, Description: OptionalText, Skills: OptionalText, Tools: OptionalText, Training: OptionalText, Workload: OptionalText, Requirements: OptionalText, Project: OptionalText })).default([]),
    VerifiedAt: Day, CorrectionURL: OptionalURL
});

// Catálogo //

export const ExtraListSchema = z.array(ExtraSchema).superRefine((Extras, Context) => {
    const IDs = new Set<string>();
    const Slugs = new Set<string>();
    Extras.forEach((Extra, Index) => {
        if (IDs.has(Extra.Id)) Context.addIssue({ code: "custom", path: [Index, "Id"], message: "ID duplicado" });
        if (Slugs.has(Extra.Slug)) Context.addIssue({ code: "custom", path: [Index, "Slug"], message: "Slug duplicado" });
        IDs.add(Extra.Id);
        Slugs.add(Extra.Slug);
    });
});

// Tipos //

export type Extra = z.infer<typeof ExtraSchema>;
export type CatalogExtra = Pick<Extra, "Id" | "Slug" | "Name" | "Category" | "Description" | "Type" | "CategoryFilter" | "Institute" | "Interests" | "Logo" | "Areas" | "Contacts">;
