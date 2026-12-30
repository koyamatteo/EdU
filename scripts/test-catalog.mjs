// Dependências //

import { test } from "node:test";
import assert from "node:assert/strict";
import { RawExtras } from "../src/data/extras.ts";
import { ExtraListSchema } from "../src/features/extras/schema.ts";
import { EmptyFilters, GetMatchingExtras } from "../src/features/extras/search.ts";

// Registros //

const Extras = ExtraListSchema.parse(RawExtras);

// Validação //

test("Amostra válida, IDs e slugs únicos", () => {
    assert.equal(Extras.length, 10);
    assert.equal(new Set(Extras.map(Extra => Extra.Id)).size, Extras.length);
    assert.equal(new Set(Extras.map(Extra => Extra.Slug)).size, Extras.length);
    assert.equal(ExtraListSchema.safeParse([...RawExtras, RawExtras[0]]).success, false);
});

// Pesquisa //

const Find = (Filters = {}) => GetMatchingExtras(Extras, { ...EmptyFilters, ...Filters });

test("Busca sem filtros e busca por nome", () => {
    assert.equal(Find().length, 10);
    assert.deepEqual(Find({ Search: "antenadohz" }).map(Extra => Extra.Slug), ["antenadohz"]);
    assert.equal(Find({ Search: "xxxxxzzzzzz" }).length, 0);
});

test("Busca com acentos e pequenas variações", () => {
    assert.ok(Find({ Search: "empresa júnior" }).length > 0);
    assert.deepEqual(Find({ Search: "empresa junior" }), Find({ Search: "empresa júnior" }));
    assert.deepEqual(Find({ Search: "empresa juniores" }), Find({ Search: "empresa júnior" }));
});

// Filtros //

test("Categoria, instituto e interesses acumulam filtros", () => {
    assert.deepEqual(Find({ Category: "Competição" }), Extras.filter(Extra => Extra.CategoryFilter === "Competição"));
    const Expected = Extras.filter(Extra => Extra.Institute.includes("FEEC") && Extra.Interests.includes("Engenharia"));
    assert.ok(Expected.length > 0);
    assert.deepEqual(Find({ Institute: "FEEC", Interests: ["Engenharia"] }), Expected);
});
