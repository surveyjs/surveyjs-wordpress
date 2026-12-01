// An asset registered without a version gets ?ver=<WordPress version>, so after a plugin update browsers and CDNs keep serving the old library file.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { test, expect } = require("@playwright/test");

const WP_CONTAINER = process.env.WP_CONTAINER;
const PLUGIN_ASSET = /\/wp-content\/plugins\/(surveyjs|surveyjs-forms-addon)\/.+\.(js|css|json)$/;
const LIBRARY = "/wp-content/plugins/surveyjs/libs/library/";

function fixture(...args) {
  const output = execFileSync("docker", ["exec", "-i", WP_CONTAINER, "php", "--", ...args.map(String)], {
    input: fs.readFileSync(path.join(__dirname, "fixtures/asset-versions.php")),
    stdio: ["pipe", "pipe", "ignore"]
  });
  return JSON.parse(output.toString().trim().split("\n").pop());
}

function trackPluginAssets(page) {
  const urls = new Set();
  page.on("request", request => {
    const url = new URL(request.url());
    if (PLUGIN_ASSET.test(url.pathname)) urls.add(url.href);
  });
  return urls;
}

async function visit(page, url) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

test.describe("plugin asset URLs", () => {
  test.skip(!WP_CONTAINER, "Set WP_CONTAINER to the WordPress container name to create the test form and page");

  let site;

  test.beforeAll(() => {
    site = fixture("create");
  });

  test.afterAll(() => {
    if (site) fixture("cleanup", site.formId, site.postId);
  });

  test("carry the plugin or library version instead of the WordPress version", async ({ page }) => {
    const urls = trackPluginAssets(page);
    await visit(page, site.postUrl);
    await expect(page.getByLabel("What is your name?")).toBeVisible();
    await visit(page, `/wp-admin/admin.php?page=surveyjs_editor&id=${site.formId}`);
    await page.locator(".monaco-editor").first().waitFor({ state: "attached" });
    await page.waitForLoadState("networkidle");
    await visit(page, "/?surveyjs_preview=1");
    await visit(page, `/wp-admin/admin.php?page=surveyjs_results&id=${site.formId}`);
    await visit(page, `/wp-admin/admin.php?page=surveyjs_results&id=${site.formId}&view=chart`);
    await page.goto(`/wp-admin/post.php?post=${site.postId}&action=edit`);
    await page.waitForFunction(() => window.wp?.blocks?.getBlockType("sjs/gutenberg-block"));

    const header = (await (await page.request.get(`${LIBRARY}survey.core.min.js`)).text()).slice(0, 300);
    const libraryVersion = header.match(/ v(\d+\.\d+\.\d+\S*)/)[1];

    const found = [...urls];
    for (const file of ["survey.core.min.js", "survey-js-ui.min.js", "survey.linter.min.js", "survey.i18n.min.js", "survey-core.min.css"]) {
      expect(found.some(url => url.includes(LIBRARY + file)), file).toBe(true);
    }
    const wrong = found.filter(url => {
      const ver = new URL(url).searchParams.get("ver");
      return !ver || ver === site.wpVersion || (url.includes(LIBRARY) && ver !== libraryVersion);
    });
    expect(wrong).toEqual([]);
  });
});
