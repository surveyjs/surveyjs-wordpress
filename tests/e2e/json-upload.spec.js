const { test, expect } = require("@playwright/test");
const { uniqueName, createSurvey, deleteSurveys, setEditorJson, SURVEY_JSON } = require("./helpers");

const UPLOADED_JSON = { title: "Uploaded form", elements: [{ type: "text", name: "uploaded_question", title: "Where did you hear about us?" }] };

const modelValue = (page, index) => page.evaluate(i => window.monaco.editor.getModels()[i].getValue(), index);

async function uploadJson(page, name, text) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: /Upload form JSON/ }).click();
  await (await chooser).setFiles({ name, mimeType: "application/json", buffer: Buffer.from(text) });
}

test.describe("Upload form JSON", () => {
  let name;

  test.afterEach(async ({ page }) => {
    await deleteSurveys(page, name);
  });

  test("puts the form JSON from a file into the editor without saving it", async ({ page }) => {
    name = uniqueName("E2E json upload");
    await createSurvey(page, name);
    const saves = [];
    page.on("request", request => {
      if (request.url().includes("action=SurveyJS_SaveSurvey")) saves.push(request.url());
    });

    const button = page.getByRole("button", { name: /Upload form JSON/ });
    await expect(button).toContainText("Load a SurveyJS form from a .json file");
    await expect(page.locator("#wp-sjs-upload-json-file")).toHaveAttribute("accept", ".json,application/json");

    await uploadJson(page, "form.json", "﻿" + JSON.stringify(UPLOADED_JSON));
    await expect(page.locator(".wp-sjs-snackbars")).toContainText("The JSON from form.json is in the editor. Press Save to keep it.");
    expect(JSON.parse(await modelValue(page, 0))).toEqual(UPLOADED_JSON);
    await expect(page.frameLocator("#wp-sjs-preview").getByText("Where did you hear about us?")).toBeVisible();
    await expect(page.getByRole("button", { name: "Save", exact: true })).toBeEnabled();

    await page.evaluate(() => window.monaco.editor.getModels()[0].undo());
    expect(JSON.parse(await modelValue(page, 0))).toEqual(SURVEY_JSON);

    await uploadJson(page, "form.json", JSON.stringify(UPLOADED_JSON));
    expect(JSON.parse(await modelValue(page, 0))).toEqual(UPLOADED_JSON);
    expect(saves).toEqual([]);

    await page.locator(".wp-sjs-editor__tabs").getByRole("link", { name: "Theme", exact: true }).click();
    await expect(button).toBeHidden();
  });

  test("a theme JSON file goes to the Theme tab", async ({ page }) => {
    name = uniqueName("E2E json upload theme");
    await createSurvey(page, name);
    await uploadJson(page, "theme.json", JSON.stringify({ themeName: "uploaded-theme", cssVariables: {} }));
    await expect(page.locator(".nav-tab-active")).toHaveAttribute("data-tab", "theme");
    expect(await modelValue(page, 1)).toContain("uploaded-theme");
    expect(JSON.parse(await modelValue(page, 0))).toEqual(SURVEY_JSON);
  });

  test("keeps the editor content and shows an error for a file that is not a JSON object", async ({ page }) => {
    name = uniqueName("E2E json upload invalid");
    await createSurvey(page, name);
    await setEditorJson(page, UPLOADED_JSON);
    const before = await modelValue(page, 0);
    const snackbar = page.locator(".wp-sjs-snackbar.is-error:not(.is-leaving)");

    await uploadJson(page, "broken.json", "{ \"title\": ");
    await expect(snackbar).toContainText("The file broken.json was not loaded:");
    expect(await modelValue(page, 0)).toBe(before);

    await uploadJson(page, "list.json", "[1, 2]");
    await expect(snackbar).toContainText("The file list.json was not loaded: The JSON must be an object.");
    expect(await modelValue(page, 0)).toBe(before);
  });
});
