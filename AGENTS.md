# Working on this repository

This repository is one agent skill. The root is the skill folder: whoever installs it gets `SKILL.md` and everything it links to.

| Path | What it is |
|---|---|
| `SKILL.md` | The entry point, loaded whenever the skill runs |
| `references/` | `document.md` how a document is made, `improving.md` how the skill is changed. `design.md` and `voice.md` come from kt |
| `engine.json` | The files that come from [kt](https://github.com/ivanzotov/kt), with its version and commit |
| `scripts/pdf/` | The engine of kt, and what makes it a system design: `sd.mjs` the command, `profile.mjs` the profile, `change.mjs` reads a change of OpenSpec, `plan-rules.mjs` time, sources, forks, coverage and readiness, `plan-patterns.mjs` the ready pages of a plan, `plan-complete.mjs` what a document must have, `plan-words.json` the fixed words |
| `assets/pdf/` | What `sd.mjs new` copies into a work folder: sample pages, colours, pictures, a sketch |
| `.claude-plugin/` | The plugin manifest and the marketplace entry |
| `.github/` | Checks to run by hand, and the sample book shop with its made-up change. The skill never reads it |

## Rules

- **The engine is changed in kt.** A file listed in `engine.json` is never edited here. Change it in kt, release kt, then `sh .github/scripts/engine.sh --pull`. What this skill needs differently becomes a field of the profile in kt, see [references/improving.md](references/improving.md).
- **No project data.** The repository is public. No names, code, colours or retold designs from real projects. Examples come from the made-up book shop in `.github/sample/shop` and its change `add-gift-cards`.
- **The skill never builds what it describes.** No command of it changes the code of a project, applies a change or writes into one. Only the agent edits a change, and only after the owner said yes. Keep it so in every new command.
- **Style belongs to the project** the skill runs in. The templates keep placeholder values, and only in `assets/pdf/theme.css` and `colors` of `assets/pdf/project.json`.
- **A floor and a default, never a ceiling.** Truth, reading and completeness are checked without exception. Everything about form is a default with a way out by a reason in `project.json`.
- **A rule that a script can check gets a check**, and `test_sd.mjs` gets a planted mistake that proves the check works.
- **One rule, one place.** What every run needs goes to `SKILL.md`, the rest to one file in `references/`.
- **Version.** Keep it equal in `.claude-plugin/plugin.json` and at the top of `CHANGELOG.md`. Raise it when the behaviour changes: installed plugins update only on a new version.

## Checks

There is no CI. Run these by hand before a commit.

```bash
python3 .github/scripts/check.py
claude plugin validate .
```

`check.py` also compares the engine with kt, if kt lies next to this repository or `KT` names its folder.

After a change in the scripts or the sample, make a work folder, plant every mistake and build the sample:

```bash
sh .github/scripts/sample.sh /tmp/sd-pdf
node .github/scripts/test_sd.mjs /tmp/sd-pdf/pdf
node scripts/pdf/sd.mjs sample /tmp/sd-pdf/pdf --short
node scripts/pdf/sd.mjs sample /tmp/sd-pdf/pdf
```

Without a work folder `test_sd.mjs` runs only the tests of `change.mjs`. The tests of names need the `openspec` command.

The README shows a finished document about the planned change of [sd-example](https://github.com/ivanzotov/sd-example). Its pages are in `.github/example`. `sh .github/scripts/example.sh <new folder>` makes the document and the pictures of the README again. The document is published from the branch `gh-pages` of sd-example, as `index.html`.

After a change in `.github/sample/shop`, record the two pictures of the sample again (`sh .github/scripts/screens.sh`): a record belongs to a commit, and the commit of the sample has changed.
