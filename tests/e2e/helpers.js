const { expect } = require("@playwright/test");

const LIST_URL = "/wp-admin/admin.php?page=surveyjs-main-menu";

const SURVEY_JSON = {
  elements: [{ type: "text", name: "e2e_question", title: "What is your name?" }]
};

function uniqueName(prefix) {
  return `${prefix} ${Date.now()}`;
}

function listUrl(search) {
  return `${LIST_URL}&s=${encodeURIComponent(search)}`;
}

function trashUrl(search) {
  return `${listUrl(search)}&post_status=trash`;
}

async function addSurvey(page) {
  await page.goto(LIST_URL);
  await page.locator("#wpbody-content").getByRole("link", { name: "Add New Form" }).click();
  await page.getByRole("button", { name: "Create blank form" }).click();
  await expect(page).toHaveURL(/page=surveyjs_editor/);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  return Number(new URL(page.url()).searchParams.get("id"));
}

async function setEditorJson(page, json) {
  await page.evaluate(text => window.monaco.editor.getEditors()[0].setValue(text), JSON.stringify(json, null, 2));
}

async function saveSurvey(page) {
  const saved = page.waitForResponse(r => r.url().includes("action=SurveyJS_SaveSurvey"));
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await saved;
  await expect(page.locator(".wp-sjs-snackbars")).toContainText("Form saved");
}

async function renameSurvey(page, name) {
  await expect(page.locator(".monaco-editor")).toBeVisible();
  if (!(await page.getByLabel("Form name", { exact: true }).isVisible())) await page.locator("#wp-sjs-name-edit").click();
  await page.getByLabel("Form name", { exact: true }).fill(name);
  const saved = page.waitForResponse(r => r.url().includes("action=SurveyJS_SaveSurvey"));
  await page.getByLabel("Form name", { exact: true }).press("Enter");
  await saved;
  await expect(page.locator("#wp-sjs-name-text")).toHaveText(name);
}

async function createSurvey(page, name, json = SURVEY_JSON) {
  const id = await addSurvey(page);
  await renameSurvey(page, name);
  await setEditorJson(page, json);
  await saveSurvey(page);
  return id;
}

async function deleteSurveys(page, search) {
  await page.goto(listUrl(search));
  if (!(await page.locator("#the-list .no-items").count())) {
    await page.check("#cb-select-all-1");
    await page.selectOption("#bulk-action-selector-top", "trash");
    await page.click("#doaction");
    await expect(page.locator(".wp-sjs-snackbar.is-success")).toContainText("moved to the Trash");
  }
  await page.goto(trashUrl(search));
  if (await page.locator("#the-list .no-items").count()) {
    return;
  }
  await page.check("#cb-select-all-1");
  await page.selectOption("#bulk-action-selector-top", "delete");
  page.once("dialog", dialog => dialog.accept());
  await page.click("#doaction");
  await expect(page.locator(".wp-sjs-snackbar.is-success")).toContainText("permanently deleted");
}

async function trashSurvey(page, name) {
  await page.goto(listUrl(name));
  const row = page.locator("#the-list tr", { hasText: name });
  await row.hover();
  await row.getByRole("link", { name: "Trash", exact: true }).click();
  await expect(page.locator(".wp-sjs-snackbar.is-success")).toContainText("1 form moved to the Trash.");
}

async function deleteSurveyPermanently(page, name) {
  await page.goto(trashUrl(name));
  const row = page.locator("#the-list tr", { hasText: name });
  let message;
  page.once("dialog", dialog => {
    message = dialog.message();
    dialog.accept();
  });
  await row.hover();
  await row.getByRole("link", { name: "Delete Permanently", exact: true }).click();
  await expect(page.locator(".wp-sjs-snackbar.is-success")).toContainText("1 form permanently deleted.");
  return message;
}

function shownEntry(page) {
  return page.locator("#wp-sjs-entry-panel .wp-sjs-entry:not([hidden])");
}

async function openEntry(page, row) {
  await row.locator(".wp-sjs-view-result").click();
  await expect(row).toHaveAttribute("aria-selected", "true");
  return shownEntry(page);
}

async function entryAction(page, row, action) {
  const entry = await openEntry(page, row);
  await entry.getByRole("link", { name: action, exact: true }).click();
}

async function currentUser(page) {
  const nonce = await (await page.request.get("/wp-admin/admin-ajax.php?action=rest-nonce")).text();
  const user = await (await page.request.get("/index.php?rest_route=/wp/v2/users/me&context=edit", { headers: { "X-WP-Nonce": nonce } })).json();
  return { login: user.username, email: user.email };
}

async function lintIssues(page, json) {
  return page.evaluate(survey => window.SurveyLinter.lintSurvey(survey).findings.map(finding => `${finding.ruleId} at ${finding.path}: ${finding.message}`), json);
}

// New forms reject entries sent sooner than the minimum time after the form was rendered, so a direct POST waits like survey.js does.
async function submitTimeFields(config) {
  if (!config.submitTime) return {};
  const left = Number(config.submitTime.token.split(".")[0]) * 1000 + config.submitTime.wait + 1000 - Date.now();
  if (left > 0) await new Promise((resolve) => setTimeout(resolve, left));
  return { SubmitToken: config.submitTime.token };
}

module.exports = { SURVEY_JSON, uniqueName, listUrl, trashUrl, addSurvey, renameSurvey, setEditorJson, saveSurvey, createSurvey, deleteSurveys, trashSurvey, deleteSurveyPermanently, shownEntry, openEntry, entryAction, currentUser, lintIssues, submitTimeFields };
