=== SurveyJS Forms ===
Contributors: devsoftbaltic
Tags: contact form, form builder, ai, survey, quiz
Requires at least: 6.5
Tested up to: 7.1
Stable tag: 3.2.8
Requires PHP: 8.2
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Contact forms, surveys and quizzes with an AI form builder. Email notifications, webhooks, Slack, Mailchimp, spam protection and entries, all free.

== Description ==

SurveyJS Forms builds contact forms, surveys, quizzes and multi-page forms of any complexity. Ask AI to build a form, start from a template or write the form JSON yourself, then add the form to any page with a block or a shortcode. Forms run on the open-source SurveyJS Form Library.

= Build forms with AI =
* **AI chat in your admin**: describe a form and get it built, or ask for changes ("Make the phone question required"). Uses your own API key from Anthropic, OpenAI or Google (WordPress 7.0 or later).
* **Your own AI assistant**: connect Claude, ChatGPT, Cursor, Codex or GitHub Copilot through MCP (WordPress 6.9 or later).
* **Safe by design**: off by default. AI changes are drafts until you review and save them. The AI can't delete forms or change entries, and reads entries only if you allow it.

= Contact forms with email =
* Email notification with Reply-To, CC and BCC, auto-reply, HTML emails, file attachments and a test email.
* Spam protection: honeypot, minimum time to submit, stop words, Akismet, Google reCAPTCHA, Cloudflare Turnstile and hCaptcha. When CAPTCHA, the honeypot or stop words reject an entry, the respondent sees an error and can try again.

= Integrations =
* **Slack**: post each entry to a channel.
* **Mailchimp**: add contacts to an audience, with double opt-in and a consent check.
* **Zapier**: start a Zap with each new entry through the SurveyJS Forms app in Zapier, signed in with an API key of your site.
* **Webhooks**: send entries to Zapier, Make, n8n or any URL, with conditions, custom headers and automatic retries.

= Entries and restrictions =
* Entries table with a column per question, entry view and CSV export.
* Partial entries show who started a multi-page form but did not submit it.
* Entry limits, entries per person, open and close dates, login required.

= Privacy and GDPR =
* GDPR consent checkbox, automatic deletion of old entries, WordPress personal data export and erasure.
* No IP addresses stored by default. Uploaded files are private.

= Form builder =
* Templates by category with a live preview, and your own templates.
* Import forms and entries from WPForms, Contact Form 7, Ninja Forms, Fluent Forms and Gravity Forms.
* Advanced questions: tag box, image picker, ranking, matrices, dynamic panels, file upload, signature pad.
* Conditional logic, skip logic, calculations, input validation, progress bar.
* Prefill answers from the page URL or the logged-in user.
* The Adaptive theme matches your site's colors and fonts. Predefined themes include dark and high-contrast modes.

