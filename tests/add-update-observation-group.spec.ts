import { expect, test, type Page } from "@playwright/test";
import { mockBirdApi } from "./helpers/mockBirdApi";
import {
  cleanChildSpecies,
  cleanFamilyGenera,
} from "../apps/birdman-admin/src/util";
import type { TaxonSpecies } from "@birdman/shared-types";

const API = "http://localhost:3000";

const species = [
  {
    speciesId: "robin",
    speciesName: "turdus-migratorius",
    localeName: "American Robin",
    scientificName: "Turdus migratorius",
    family: { familyId: "turdidae", name: "Thrushes" },
    genus: { genusId: "turdus", name: "Turdus" },
    habitats: [],
  },
  {
    speciesId: "crow",
    speciesName: "corvus-brachyrhynchos",
    localeName: "American Crow",
    scientificName: "Corvus brachyrhynchos",
    family: { familyId: "corvidae", name: "Crows and Jays" },
    genus: { genusId: "corvus", name: "Corvus" },
    habitats: [],
  },
];

async function openRelationships(page: Page) {
  await mockBirdApi(page);
  await page.route(`${API}/observation-groups/summary`, (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route(`${API}/observation-groups`, (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route(`${API}/species`, (route) => route.fulfill({ json: species }));
  await page.goto("/observationGroups");
  await page.getByRole("button", { name: "Add Group" }).click();

  const dialog = page.getByRole("dialog", { name: "Add Observation Group" });
  await dialog.getByRole("button", { name: "Relationships" }).click();

  // Clicking a card (by its label) toggles the taxon; the checkbox reflects state.
  const card = (tabId: string, name: string) =>
    dialog.locator(`#${tabId}`).locator("div.cursor-pointer").filter({ hasText: name });
  const checkbox = (tabId: string, name: string) =>
    card(tabId, name).locator("input[type=checkbox]");
  const toggle = (tabId: string, name: string) =>
    card(tabId, name).getByText(name, { exact: true }).click();
  const openTab = (tab: "Family" | "Genus" | "Species") =>
    dialog.getByRole("button", { name: tab, exact: true }).click();

  return { dialog, checkbox, toggle, openTab };
}

test("observation group dialog renders both tabs", async ({ page }) => {
  const { dialog } = await openRelationships(page);

  await expect(dialog.getByRole("button", { name: "Group Info" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Relationships" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(dialog.getByRole("button", { name: "Family", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("family can be selected and deselected", async ({ page }) => {
  const { checkbox, toggle } = await openRelationships(page);

  await expect(checkbox("families-tab", "Thrushes")).not.toBeChecked();
  await toggle("families-tab", "Thrushes");
  await expect(checkbox("families-tab", "Thrushes")).toBeChecked();
  await expect(checkbox("families-tab", "Crows and Jays")).not.toBeChecked();
  await toggle("families-tab", "Thrushes");
  await expect(checkbox("families-tab", "Thrushes")).not.toBeChecked();
});

test("genus can be selected and deselected without a selected parent family", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await openTab("Genus");
  await toggle("genera-tab", "Turdus");
  await expect(checkbox("genera-tab", "Turdus")).toBeChecked();
  await toggle("genera-tab", "Turdus");
  await expect(checkbox("genera-tab", "Turdus")).not.toBeChecked();
});

test("genus under a selected family is inherited and can be excluded and restored", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await toggle("families-tab", "Thrushes");
  await openTab("Genus");
  await expect(checkbox("genera-tab", "Turdus")).toBeChecked();
  await expect(checkbox("genera-tab", "Corvus")).not.toBeChecked();

  // Excluded: record is kept but the genus is no longer selected.
  await toggle("genera-tab", "Turdus");
  await expect(checkbox("genera-tab", "Turdus")).not.toBeChecked();

  // Removing the exclusion restores inheritance from the family.
  await toggle("genera-tab", "Turdus");
  await expect(checkbox("genera-tab", "Turdus")).toBeChecked();
});

test("excluded genus excludes its species while the family stays selected", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await toggle("families-tab", "Thrushes");
  await openTab("Species");
  await expect(checkbox("species-tab", "American Robin")).toBeChecked();

  await openTab("Genus");
  await toggle("genera-tab", "Turdus");
  await openTab("Species");
  await expect(checkbox("species-tab", "American Robin")).not.toBeChecked();

  await expect(checkbox("species-tab", "American Crow")).not.toBeChecked();
});

test("deselecting the family clears inherited genus and species", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await toggle("families-tab", "Thrushes");
  await toggle("families-tab", "Thrushes");
  await openTab("Genus");
  await expect(checkbox("genera-tab", "Turdus")).not.toBeChecked();
  await openTab("Species");
  await expect(checkbox("species-tab", "American Robin")).not.toBeChecked();
});

test("species under a selected family can be excluded and restored", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await toggle("families-tab", "Crows and Jays");
  await openTab("Species");
  await expect(checkbox("species-tab", "American Crow")).toBeChecked();

  await toggle("species-tab", "American Crow");
  await expect(checkbox("species-tab", "American Crow")).not.toBeChecked();

  await toggle("species-tab", "American Crow");
  await expect(checkbox("species-tab", "American Crow")).toBeChecked();
});

test("species without a selected parent can be selected directly", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await openTab("Species");
  await expect(checkbox("species-tab", "American Robin")).not.toBeChecked();
  await toggle("species-tab", "American Robin");
  await expect(checkbox("species-tab", "American Robin")).toBeChecked();
  await expect(checkbox("species-tab", "American Crow")).not.toBeChecked();
  await toggle("species-tab", "American Robin");
  await expect(checkbox("species-tab", "American Robin")).not.toBeChecked();
});

test("selecting a family removes previously selected child species records", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await openTab("Species");
  await toggle("species-tab", "American Robin");
  await toggle("species-tab", "American Crow");
  await expect(checkbox("species-tab", "American Robin")).toBeChecked();

  // Robin's selection is now implied by its family, so its own record should be dropped.
  await openTab("Family");
  await toggle("families-tab", "Thrushes");
  await toggle("families-tab", "Thrushes");

  await openTab("Species");
  await expect(checkbox("species-tab", "American Robin")).not.toBeChecked();
  await expect(checkbox("species-tab", "American Crow")).toBeChecked();
});

