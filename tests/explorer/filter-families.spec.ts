import { expect, test } from "@playwright/test";

test("filters families by name or taxon ID", async ({ page }) => {
  await page.route("http://localhost:3000/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/users") {
      await route.fulfill({
        json: [{
          userId: "4926842444d149e0291b23531b5886ec269009c6dca04dfe435e50ca41cc27ed",
          displayName: "Birder",
        }],
      });
    } else if (pathname === "/journals" || pathname === "/observation-groups/summary") {
      await route.fulfill({ json: [] });
    } else {
      await route.fulfill({ status: 404, json: { detail: `Not found: ${pathname}` } });
    }
  });

  await page.goto("/birding-home");
  await page.getByRole("button", { name: "Observe Bird" }).click();

  const search = page.getByLabel("Filter Families:");
  const ducks = page.getByText("Ducks, Geese and Swans", { exact: true });
  const crows = page.getByText("Crows and Jays", { exact: true });
  await expect(ducks).toBeVisible();
  await expect(crows).toBeVisible();

  await search.fill("  DUCK  ");
  await expect(ducks).toBeVisible();
  await expect(crows).toHaveCount(0);

  await search.fill("CORVID");
  await expect(crows).toBeVisible();
  await expect(ducks).toHaveCount(0);

  await search.fill("no-such-family");
  await expect(ducks).toHaveCount(0);
  await expect(crows).toHaveCount(0);

  await search.clear();
  await expect(ducks).toBeVisible();
  await expect(crows).toBeVisible();
});