= Visual form designer: free SurveyJS Forms Add-on =
Survey Creator, the drag-and-drop form designer, has moved to the free [SurveyJS Forms Add-on](https://surveyjs.io/wordpress-addon). The add-on also adds PDF export, charts and a dashboard. Without it, edit forms in the built-in JSON editor or in the free online SurveyJS UI Builder.

== External services ==

Nothing is sent until you turn a service on or click its button. Form answers are never sent to the SurveyJS services or to CAPTCHA services.

* **SurveyJS UI Builder** (surveyjs.io): when you click **Open in free UI Builder**, the form JSON, theme, form ID and name and your Privacy Policy address are sent to the online editor.
* **SurveyJS documentation search** (mcp.surveyjs.io): when an AI app connected through MCP searches the docs, only the search words are sent.
* **SurveyJS Forms Add-on page** (surveyjs.io/wordpress-addon): add-on links carry your admin URL and where you clicked.
* SurveyJS services are provided by Devsoft Baltic OÜ: [Terms](https://surveyjs.io/terms-use), [Privacy](https://surveyjs.io/privacy-policy).
* **AI apps (MCP)** and **your AI provider** (AI chat): receive the forms and settings the AI reads, and in the chat your messages and attached files; entries only if you allow it. Their own terms apply: [Anthropic](https://www.anthropic.com/legal/privacy), [OpenAI](https://openai.com/policies/privacy-policy/), [Google](https://policies.google.com/privacy).
* **Voice input** in the AI chat uses your browser's speech recognition, which may send the audio to the browser maker: [Google](https://policies.google.com/privacy), [Microsoft](https://privacy.microsoft.com/privacystatement), [Apple](https://www.apple.com/legal/privacy/).
* **CAPTCHA** (reCAPTCHA, Turnstile or hCaptcha): the visitor's browser loads the widget, which collects the IP address and browser data; your site sends the token to verify it. Google: [Terms](https://policies.google.com/terms), [Privacy](https://policies.google.com/privacy). Cloudflare: [Terms](https://www.cloudflare.com/website-terms/), [Privacy](https://www.cloudflare.com/turnstile-privacy-policy/). hCaptcha: [Terms](https://www.hcaptcha.com/terms), [Privacy](https://www.hcaptcha.com/privacy).
* **Akismet**: the respondent's IP address, user agent, name, email, website and text answers. [Terms](https://akismet.com/tos/), [Privacy](https://automattic.com/privacy/).
* **Webhooks**: each matching entry, with all answers and file links, goes to the URL you enter; that service's terms apply.
* **Slack** and **Mailchimp**: the answers you map go to the channel or audience you set. Slack: [Terms](https://slack.com/terms-of-service), [Privacy](https://slack.com/trust/privacy/privacy-policy). Mailchimp: [Terms](https://mailchimp.com/legal/terms/), [Privacy](https://www.intuit.com/privacy/statement/).
* **Zapier** (hooks.zapier.com): only after you create an API key and turn on a Zap for a form, each entry of that form, with all answers and file links, goes to that Zap. [Terms](https://zapier.com/legal), [Privacy](https://zapier.com/privacy).

== Installation ==

1. In Plugins > Add New Plugin, search for "SurveyJS Forms", install and activate it.
2. Open SurveyJS Forms > Add New Form and pick a template or a blank form.
3. Add the form to a page with the SurveyJS Forms block.

== Frequently Asked Questions ==

= Where is the visual form designer? =
Survey Creator has moved to the free [SurveyJS Forms Add-on](https://surveyjs.io/wordpress-addon). Your forms and entries are not affected.

= Does the AI chat cost money? =
Your AI provider bills each request to your API key, usually a few cents per chat. The MCP connection uses the AI app you already have.

= Does it work on Nginx? =
Yes. To keep uploaded files private, add `location ^~ /wp-content/uploads/surveyjs/ { deny all; }` to the `server` block. In Local (localwp.com), add it to `conf/nginx/site.conf.hbs`. Tools > Site Health warns when the files are public.

= My custom CSS does not change the form. Why? =
Use the form's **Theme** tab, or add `!important` to your CSS rule.

== Screenshots ==

1. All Forms with entry counts.
2. Add New Form: templates with a live preview.
3. Form editor with the JSON editor and a live preview.
4. Theme tab.
5. Email notification settings.
6. Entries table.
7. A form with conditional questions on a page.

== Changelog ==

= 3.2.8 =
* Survey Creator has moved to the free SurveyJS Forms Add-on.
* Added: AI chat and MCP connection for AI assistants.
* Added: webhooks, Slack and Mailchimp integrations.
* Added: CC and BCC in emails.
* Added: Trash for forms.

[Full changelog](https://plugins.svn.wordpress.org/surveyjs/trunk/changelog.txt)

== Upgrade Notice ==

= 3.2.8 =
Survey Creator, the visual form designer, has moved to the free SurveyJS Forms Add-on (surveyjs.io/wordpress-addon). Your forms and entries are not affected. Without the add-on, edit forms in the new JSON editor or in the free online UI Builder.
