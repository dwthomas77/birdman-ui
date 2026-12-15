import { expect, test } from "@playwright/test";
import { mockBirdApi } from "./helpers/mockBirdApi";

const api = "http://localhost:3000";
const robin = {
  speciesId: "robin-id",
  speciesName: "turdus-migratorius",
  localeName: "American Robin",
  scientificName: "Turdus migratorius",
  family: { familyId: "turdidae", name: "Thrushes" },
  genus: { genusId: "turdus", name: "Turdus" },
  habitats: [],
};

test("creates a group with selected species IDs", async ({ page }) => {
  await mockBirdApi(page);
  await page.route(`${api}/species`, (route) => route.fulfill({ json: [robin] }));
  let request: unknown;
  await page.route(`${api}/observation-groups`, (route) => {
    request = route.request().postDataJSON();
    return route.fulfill({ json: { observationGroupId: "new", name: "Birds" } });
  });
  await page.goto("/observationGroups");
  await page.getByRole("button", { name: "Add Group" }).click();
  const dialog = page.getByRole("dialog", { name: "Add Observation Group" });
  await dialog.getByLabel("Name:").fill("Birds");
  await dialog.getByRole("button", { name: "Relationships" }).click();
  await dialog.getByRole("button", { name: "Species", exact: true }).click();
  await dialog.getByText("American Robin", { exact: true }).click();
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  expect(request).toEqual({
    name: "Birds",
    parentId: "",
    families: [],
    genera: [],
    species: [{ speciesId: "robin-id" }],
  });
});

test("loads existing relationships and saves cleaned exclusions with species IDs", async ({ page }) => {
  await mockBirdApi(page);
  await page.route(`${api}/species`, (route) => route.fulfill({ json: [robin] }));
  const group = {
    observationGroupId: "group-1",
    name: "Birds",
    parentId: "",
    families: [{ familyId: "turdidae" }],
    genera: [],
    species: [{ speciesId: "robin-id", excluded: true }],
  };
  await page.route(`${api}/observation-groups/summary`, (route) =>
    route.fulfill({ json: [group] }),
  );
  const requests: unknown[] = [];
  await page.route(`${api}/observation-groups/group-1`, (route) => {
    if (route.request().method() === "PUT") {
      requests.push(route.request().postDataJSON());
    }
    return route.fulfill({ json: group });
  });
  await page.goto("/observationGroups");
  await page.getByRole("row").filter({ hasText: "Birds" })
    .getByRole("button", { name: "Update" }).click();
  const dialog = page.getByRole("dialog", { name: "Update Observation Group" });
  await expect(dialog.getByLabel("Name:")).toHaveValue("Birds");
  await dialog.getByRole("button", { name: "Relationships" }).click();
  await dialog.getByRole("button", { name: "Species", exact: true }).click();
  const robinCard = dialog.locator("#species-tab div.cursor-pointer").filter({ hasText: "American Robin" });
  await expect(robinCard.locator("input")).not.toBeChecked();
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  expect(requests[0]).toEqual({
    name: "Birds",
    parentId: "",
    families: [{ familyId: "turdidae" }],
    genera: [],
    species: [{ speciesId: "robin-id", excluded: true }],
  });

  await page.getByRole("row").filter({ hasText: "Birds" })
    .getByRole("button", { name: "Update" }).click();
  await dialog.getByRole("button", { name: "Relationships" }).click();
  await dialog.getByRole("button", { name: "Family", exact: true }).click();
  await dialog.getByText("Thrushes", { exact: true }).click();
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  expect(requests[1]).toEqual({
    name: "Birds",
    parentId: "",
    families: [],
    genera: [],
    species: [],
  });
});

test("does not allow editing when a related species cannot be resolved", async ({ page }) => {
  await mockBirdApi(page);
  const group = {
    observationGroupId: "group-1",
    name: "Birds",
    families: [],
    genera: [],
    species: [{ speciesId: "missing" }],
  };
  await page.route(`${api}/observation-groups/summary`, (route) =>
    route.fulfill({ json: [group] }),
  );
  await page.route(`${api}/observation-groups/group-1`, (route) =>
    route.fulfill({ json: group }),
  );
  await page.goto("/observationGroups");
  await page.getByRole("row").filter({ hasText: "Birds" })
    .getByRole("button", { name: "Update" }).click();
  const dialog = page.getByRole("dialog", { name: "Update Observation Group" });
  await expect(dialog.getByRole("alert")).toContainText("Species with ID missing was not found");
  await expect(dialog.getByRole("button", { name: "Save" })).toHaveCount(0);
});

test("does not replace missing relationship data with empty arrays", async ({ page }) => {
  await mockBirdApi(page);
  const group = { observationGroupId: "group-1", name: "Birds" };
  await page.route(`${api}/observation-groups/summary`, (route) =>
    route.fulfill({ json: [group] }),
  );
  await page.route(`${api}/observation-groups/group-1`, (route) =>
    route.fulfill({ json: group }),
  );
  await page.goto("/observationGroups");
  await page.getByRole("row").filter({ hasText: "Birds" })
    .getByRole("button", { name: "Update" }).click();
  const dialog = page.getByRole("dialog", { name: "Update Observation Group" });
  await expect(dialog.getByRole("alert")).toContainText("relationship data is incomplete");
  await expect(dialog.getByRole("button", { name: "Save" })).toHaveCount(0);
});

test("does not save when species cannot be loaded", async ({ page }) => {
  await mockBirdApi(page);
  let saved = false;
  await page.route(`${api}/species`, (route) =>
    route.fulfill({ status: 500, body: "Species unavailable" }),
  );
  await page.route(`${api}/observation-groups`, (route) => {
    saved = true;
    return route.fulfill({ json: { observationGroupId: "new", name: "Birds" } });
  });
  await page.goto("/observationGroups");
  await page.getByRole("button", { name: "Add Group" }).click();
  const dialog = page.getByRole("dialog", { name: "Add Observation Group" });
  await dialog.getByLabel("Name:").fill("Birds");
  await dialog.getByRole("button", { name: "Relationships" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Failed to load species", { timeout: 15_000 });
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByText("Species must be loaded before saving relationships.")).toBeVisible();
  expect(saved).toBe(false);
});
