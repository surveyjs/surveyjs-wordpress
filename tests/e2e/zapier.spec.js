const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { test, expect } = require("@playwright/test");
const { uniqueName, createSurvey, deleteSurveys, submitTimeFields } = require("./helpers");

const WP_CONTAINER = process.env.WP_CONTAINER;
const MU_PLUGIN = "/var/www/html/wp-content/mu-plugins/surveyjs-e2e-zapier-mock.php";
const SETTINGS_URL = "/wp-admin/admin.php?page=surveyjs-settings&tab=integrations";
const ZAP_URL = "https://hooks.zapier.com/hooks/standard/e2e/";

const FORM_JSON = {
  elements: [
    { type: "text", name: "name", title: "Your name" },
    { type: "text", name: "email", title: "Email", inputType: "email" },
    { type: "checkbox", name: "topics", title: "Topics", choices: ["Sales", "Support"] }
  ]
};

function docker(args, input) {
  return execFileSync("docker", args, { input, stdio: ["pipe", "pipe", "ignore"] }).toString();
}

function run(file, ...args) {
  const output = docker(["exec", "-i", WP_CONTAINER, "php", "--", ...args.map(String)], fs.readFileSync(path.join(__dirname, "fixtures", file)));
  return JSON.parse(output.trim().split("\n").pop());
}

const fixture = (...args) => run("zapier.php", ...args);
const runQueue = (...args) => run("webhooks.php", "run-webhooks", ...args);

async function createKey(page, label) {
  await page.goto(SETTINGS_URL);
  const card = page.locator("#sjs-service-zapier");
  const details = card.locator("details.sjs-integrations__add");
  if ((await details.getAttribute("open")) === null) await details.locator("summary").click();
  await details.getByLabel("Name").fill(label);
  await details.getByRole("button", { name: "Generate API key" }).click();
  await expect(page.locator(".notice-success.is-dismissible")).toContainText("The API key is created.");
  return card.locator("#sjs-zapier-new-key").inputValue();
}

function api(page, key, route, options = {}) {
  const url = `/?rest_route=/surveyjs/v1${route}`;
  const headers = { ...(key ? { "X-SurveyJS-Key": key } : {}), ...(options.headers || {}) };
  if (options.method === "DELETE") return page.request.delete(url, { headers });
  return options.data ? page.request.post(url, { headers, data: options.data }) : page.request.get(url, { headers });
}

let post = null;
let restNonce = "";

async function submitEntry(page, surveyId, data) {
  if (!post) {
    restNonce = await (await page.request.get("/wp-admin/admin-ajax.php?action=rest-nonce")).text();
    post = await (await page.request.post("/?rest_route=/wp/v2/posts", {
      headers: { "X-WP-Nonce": restNonce },
      data: { title: "E2E Zapier " + surveyId, status: "publish", content: `[surveyjs id="${surveyId}"]` }
    })).json();
  }
  const html = await (await page.request.get(post.link)).text();
  const config = JSON.parse(html.match(/<script type="application\/json" class="wp-sjs-survey-config">([\s\S]*?)<\/script>/)[1]);
  const response = await page.request.post(config.saveResultUrl, {
    form: { SurveyId: String(config.id), Json: JSON.stringify(data), Website: "", _wpnonce: config.saveResultNonce, ...(await submitTimeFields(config)) }
  });
  expect(response.ok()).toBe(true);
}

