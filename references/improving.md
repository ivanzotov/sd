# Improving the skill

Read this only when the user asks to make the skill itself better, or says that something in a document should always look different. While making one, never change the skill.

## Two kinds of files

The engine of the document comes from [kt](https://github.com/ivanzotov/kt). `engine.json` lists its files, and they are the same here as there, byte for byte. Everything else belongs to this skill.

| The file | Where it is changed |
|---|---|
| Listed in `engine.json`: the blocks, the grid, the HTML document, the palette, the checks of text and layout, `references/design.md`, `references/voice.md` | In kt. Then `sh .github/scripts/engine.sh --pull` brings it here |
| `scripts/pdf/sd.mjs`, `profile.mjs`, `change.mjs`, `plan-rules.mjs`, `plan-patterns.mjs`, `plan-complete.mjs`, `plan-words.json` | Here |
| `assets/pdf/`, `SKILL.md`, `references/document.md`, this file | Here |

Never edit a file of the engine here: the check of the repository refuses it. If this skill needs the engine to behave differently, the difference becomes a field of the profile in kt (`scripts/pdf/skill.mjs` lists them), and kt does not set it.

## Where a remark goes

| The remark | Where it goes |
|---|---|
| Is about this one text or project | Only into the work folder |
| A topic of a plan should look different in every document | Its ready page in `plan-patterns.mjs` |
| A tile, a table or an arrow should look different everywhere | The block, in kt |
| A fork, a mark of time or the first page should read differently | The words in `plan-words.json`, English and Russian |
| A mistake about the plan got through that a script could have seen | A check in `plan-rules.mjs` or `plan-complete.mjs`, and a planted mistake in `.github/scripts/test_sd.mjs` |
| The script misses something in a change | `change.mjs`, and a test with the made-up change of the sample |
| A mistake about text, layout or the code of today got through | A check in kt |
| A check stopped a page that was better its own way | Give the check a way out with a reason, or narrow it |
| A mistake got through that only a person can see | One line under "What no script can see" in [document.md](document.md#check) |

A page of the project's own design that came out better than the ready one is the best source: move its arrangement into `plan-patterns.mjs` and leave its content behind. One project is not enough: a page deserves a ready page when two projects needed it.

## Steps

1. Keep a good PDF from before the change, `old.pdf`, and its work folder. No PDF yet? Build one with `"formats": ["pdf"]`.
2. Change one thing.
3. See what it did to the whole document:
   ```bash
   node <skill>/scripts/pdf/sd.mjs compare old.pdf <work folder>
   ```
   It lists the pages that look different and puts before and after side by side in `out/compare`. A page that changed without a reason is a mistake.
4. Show the user the pairs that matter. Keep the change only if they like it better.
5. Run the checks from [AGENTS.md](../AGENTS.md), raise the version and describe the change in the changelog.

Never weaken a check to let a new design through. If the design is right and the check is wrong, change both and say so.

No project data goes into the skill: no names, texts, colours or pictures. The sample is the made-up book shop and its made-up change.
