# Agent rules

## Preparing a release

SurveyJS Forms and the SurveyJS Forms Add-on (https://github.com/surveyjs/surveyjs-wordpress-addon) are released together with the same version. The SurveyJS libraries keep their own version: change it only when asked.

When asked to prepare release X, change these files on `master`:

1. `surveyjs.php`: `Version: X` and `define( 'SURVEYJS_VERSION', 'X' );`.
2. `changelog.txt`: add a `= X =` entry at the top. Its text becomes the notes of the GitHub Release, so write it for site owners in Markdown: `### Important Changes` (only when there are any), `### New Features`, `### Bug Fixes` with `- ` items, one line each, then the SurveyJS library version the plugin is built on and the `[SurveyJS Release Notes](https://surveyjs.io/stay-updated/release-notes/)` link. Use `###`, never `##`: wordpress.org reads a `##` line in `readme.txt` as a new section. Follow the `3.0.0` entry. Take the changes from `git log <previous tag>..HEAD` and ask the user what to put first when it is not clear.
3. `readme.txt`:
   - `Stable tag: X`;
   - under `== Changelog ==` replace the previous entry with the same `= X =` entry, word for word as in `changelog.txt`, followed by the `[Full changelog]` link. Only the latest version stays in `readme.txt`;
   - under `== Upgrade Notice ==` replace the previous entry with `= X =` and one short paragraph that tells users why to update.

Then prepare the same release in the Add-on repository, by its `AGENTS.md`.

CI checks all of this: the version in `surveyjs.php` and `readme.txt`, the `= X =` entries, and that the Changelog entry in `readme.txt` equals the one in `changelog.txt`.

Do not create tags, GitHub Releases or wordpress.org SVN commits yourself: when CI is green, the user runs the Release workflow (https://github.com/surveyjs/surveyjs-wordpress/actions/workflows/release.yml, branch `master`) and then the Add-on's.