test("family cleanup removes child records but keeps exclusions only on selection", () => {
  const genera = [
    { taxonId: "g1", familyId: "f1" },
    { taxonId: "g2", familyId: "f1" },
    { taxonId: "g3", familyId: "f2" },
  ];
  const relatedGenera = [
    { genusId: "g1" },
    { genusId: "g2", excluded: true },
    { genusId: "g3" },
  ];
  const taxa: TaxonSpecies[] = [
    { taxonId: "s1", name: "s1", scientificName: "", rank: "species", genusId: "g1", familyId: "f1" },
    { taxonId: "s2", name: "s2", scientificName: "", rank: "species", genusId: "g2", familyId: "f1" },
    { taxonId: "s3", name: "s3", scientificName: "", rank: "species", genusId: "g3", familyId: "f2" },
  ];
  const relatedSpecies = [
    { speciesId: "s1" },
    { speciesId: "s2", excluded: true },
    { speciesId: "s3" },
  ];
  const family = { rank: "family" as const, taxonId: "f1" };

  expect(cleanFamilyGenera(relatedGenera, genera, "f1", true)).toEqual([
    { genusId: "g2", excluded: true }, { genusId: "g3" },
  ]);
  expect(cleanFamilyGenera(relatedGenera, genera, "f1", false)).toEqual([{ genusId: "g3" }]);
  expect(cleanChildSpecies(relatedSpecies, taxa, family, true)).toEqual([
    { speciesId: "s2", excluded: true }, { speciesId: "s3" },
  ]);
  expect(cleanChildSpecies(relatedSpecies, taxa, family, false)).toEqual([{ speciesId: "s3" }]);
  expect(cleanChildSpecies(relatedSpecies, taxa, { rank: "genus", taxonId: "g2" }, true)).toEqual(relatedSpecies);
  expect(cleanChildSpecies(relatedSpecies, taxa, { rank: "genus", taxonId: "g2" }, false)).toEqual([
    { speciesId: "s1" }, { speciesId: "s3" },
  ]);
  expect(cleanChildSpecies(relatedSpecies, taxa, { rank: "genus", taxonId: "g1" }, true)).toEqual([
    { speciesId: "s2", excluded: true }, { speciesId: "s3" },
  ]);
});

test("selecting a family retains child exclusions; deselecting clears them", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await openTab("Genus");
  await toggle("genera-tab", "Turdus");
  await openTab("Species");
  await toggle("species-tab", "American Robin");
  await expect(checkbox("species-tab", "American Robin")).not.toBeChecked();

  await openTab("Family");
  await toggle("families-tab", "Thrushes");
  await openTab("Species");
  await expect(checkbox("species-tab", "American Robin")).not.toBeChecked();

  await openTab("Family");
  await toggle("families-tab", "Thrushes");
  await toggle("families-tab", "Thrushes");
  await openTab("Species");
  await expect(checkbox("species-tab", "American Robin")).toBeChecked();
});

test("deselecting a genus clears species exclusions without affecting other families", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await toggle("families-tab", "Thrushes");
  await toggle("families-tab", "Crows and Jays");
  await openTab("Species");
  await toggle("species-tab", "American Robin");
  await toggle("species-tab", "American Crow");
  await openTab("Genus");
  await toggle("genera-tab", "Turdus");
  await toggle("genera-tab", "Turdus");
  await openTab("Species");
  await expect(checkbox("species-tab", "American Robin")).toBeChecked();
  await expect(checkbox("species-tab", "American Crow")).not.toBeChecked();
});

test("species can be independently selected within an excluded genus", async ({ page }) => {
  const { checkbox, toggle, openTab } = await openRelationships(page);

  await toggle("families-tab", "Thrushes");
  await openTab("Genus");
  await toggle("genera-tab", "Turdus");
  await openTab("Species");
  await toggle("species-tab", "American Robin");
  await expect(checkbox("species-tab", "American Robin")).toBeChecked();
  await toggle("species-tab", "American Robin");
  await expect(checkbox("species-tab", "American Robin")).not.toBeChecked();
});