test.describe("zapier", () => {
  test.skip(!WP_CONTAINER, "Set WP_CONTAINER to install the Zapier test double and run WP-Cron");

  let name;

  test.beforeAll(() => {
    docker(["exec", "-i", WP_CONTAINER, "sh", "-c", `cat > ${MU_PLUGIN}`], fs.readFileSync(path.join(__dirname, "fixtures/zapier-mock.php"), "utf8"));
  });

  test.afterAll(() => {
    fixture("clear");
    docker(["exec", WP_CONTAINER, "rm", "-f", MU_PLUGIN]);
  });

  test.beforeEach(() => {
    fixture("clear");
    run("webhooks.php", "clear-webhooks");
  });

  test.afterEach(async ({ page }) => {
    if (post) {
      await page.request.delete(`/?rest_route=/wp/v2/posts/${post.id}&force=true`, { headers: { "X-WP-Nonce": restNonce } });
      post = null;
    }
    if (name) await deleteSurveys(page, name);
    name = null;
  });

  test("an API key is shown once and opens the REST API that the Zapier app uses", async ({ page }) => {
    name = uniqueName("E2E Zapier API");
    const surveyId = await createSurvey(page, name, FORM_JSON);
    const key = await createKey(page, "E2E Zapier");
    expect(key).toMatch(/^sjs_[A-Za-z0-9]{40}$/);
    const card = page.locator("#sjs-service-zapier");
    await expect(card.locator("#sjs-zapier-site-url")).toHaveValue(/^http:\/\/localhost:\d+\/$/);

    await page.reload();
    await expect(card.locator("#sjs-zapier-new-key")).toHaveCount(0);
    await expect(card.locator(".sjs-integrations__connections").first()).toContainText(`E2E Zapier sjs_…${key.slice(-4)}`);
    expect(await page.content()).not.toContain(key);
    expect(JSON.stringify(fixture("state").keys)).not.toContain(key);

    expect((await api(page, "", "/me")).status()).toBe(401);
    expect((await api(page, "sjs_" + "x".repeat(40), "/me")).status()).toBe(401);
    expect(await (await api(page, key, "/me")).json()).toMatchObject({ key_name: "E2E Zapier" });
    expect(await (await api(page, key, "/forms")).json()).toContainEqual({ id: surveyId, name });
    expect(await (await api(page, key, `/forms/${surveyId}/fields`)).json()).toEqual([
      { name: "name", title: "Your name", type: "text" },
      { name: "email", title: "Email", type: "text" },
      { name: "topics", title: "Topics", type: "checkbox" }
    ]);
    expect(await (await api(page, key, `/forms/${surveyId}/entries`)).json()).toEqual([]);
    const [sample] = await (await api(page, key, `/forms/${surveyId}/entries&sample_if_empty=1`)).json();
    expect(sample).toMatchObject({ id: "sample", is_sample: true, form_id: surveyId, answers: { name: "Sample answer", topics: "Sample answer" } });
    expect((await api(page, key, "/forms/999999999/fields")).status()).toBe(404);

    expect((await api(page, key, "/hooks", { data: { form_id: surveyId, target_url: "https://example.com/hook" } })).status()).toBe(400);
    expect((await api(page, key, "/hooks", { data: { form_id: surveyId, target_url: "http://hooks.zapier.com/hooks/standard/e2e/ok/" } })).status()).toBe(400);
    const subscribed = await api(page, key, "/hooks", { data: { form_id: surveyId, target_url: ZAP_URL + "ok/" } });
    expect(subscribed.status()).toBe(201);
    const hook = await subscribed.json();
    expect(hook).toEqual({ id: expect.stringMatching(/^h[a-z0-9]{10}$/), form_id: surveyId });
    expect(await (await api(page, key, "/hooks", { data: { form_id: surveyId, target_url: ZAP_URL + "ok/" } })).json()).toEqual(hook);
    expect(fixture("redact", `posting to ${ZAP_URL}ok/`)).not.toContain("e2e/ok");

    expect((await api(page, key, `/hooks/${hook.id}`, { method: "DELETE" })).status()).toBe(200);
    expect((await api(page, key, `/hooks/${hook.id}`, { method: "DELETE" })).status()).toBe(404);
  });

  test("entries go to the subscribed Zaps with retries, a turned-off Zap is dropped and revoking the key removes the rest", async ({ page }) => {
    name = uniqueName("E2E Zapier delivery");
    const surveyId = await createSurvey(page, name, FORM_JSON);
    const key = await createKey(page, "E2E Zapier");
    for (const zap of ["ok", "gone", "fail"]) {
      expect((await api(page, key, "/hooks", { data: { form_id: surveyId, target_url: `${ZAP_URL}${zap}/` } })).status()).toBe(201);
    }

    await submitEntry(page, surveyId, { name: "Ann & Co", email: "ann@example.com", topics: ["Sales", "Support"] });
    await runQueue();
    let state = fixture("state", surveyId);
    const delivered = state.mock.find((request) => request.url.endsWith("/ok/"));
    expect(delivered.headers).toMatchObject({ "X-SurveyJS-Event": "entry.submitted" });
    expect(delivered.body).toMatchObject({
      form_id: surveyId,
      form_name: name,
      answers: { name: "Ann & Co", email: "ann@example.com", topics: "Sales, Support" },
      all_fields: "Your name: Ann & Co\nEmail: ann@example.com\nTopics: Sales, Support"
    });
    expect(delivered.body.id).toBe(String(delivered.body.entry_id));
    expect(delivered.body.entry_url).toContain(`page=surveyjs_results&id=${surveyId}&entry=${delivered.body.entry_id}`);
    expect(state.hooks.map((hook) => hook.url.split("/").at(-2)).sort()).toEqual(["fail", "ok"]);
    expect(state.log.map((entry) => [entry.type, entry.code, entry.retry]).sort()).toEqual([["zapier", 200, false], ["zapier", 410, false], ["zapier", 500, true]]);

    const [entry] = await (await api(page, key, `/forms/${surveyId}/entries&sample_if_empty=1`)).json();
    expect({ ...entry, submitted_at: "" }).toEqual({ ...delivered.body, submitted_at: "" });

    await page.goto(SETTINGS_URL);
    const zaps = page.locator("#sjs-service-zapier .sjs-integrations__connections").last();
    await expect(zaps.locator("tr", { hasText: name })).toHaveCount(2);
    await expect(zaps).toContainText("500 Internal Server Error");

    await page.goto(`/wp-admin/admin.php?page=surveyjs_editor&id=${surveyId}&tab=integrations`);
    const editorZaps = page.locator("#wp-sjs-zapier + p + ul > li");
    await expect(editorZaps).toHaveCount(2);
    await expect(editorZaps.filter({ hasText: "500 Internal Server Error" })).toContainText("Zap turned on");

    await page.goto(SETTINGS_URL);
    page.once("dialog", (dialog) => dialog.accept());
    await zaps.locator("tr", { hasText: "500 Internal Server Error" }).getByRole("button", { name: "Remove" }).click();
    await expect(page.locator(".notice-success")).toContainText("The Zap no longer gets entries of this form.");
    await runQueue("all");
    expect(fixture("state", surveyId).mock.filter((request) => request.url.endsWith("/fail/"))).toHaveLength(1);

    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("#sjs-service-zapier .sjs-integrations__connections tr", { hasText: "E2E Zapier" }).getByRole("button", { name: "Revoke" }).click();
    await expect(page.locator(".notice-success")).toContainText("E2E Zapier was revoked.");
    state = fixture("state", surveyId);
    expect(state.keys).toEqual([]);
    expect(state.hooks).toEqual([]);
    expect((await api(page, key, "/me")).status()).toBe(401);

    await submitEntry(page, surveyId, { name: "Bob" });
    await runQueue();
    expect(fixture("state", surveyId).mock.filter((request) => request.body.answers?.name === "Bob")).toEqual([]);
  });
});
