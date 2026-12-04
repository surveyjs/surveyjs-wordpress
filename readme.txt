=== SurveyJS Forms – Contact Forms, Surveys & Quizzes ===
Contributors: devsoftbaltic
Tags: contact form, survey, quiz, forms, ai
Requires at least: 6.5
Tested up to: 7.1
Stable tag: 3.0.0
Requires PHP: 8.2
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Contact forms, surveys, quizzes and multi-step forms, made with AI or templates. Email alerts, spam protection, Slack, Mailchimp and webhooks. Free.

== Description ==

SurveyJS Forms adds contact forms, surveys, quizzes, calculators and multi-step forms of any complexity to your site and collects their entries, free. Start from one of 100+ templates, ask AI to create the form, or edit its JSON with a live preview, then add it to any page with the SurveyJS Forms block or the `[surveyjs id="1"]` shortcode. Entries, emails and uploaded files stay on your site. Forms run on the open-source [SurveyJS Form Library](https://surveyjs.io/form-library).

= Create forms with AI =
* **AI chat in your admin**: describe a form and AI creates it, or ask for changes ("make the phone question required"). Attach a photo or PDF of a paper form to turn it into an online form (if your model reads images or PDF), or dictate in browsers that support speech input. Uses your own API key from Anthropic, OpenAI or Google (WordPress 7.0+).
* **Your own AI assistant over MCP**: Claude Desktop, Claude Code, Cursor, Codex or GitHub Copilot in VS Code (WordPress 6.9+ and the free MCP Adapter plugin, which installs in one click).
* **Safe by default**: off until you turn it on. Every AI change is a draft until you review and save it. The AI can't delete anything, and it reads entries only if you allow it.

= Contact forms with email notifications =
* Email notification with Send To, CC, BCC, From and Reply-To; auto-reply to the respondent.
* HTML emails, uploaded files as attachments, mail tags such as `{all_fields}`, and a test email button.
* File uploads: private files with type and size limits, visible only to administrators.

= Spam protection =
Honeypot, minimum time to submit, stop words, Akismet, Google reCAPTCHA v2/v3, Cloudflare Turnstile and hCaptcha. Rejected respondents see a message and keep their answers.

= Integrations and webhooks =
* **Slack**: post each entry to a channel.
* **Mailchimp**: add contacts to an audience with field mapping, tags, double opt-in and a consent check.
* **Zapier**: start a Zap with each new entry.
* **Webhooks**: send entries as JSON to Make, n8n or any URL, with conditions, custom headers, a log and automatic retries.

= Surveys, quizzes and advanced forms =
* Question types: dropdown, tag box, checkboxes, rating, ranking, image picker, matrix (single, multi-select and dynamic), multiple text boxes, file upload, image capture, signature pad and more.
* Conditional logic, skip logic, calculations, scoring, input validation, progress bar and table of contents.
* Repeating panels, carry-forward answers and Markdown in texts.
* Prefill answers from the page URL (`{urlParams.utm_source}`) or the logged-in user (`{wpUser.email}`).
* Save & Resume: respondents continue later; logged-in users on any device.
* Form texts in 50+ languages, following your site language.

= Design that matches your site =
The Adaptive theme takes your WordPress theme's colors, fonts, buttons and fields. Or pick a predefined theme (light, dark and high-contrast), or let your AI assistant generate a theme from your site's styles.

= Entries, restrictions and reports =
* Entries table with a column per question, entry view, read/unread and spam statuses, bulk actions and CSV export.
* Partial entries from multi-page forms that were started but not submitted.
* Views and conversion rate per form; entry counts in a WordPress Dashboard widget.
* Restrictions: entry limits (total or per day, week, month or year), one entry per person, open and close dates, login required.

= Privacy and GDPR =
GDPR consent checkbox, automatic deletion of old entries, WordPress personal data export and erasure. IP addresses are not stored unless you turn this on.

= Switch from another form plugin =
Import forms from WPForms, Contact Form 7, Ninja Forms, Fluent Forms and Gravity Forms, with their entries where available. A Gravity Forms export file works without Gravity Forms installed. SurveyJS JSON forms import from files, a zip or pasted text.

= Drag & drop designer: free SurveyJS Forms Add-on =
The free [SurveyJS Forms Add-on](https://surveyjs.io/wordpress) adds Survey Creator, the drag & drop form builder, plus PDF export, charts and a dashboard. Without it, edit forms in the built-in JSON editor with live preview, or use the [form builder demo](https://surveyjs.io/wordpress/form-builder) on SurveyJS website.

== Installation ==

1. In Plugins > Add New Plugin, search for "SurveyJS Forms", then install and activate it.
2. Open SurveyJS Forms > Add New Form and pick a template, a blank form or Create with AI. The AI chat first needs WordPress 7.0+ and your AI provider's API key: see SurveyJS Forms > Settings > AI Client.
3. Add the form to a page with the SurveyJS Forms block or the `[surveyjs id="1"]` shortcode.

Optional: install the free [SurveyJS Forms Add-on](https://surveyjs.io/wordpress) for drag & drop editing, PDF export and charts.

== External services ==

Nothing is sent until you turn a service on or click its button. Form answers are never sent to SurveyJS or to CAPTCHA services.

* **SurveyJS UI Builder** (surveyjs.io): when you click **Open in free UI Builder**, the form JSON, theme, form ID and name and your Privacy Policy address are sent to the online editor.
* **SurveyJS documentation search** (mcp.surveyjs.io): when a connected AI app searches the docs, only the search words are sent.
* **SurveyJS Forms Add-on page** (surveyjs.io/wordpress): add-on links carry your admin URL and where you clicked.
* SurveyJS services are provided by Devsoft Baltic OÜ: [Terms](https://surveyjs.io/terms-use), [Privacy](https://surveyjs.io/privacy-policy).
* **AI apps (MCP)** and **your AI provider** (AI chat) receive the forms and settings the AI reads; in the chat also your messages and attached files; entries only if you allow it. [Anthropic](https://www.anthropic.com/legal/privacy), [OpenAI](https://openai.com/policies/privacy-policy/), [Google](https://policies.google.com/privacy).
* **Voice input** in the AI chat uses your browser's speech recognition, which may send audio to the browser maker: [Google](https://policies.google.com/privacy), [Microsoft](https://privacy.microsoft.com/privacystatement), [Apple](https://www.apple.com/legal/privacy/).
* **CAPTCHA** (reCAPTCHA, Turnstile, hCaptcha): the visitor's browser loads the widget, which collects the IP address and browser data; your site sends the token to verify it. Google: [Terms](https://policies.google.com/terms), [Privacy](https://policies.google.com/privacy). Cloudflare: [Terms](https://www.cloudflare.com/website-terms/), [Privacy](https://www.cloudflare.com/turnstile-privacy-policy/). hCaptcha: [Terms](https://www.hcaptcha.com/terms), [Privacy](https://www.hcaptcha.com/privacy).
* **Akismet**: the respondent's IP address, user agent, name, email, website and text answers. [Terms](https://akismet.com/tos/), [Privacy](https://automattic.com/privacy/).
* **Webhooks**: each matching entry, with answers and file links, goes to the URL you set.
* **Slack** and **Mailchimp**: the answers you map go to the channel or audience you set. Slack: [Terms](https://slack.com/terms-of-service), [Privacy](https://slack.com/trust/privacy/privacy-policy). Mailchimp: [Terms](https://mailchimp.com/legal/terms/), [Privacy](https://www.intuit.com/privacy/statement/).
* **Zapier** (hooks.zapier.com): after you create an API key and turn on a Zap for a form, each entry of that form, with all answers and file links. [Terms](https://zapier.com/legal), [Privacy](https://zapier.com/privacy).

== Frequently Asked Questions ==

= Is SurveyJS Forms free? =
Yes. Every feature on this page is free, with no limits on forms or entries. The SurveyJS Forms Add-on is free too if used as provided.

= Where is the drag & drop form builder? =
Survey Creator has moved to the free [SurveyJS Forms Add-on](https://surveyjs.io/wordpress). Your forms and entries are not affected.

= Can I move my forms from Contact Form 7, WPForms or Gravity Forms? =
Yes, with SurveyJS Forms > Import, which also handles Ninja Forms and Fluent Forms. Entries come along where the old plugin stored them.

= Does the AI chat cost money? =
Your AI provider bills each request to your API key, usually a few cents per chat. The MCP connection uses the AI app you already have.

= Does it work on Nginx? =
Yes. To keep uploaded files private, add `location ^~ /wp-content/uploads/surveyjs/ { deny all; }` to the `server` block. Tools > Site Health warns when the files are public.

= My custom CSS does not change the form. Why? =
Use the form's **Theme** tab, or add `!important` to your CSS rule.

== Screenshots ==

1. Form editor: form JSON and a live preview.
2. AI assistant in the form editor: changes arrive as a draft to review.
3. Theme tab: predefined themes, Adaptive theme, Match your site with AI.
4. Restrictions: entry limits, entries per person, schedule and login required.
5. Integrations: send each entry to Slack, with tags and conditions.
6. Add New Form: templates by category, Create with AI and your own templates.
7. AI Client settings: connect your AI provider.
8. Free SurveyJS Forms Add-on: Survey Creator, the drag & drop form builder.

== Changelog ==

= 3.0.0 =
### Important Changes

**Survey Creator has moved to the free SurveyJS Forms Add-On**, which also includes entry analytics and PDF export. We distribute these features separately to meet the WordPress.org Plugin Directory’s licensing requirements.

[Install and activate the add-on](https://github.com/surveyjs/surveyjs-wordpress-addon#install-from-the-zip) to continue using the drag-and-drop form designer after upgrading.

### New Features

- AI chat with support for connections to external AI assistants through the Model Context Protocol (MCP).
- Email notifications and automatic replies with CC, BCC, and attachments.
- 100+ ready-to-use form templates and the option to save your own forms as reusable templates.
- Webhooks and integrations with Slack, Mailchimp, and Zapier.
- Spam protection and form restrictions.
- Partial entries that capture responses from unfinished forms.
- Save & Resume for respondents who want to save their progress and finish later.
- Form importers for bringing existing forms into SurveyJS Forms.
- Trash for forms you no longer need.

The plugin has been rebuilt on SurveyJS Form Library v3.2.8 and includes the library’s features and improvements up to that release.

[SurveyJS Release Notes](https://surveyjs.io/stay-updated/release-notes/)

[Full changelog](https://plugins.svn.wordpress.org/surveyjs/trunk/changelog.txt)

== Upgrade Notice ==

= 3.0.0 =
Survey Creator has moved to the free SurveyJS Forms Add-on (surveyjs.io/wordpress). Your forms and entries are not affected. New: create forms with AI, email notifications, templates, integrations and spam protection.
