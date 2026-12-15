import { expect, test } from "@playwright/test";
import type { ObservationGroupSummary } from "@birdman/shared-types";
import { ObservationGroupSummarySchema } from "../packages/shared-types/src/schemas/observationGroup.schema";
import { ObservationGroupFamilyResponseSchema } from "../packages/shared-types/src/schemas/observationGroupFamily.schema";
import { ObservationGroupGenusResponseSchema } from "../packages/shared-types/src/schemas/observationGroupGenus.schema";
import { ObservationGroupSpeciesSchema } from "../packages/shared-types/src/schemas/observationGroupSpecies.schema";

test("summary relationships reference their schemas and retain their types", () => {
  const { families, genera, species } = ObservationGroupSummarySchema.properties;
  expect(families.items.$ref).toBe(`${ObservationGroupFamilyResponseSchema.$id}#`);
  expect(genera.items.$ref).toBe(`${ObservationGroupGenusResponseSchema.$id}#`);
  expect(species.items.$ref).toBe(`${ObservationGroupSpeciesSchema.$id}#`);

  const summary: ObservationGroupSummary = {
    observationGroupId: "group",
    name: "Birds",
    families: [{ familyId: "family", excluded: true }],
    genera: [{ genusId: "genus" }],
    species: [{ speciesId: "species" }],
  };
  expect(summary.families[0].familyId).toBe("family");

  // @ts-expect-error family relationships require a familyId
  const invalidFamily: ObservationGroupSummary["families"][number] = { excluded: true };
  // @ts-expect-error genus relationships require a string genusId
  const invalidGenus: ObservationGroupSummary["genera"][number] = { genusId: 1 };
  // @ts-expect-error species relationships do not accept unrelated properties
  const invalidSpecies: ObservationGroupSummary["species"][number] = { speciesId: "species", extra: true };
  expect([invalidFamily, invalidGenus, invalidSpecies]).toHaveLength(3);
});
