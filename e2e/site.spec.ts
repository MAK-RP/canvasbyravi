import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/", "/articles", "/articles/read-a-balance-sheet-like-a-story", "/topics/philosophy-spirituality", "/watch", "/community",
  "/community/what-my-grandmothers-ledger-taught-me", "/submit", "/about", "/search", "/privacy", "/terms", "/disclaimer",
  "/cookies", "/contributors", "/grievance",
];

for (const path of PAGES) {
  test(`${path} is sound`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("every internal link leads somewhere", async ({ request, page }) => {
  const seen = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const href of await page.locator('a[href^="/"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")!))) seen.add(href);
  }
  for (const href of seen) expect((await request.get(href)).status(), href).toBe(200);
});

test("unknown addresses show our own 404", async ({ page }) => {
  const response = await page.goto("/nothing/here");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page isn't here");
  await expect(page.getByRole("banner")).toBeVisible();
});

test("search finds an article by a word in its text", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("searchbox").fill("cheque");
  await page.getByRole("dialog").getByRole("link", { name: /The OTP you should never read aloud/ }).click();
  await expect(page).toHaveURL(/the-otp/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the submission form explains mistakes and keeps the draft", async ({ page }) => {
  await page.goto("/submit");
  await page.getByRole("button", { name: "Send for review" }).click();
  await expect(page.getByText("Write at least 200 words.")).toBeVisible();
  await expect(page.getByLabel("Name to publish with")).toBeFocused();
  await page.getByLabel("Title").fill("A lesson from a long queue");
  await page.reload();
  await expect(page.getByLabel("Title")).toHaveValue("A lesson from a long queue");
});

test("nothing is requested from YouTube before play", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (r) => !r.url().startsWith("http://localhost") && !r.url().startsWith("data:") && outside.push(r.url()));
  await page.goto("/watch", { waitUntil: "networkidle" });
  expect(outside).toEqual([]);
  await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "player" }));
  await page.getByRole("button", { name: /Falling Behind/ }).click();
  await expect(page.getByRole("dialog").locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/O2atm3yDOxU/);
  await expect.poll(() => outside.length).toBeGreaterThan(0);
});

test("placeholder content stays out of search engines", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/articles/read-a-balance");
});

test("menu opens on a phone", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL("/about");
});

test("an article offers more to read, during and after", async ({ page }) => {
  await page.goto("/articles/the-otp-you-should-never-read-aloud");
  const bar = page.getByRole("complementary", { name: "Next article" });
  await expect(bar).toBeHidden();
  await page.getByRole("heading", { name: "What to do in the moment" }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 300);
  await expect(bar.getByRole("link")).toBeVisible();
  await bar.getByRole("button", { name: "Hide this bar" }).click();
  await expect(bar).toBeHidden();
  await expect(page.getByRole("complementary", { name: "More to explore" }).getByRole("link")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Topics" }).getByRole("link")).toHaveCount(7);
  await page.getByRole("link", { name: /Read this next/ }).click();
  await expect(page).not.toHaveURL(/the-otp/);
  await expect(page.locator("h1")).toBeVisible();
});
