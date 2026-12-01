import { expect, test } from "@playwright/test";
import { mockBirdApi } from "./helpers/mockBirdApi";

test("admin navigation switches between management routes", async ({
  page,
}) => {
  await mockBirdApi(page);
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "HABITATS" })).toBeVisible();
  await expect(page).toHaveURL(/\/habitats$/);
  await page.getByRole("link", { name: "Species" }).click();
  await expect(page.getByRole("heading", { name: "SPECIES" })).toBeVisible();
  await expect(page).toHaveURL(/\/species$/);
  await page.getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("heading", { name: "USERS" })).toBeVisible();
  await expect(page).toHaveURL(/\/users$/);
  await page.getByRole("link", { name: "Habitats" }).click();
  await expect(page.getByRole("heading", { name: "HABITATS" })).toBeVisible();
});

test("management routes render when opened directly", async ({ page }) => {
  await mockBirdApi(page);

  await page.goto("/species");
  await expect(page.getByRole("heading", { name: "SPECIES" })).toBeVisible();
  await page.goto("/users");
  await expect(page.getByRole("heading", { name: "USERS" })).toBeVisible();
  await page.goto("/habitats");
  await expect(page.getByRole("heading", { name: "HABITATS" })).toBeVisible();
});

test("observation group form loads species", async ({ page }) => {
  const { requests } = await mockBirdApi(page);
  await page.route("http://localhost:3000/observation-groups/summary", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.goto("/observationGroups");
  await page.getByRole("button", { name: "Add Group" }).click();

  await expect.poll(() =>
    requests.some((request) => request.method === "GET" && request.pathname === "/species"),
  ).toBe(true);
});

test("observation group form reports species loading failures", async ({ page }) => {
  await mockBirdApi(page);
  await page.route("http://localhost:3000/observation-groups/summary", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route("http://localhost:3000/species", (route) =>
    route.fulfill({ status: 500, body: "Species unavailable" }),
  );
  await page.goto("/observationGroups");
  await page.getByRole("button", { name: "Add Group" }).click();

  const dialog = page.getByRole("dialog", { name: "Add Observation Group" });
  await dialog.getByRole("button", { name: "Relationships" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Failed to load species", {
    timeout: 15_000,
  });
  await dialog.getByRole("button", { name: "Group Info" }).click();
  await expect(dialog.getByLabel("Name:")).toBeVisible();
});

test("observation group relationships search filters each taxon tab", async ({ page }) => {
  await mockBirdApi(page);
  await page.route("http://localhost:3000/observation-groups/summary", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route("http://localhost:3000/species", (route) =>
    route.fulfill({
      json: [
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
      ],
    }),
  );
  await page.goto("/observationGroups");
  await page.getByRole("button", { name: "Add Group" }).click();
  const dialog = page.getByRole("dialog", { name: "Add Observation Group" });
  await dialog.getByRole("button", { name: "Relationships" }).click();

  const search = dialog.getByLabel("Search taxa:");
  const families = dialog.locator("#families-tab");
  await search.fill("  DUCKS  ");
  await expect(families.getByText("Ducks, Geese and Swans")).toBeVisible();
  await expect(families.getByText("Crows and Jays")).toHaveCount(0);
  await search.fill("CORVIDAE");
  await expect(families.getByText("Crows and Jays")).toBeVisible();
  await expect(families.getByText("Ducks, Geese and Swans")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Family", exact: true }).click();
  await expect(search).toHaveValue("CORVIDAE");

  await dialog.getByRole("button", { name: "Genus", exact: true }).click();
  await expect(search).toHaveValue("");
  const genera = dialog.locator("#genera-tab");
  await search.fill("CORV");
  await expect(genera.getByText("Corvus", { exact: true })).toBeVisible();
  await expect(genera.getByText("Turdus", { exact: true })).toHaveCount(0);

  await dialog.getByRole("button", { name: "Species", exact: true }).click();
  await expect(search).toHaveValue("");
  const species = dialog.locator("#species-tab");
  await expect(species.getByText("American Robin")).toBeVisible();
  await search.fill("MIGRATORIUS");
  await expect(species.getByText("American Robin")).toBeVisible();
  await expect(species.getByText("American Crow")).toHaveCount(0);
  await search.fill("crow");
  await expect(species.getByText("American Crow")).toBeVisible();
  await expect(species.getByText("American Robin")).toHaveCount(0);
  await search.fill("no matching taxon");
  await expect(species.getByText("American Crow")).toHaveCount(0);
  await search.clear();
  await expect(species.getByText("American Robin")).toBeVisible();
  await expect(species.getByText("American Crow")).toBeVisible();
  await search.fill("crow");
  await dialog.getByRole("button", { name: "Family", exact: true }).click();
  await expect(search).toHaveValue("");
  await expect(families.getByText("Ducks, Geese and Swans")).toBeVisible();
});

test("observation group tabs preserve form values and allow saving", async ({ page }) => {
  await mockBirdApi(page);
  let created: Record<string, unknown> | undefined;
  await page.route("http://localhost:3000/observation-groups", async (route) => {
    if (route.request().method() === "POST") {
      created = route.request().postDataJSON();
      return route.fulfill({
        json: { ...created, observationGroupId: "group-1" },
      });
    }
    return route.fulfill({ json: [] });
  });
  await page.goto("/observationGroups");
  await page.getByRole("button", { name: "Add Group" }).click();

  const dialog = page.getByRole("dialog", { name: "Add Observation Group" });
  const name = dialog.getByLabel("Name:");
  await name.fill("Raptors");
  await dialog.getByRole("button", { name: "Relationships" }).click();
  await expect(name).toBeHidden();
  await dialog.getByRole("button", { name: "Group Info" }).click();
  await expect(name).toHaveValue("Raptors");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  expect(created).toEqual({ name: "Raptors", parentId: "" });
});

test("observation group update still loads and saves the selected group", async ({ page }) => {
  await mockBirdApi(page);
  let updated: Record<string, unknown> | undefined;
  const group = { observationGroupId: "group-1", name: "Raptors", parentId: "" };
  await page.route("http://localhost:3000/observation-groups**", async (route) => {
    const request = route.request();
    if (request.method() === "PUT") {
      updated = request.postDataJSON();
      return route.fulfill({ json: { ...group, ...updated } });
    }
    return route.fulfill({
      json: new URL(request.url()).pathname.endsWith("/group-1") ? group : [group],
    });
  });
  await page.goto("/observationGroups");
  await page.getByRole("row").filter({ hasText: "Raptors" })
    .getByRole("button", { name: "Update" }).click();

  const dialog = page.getByRole("dialog", { name: "Update Observation Group" });
  await expect(dialog.getByLabel("Name:")).toHaveValue("Raptors");
  await dialog.getByLabel("Name:").fill("Birds of Prey");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  expect(updated).toEqual({ name: "Birds of Prey", parentId: "" });
});

test("habitats can be created, updated, and deleted", async ({ page }) => {
  const { state, requests } = await mockBirdApi(page);
  await page.goto("/");

  await page.getByRole("button", { name: "Add Habitat" }).click();
  const addDialog = page.getByRole("dialog", { name: "Add Habitat" });
  await addDialog.getByLabel(/Habitat Code/).fill("forest");
  await addDialog.getByLabel(/Habitat Name/).fill("Forest");
  await addDialog.getByLabel(/Habitat Description/).fill("Woodland habitat");
  await addDialog.getByRole("button", { name: "Save" }).click();

  const createdRow = page.getByRole("row").filter({ hasText: "Forest" });
  await expect(createdRow).toBeVisible();
  expect(requests).toContainEqual({
    method: "POST",
    pathname: "/habitats",
    body: {
      code: "forest",
      name: "Forest",
      description: "Woodland habitat",
    },
  });

  await createdRow.getByRole("button", { name: "Update" }).click();
  const updateDialog = page.getByRole("dialog", { name: "Update Habitat" });
  await expect(updateDialog.getByLabel(/Habitat Name/)).toHaveValue("Forest");
  await updateDialog.getByLabel(/Habitat Name/).fill("Temperate Forest");
  await updateDialog.getByRole("button", { name: "Save" }).click();

  const updatedRow = page.getByRole("row").filter({
    hasText: "Temperate Forest",
  });
  await expect(updatedRow).toBeVisible();
  expect(requests).toContainEqual({
    method: "PUT",
    pathname: "/habitats/created-habitat",
    body: {
      code: "forest",
      name: "Temperate Forest",
      description: "Woodland habitat",
    },
  });

  await updatedRow.getByRole("button", { name: "Delete" }).click();
  await expect(updatedRow).toHaveCount(0);
  expect(requests).toContainEqual({
    method: "DELETE",
    pathname: "/habitats/created-habitat",
    body: undefined,
  });
  expect(state.habitats).toHaveLength(0);
});

test("species can be created, updated, and deleted", async ({ page }) => {
  const { state, requests } = await mockBirdApi(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Species" }).click();
  await page.getByRole("button", { name: "Add Species" }).click();

  const dialog = page.getByRole("dialog", { name: "Add Species" });
  await dialog.getByLabel(/Species Name/).fill("American Robin");
  await dialog.getByLabel(/Family/).selectOption("turdidae");
  await dialog.getByLabel(/Genus/).selectOption("turdus");
  await dialog.getByLabel(/Locale Name/).fill("Robin");
  await dialog.getByLabel(/Length Min/).fill("20");
  await dialog.getByLabel(/Length Max/).fill("25");
  await dialog.getByLabel(/Weight Min/).fill("70");
  await dialog.getByLabel(/Weight Max/).fill("80");
  await dialog.getByLabel(/Wingspan Min/).fill("30");
  await dialog.getByLabel(/Wingspan Max/).fill("40");
  await dialog.getByRole("button", { name: "Save" }).click();

  const createdRow = page.getByRole("row").filter({
    hasText: "American Robin",
  });
  await expect(createdRow).toBeVisible();
  expect(
    requests.find(
      (request) =>
        request.method === "POST" && request.pathname === "/species",
    )?.body,
  ).toMatchObject({
    speciesName: "American Robin",
    family: "turdidae",
    genus: "turdus",
    localeName: "Robin",
  });

  await createdRow.getByRole("button", { name: "Update" }).click();
  const updateDialog = page.getByRole("dialog", { name: "Update Species" });
  await expect(updateDialog.getByLabel(/Species Name/)).toHaveValue(
    "American Robin",
  );
  await expect(updateDialog.getByLabel(/Family/)).toHaveValue("turdidae");
  await expect(updateDialog.getByLabel(/Genus/)).toHaveValue("turdus");
  await updateDialog.getByLabel(/Locale Name/).fill("North American Robin");
  await updateDialog.getByRole("button", { name: "Save" }).click();

  const updatedRow = page.getByRole("row").filter({
    hasText: "North American Robin",
  });
  await expect(updatedRow).toBeVisible();
  expect(
    requests.find(
      (request) =>
        request.method === "PUT" &&
        request.pathname === "/species/created-species",
    )?.body,
  ).toMatchObject({ localeName: "North American Robin" });

  await updatedRow.getByRole("button", { name: "Delete" }).click();
  await expect(updatedRow).toHaveCount(0);
  expect(requests).toContainEqual({
    method: "DELETE",
    pathname: "/species/created-species",
    body: undefined,
  });
  expect(state.species).toHaveLength(0);
});
