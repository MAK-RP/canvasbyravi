import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/", "/blogs", "/blogs/is-your-trash-putting-your-business-at-risk", "/domains/mind-life-spirituality", "/audios-videos", "/friend-circle",
  "/friend-circle/what-my-grandmothers-ledger-taught-me", "/submit", "/about", "/search", "/privacy", "/terms", "/disclaimer",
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
  await page.getByRole("searchbox").fill("shredder");
  await page.getByRole("dialog").getByRole("link", { name: /Is Your Trash Putting Your Business at Risk/ }).click();
  await expect(page).toHaveURL(/is-your-trash/);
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

test("the contact form explains mistakes, sends nothing yet and shows no address", async ({ page }) => {
  await page.goto("/about");
  const form = page.locator("form.contact");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByText("Enter your name.")).toBeVisible();
  await expect(form.getByLabel("Your name")).toBeFocused();
  await form.getByLabel("Your name").fill("Asha");
  await form.getByLabel("Email for the reply").fill("asha@example.com");
  await form.getByLabel("Your message").fill("Hello Ravi, thank you for the article.");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByText("nothing was sent")).toBeVisible();
  await expect(form.getByLabel("Your message")).toHaveValue(/thank you/);
  await expect(page.locator("a[href^='mailto:']")).toHaveCount(0);
});

test("nothing is requested from YouTube before play", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (r) => !r.url().startsWith("http://localhost") && !r.url().startsWith("data:") && outside.push(r.url()));
  await page.goto("/audios-videos", { waitUntil: "networkidle" });
  expect(outside).toEqual([]);
  await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "player" }));
  await page.getByRole("button", { name: /Falling Behind/ }).click();
  await expect(page.getByRole("dialog").locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/O2atm3yDOxU/);
  await expect.poll(() => outside.length).toBeGreaterThan(0);
});

test("placeholder content stays out of search engines", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/blogs/otp-kisi");
});

test("menu opens on a phone", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Blogs" }).click();
  await expect(page).toHaveURL("/blogs");
});

test("an article offers more to read, during and after", async ({ page }) => {
  await page.goto("/blogs/is-your-trash-putting-your-business-at-risk");
  const bar = page.getByRole("complementary", { name: "Next article" });
  await expect(bar).toBeHidden();
  await page.getByRole("heading", { name: "How to protect yourself" }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 300);
  await expect(bar.getByRole("link")).toBeVisible();
  await bar.getByRole("button", { name: "Hide this bar" }).click();
  await expect(bar).toBeHidden();
  await expect(page.getByRole("complementary", { name: "More to explore" }).getByRole("link")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Topics" }).getByRole("link")).toHaveCount(6);
  await page.getByRole("link", { name: /Read this next/ }).click();
  await expect(page).not.toHaveURL(/is-your-trash/);
  await expect(page.locator("h1")).toBeVisible();
});

test("friend circle and blogs can be filtered", async ({ page }) => {
  await page.goto("/friend-circle");
  await page.getByRole("button", { name: "Guest Contributions" }).click();
  await expect(page.getByText("1 contribution", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Collaborations" }).click();
  await expect(page.getByText("Nothing here yet for that choice.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("2 contributions", { exact: true })).toBeVisible();
  await page.goto("/blogs");
  await page.getByLabel("Language").selectOption("hi");
  await page.getByRole("link", { name: /OTP किसी को/ }).click();
  await expect(page.locator("h1")).toHaveAttribute("lang", "hi");
  await page.goto("/audios-videos");
  await page.getByLabel("Domain").selectOption("finance-investing");
  await expect(page.getByText("13 recordings", { exact: true })).toBeVisible();
});

for (const [name, width, height] of [["a small phone", 320, 568], ["a phone held sideways", 844, 390], ["a tablet", 768, 1024], ["a large monitor", 1920, 1080]] as const)
  test(`every page fits ${name}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "The sizes are set here, so one run is enough");
    await page.setViewportSize({ width, height });
    for (const path of ["/", "/blogs", "/blogs/is-your-trash-putting-your-business-at-risk", "/audios-videos", "/friend-circle", "/domains/governance-risk", "/submit", "/about"]) {
      await page.goto(path);
      const outside = await page.evaluate(() => {
        const edge = document.documentElement.clientWidth + 1;
        // Rows that scroll sideways on purpose are left out.
        const inRow = (el: Element) => !!el.closest(".reel, .chips, .dock ul, .scroll, [aria-hidden=true], .trap, .skip, dialog");
        return [...document.querySelectorAll("h1, h2, h3, p, a, b, button, input, select, textarea")]
          .filter((el) => !inRow(el) && el.getBoundingClientRect().width > 0 && (el.getBoundingClientRect().right > edge || el.getBoundingClientRect().left < -1))
          .map((el) => `${el.tagName} ${el.textContent?.slice(0, 30)}`);
      });
      expect(outside, path).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
    }
  });
