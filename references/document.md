# HTML and PDF

The result is **one HTML file** with two versions: the short one, with what the owner has to decide, and the full one with six chapters. If the user asks for only one, make only that one. If they ask for a PDF, the same pages become PDFs, a file for each version.

| `formats` in `project.json` | When | `sd.mjs build` makes |
|---|---|---|
| `["html"]` | By default | `out/result.html` with both versions |
| `["pdf"]` | The user asks for a PDF | `out/result.pdf` and `out/result-short.pdf` |
| `["html", "pdf"]` | The user asks for both | All three |

The pages, the blocks and the checks do not depend on the format.

Contents: [Steps](#steps) · [Evidence](#evidence) · [Time](#time) · [The change](#the-change) · [Forks](#forks) · [Ready, open, stale](#ready-open-stale) · [Ready pages](#ready-pages) · [Structure](#structure) · [The short version](#the-short-version) · [What the user sees](#what-the-user-sees) · [Length](#length) · [Check](#check)

## Steps

At any moment `node <skill>/scripts/pdf/sd.mjs next <work folder>` names the one step to do now and lists what is wrong. Run it again after every step. The order below is the usual one, not a rule: `next` looks only at what the folder holds.

1. **Make the work folder**, outside the project's code:
   ```bash
   node <skill>/scripts/pdf/sd.mjs new <work folder> --repo <project>
   ```
   It holds only content. The blocks, the grid and the checks stay in the skill, so a page cannot be repaired by weakening a check.
   - `project.json`: title, author, language, the brand `colors` ([how to choose](design.md#colours)), logos, the `parts` of the system with their icon and colour, the `terms`, the `scope` (the folders of the code that the change touches) and the name of the `change`.
   - `theme.css`: the project's fonts and corner radius. No colours.
   - `pages.mjs`: the pages. The sample in it shows a page of every kind; replace all of it. A long document can have one file per chapter, imported here.
   - `short.mjs`: the pages of the short version.
   - `art/`: the illustrations, one SVG of 802×696 for the cover and each chapter.
   - `sketches/`: the HTML files of screens that are not built yet.
2. **Read the change**: `sd.mjs change <work folder>`, see [The change](#the-change). Then read its files and the code.
3. **Plan the pages.** List every page: its title, what it says, when it is true and its ready page or its blocks from [design.md](design.md#grid-and-composition). Read the titles in a row: they should tell the whole plan on their own.
4. **Agree on the style.** Read [design.md](design.md) first. Build about five pages: the first page, a chapter opener with its illustration, a page of today, a page of the plan and one fork. Make them with `sd.mjs sample`, show them and **wait for the answer**. If the user gave a finished document as a reference, take the style from it and skip the sample.
5. **Collect the evidence** before writing, see [Evidence](#evidence).
6. **Build** chapter by chapter. After each one run `sd.mjs check` and fix every problem it lists.
7. **Look** at the pages: `sd.mjs look`, then see [Check](#check).
8. **Let somebody else read the texts**: `sd.mjs read`, see [voice.md](voice.md#reading-by-somebody-else).
9. **Write the short version** when the full one is ready, and check it with `sd.mjs check --short`.
10. **Finish** with `sd.mjs build`. It writes everything that `formats` and `versions` ask for, or nothing, and only when nothing is wrong. Never hand over another file.
11. **Decide together** with the owner, as `SKILL.md` describes, and build again.

| Command, run in the work folder | What it does |
|---|---|
| `sd.mjs next` | The one step to do now. Says "Nothing is left" when the result is made from the pages and the change as they are |
| `sd.mjs change .` | The requirements, decisions, open questions and tasks a script finds in the change. `--json` for a program |
| `sd.mjs ready` | Ready, open or stale, see [Ready, open, stale](#ready-open-stale). Exit code 0 only when the plan may be built |
| `sd.mjs decide '<fork>'` | Records that the owner agrees with the pick of a fork. `--all` for every open one. Only after they have said so |
| `sd.mjs read` | The texts nobody has read yet, without the layout. `--answers <file.json>` puts the new wordings into the pages |
| `sd.mjs logic` | Which rules of logic were tested on the pages, how often, and what breaks them |
| `sd.mjs check` | Every check except completeness. Use it after each chapter |
| `sd.mjs look`, `sd.mjs look . 12-20` | Draws the pages as pictures, and sheets of 12, in `out/look`. A range comes after the folder |
| `sd.mjs prove <name> --in <folder> -- <command>` | Runs a command and records the result in `proofs/<name>.json` |
| `sd.mjs screen <name> <url> --select '.card'` | Takes a picture of a component in the running app, see [What the user sees](#what-the-user-sees) |
| `sd.mjs screen <name> sketches/<file>.html --sketch --select '.card'` | Records a sketch of a screen that is not built yet |
| `sd.mjs sample` | `out/sample.html` (or `.pdf`), marked SAMPLE |
| `sd.mjs build` | The strict check, then every format and version of `project.json`. The HTML is opened and tried out page by page |
| `--short` after `check`, `look`, `sample` or `grid` | The same for the short version |
| `sd.mjs recolor <art/file.svg>` | Replaces the typed colours of an illustration with the nearest ones of the palette |
| `sd.mjs grid` | Draws the grid over the pages. Look at it once after changing the font |

## Evidence

The document is made for one commit of the code and one state of the change. The checks compare it with both.

**About today**, on a page with `time: 'now'`:

- **Code** is never typed. `code({file, lines, marks})` reads the lines from the file, and gaps become an ellipsis.
- **Names** in code type must exist in the code. A name from outside goes to `notInCode` with the reason.
- **Numbers** come from `facts`: a command that counts them in a clean copy of the commit. In a text write `{files}`. Counted without a command: `{files}`, `{lines}`, `{endpoints}`, `{tables}` from the code, and `{requirements}`, `{decisions}`, `{questions}`, `{groups}`, `{tasks}` from the change.
- **"Confirmed by running"** needs a proof. Record it with `sd.mjs prove` and name it on the page. A failed command proves nothing, and neither does a run on another commit.
- **Arrows** of a sequence or a map name the file of each side. A call like `` `save`: the order `` must be in the file of the caller.
- **The plan is no code.** The files of `openspec/changes` do not count as code, so a name that only the plan has cannot pass as existing.

**About the plan**, on a page with `time: 'planned'`:

- **`from: ['change']` needs `cites`**: the places of the change that say it, written as `sd.mjs change` lists them: `'spec:gift-cards/Paying once'`, `'design:A gift card is a row with a balance'`, `'task:2.1'` or `'task:2'`. The check looks for each place and names the closest one if it is missing.
- **`from: ['agent']`** is for what the change does not say. Such a page is a [fork](#forks).
- **Names** in code type must be in the code, in the text of the change, or in `newNames` of `project.json` with the reason. A file that `touch` lists as new is known by that.
- **Code on such a page is the code of today.** Every note beside it says what the plan does to its lines: the status `'changes'` or `'goes'`. Code that does not exist yet is never shown.
- **Arrows** of a planned sequence name no files and no methods: they are not written yet. Say in words what is called.

For both:

- **Every page says where its claims come from**: `from` is `run`, `read`, `doc`, `plan`, `idea`, `change` or `agent`. An assessment says it for each finding.
- **Problem or meant.** Something that sounds bad gets a `status`: `'problem'`, `['intended', where]`, `'open'` or `'solved'`.
- **Words**: a page that explains a term says so with `explains: ['Term']`. `terms` gives for each the other names not to write.
- **What is left out** goes to `leaveOut` with the reason: a file of the scope, or a requirement, a decision without alternatives or a group of tasks that the reader does not need.

A reason is read by people. Do not use these lists to silence a mistake.

## Time

Every page says when it is true. The mark stands under the title.

| `time` | The reader sees | When |
|---|---|---|
| `'now'` | Today | The code works this way on the commit of the document |
| `'planned'` | Planned | The change will build it |
| `'open'` | Not decided | Only a fork has it, while the owner has not agreed |
| `['now', 'planned']` | Both | The page compares. Each half then has its own mark |

A block of a page that compares takes the mark as its `status`: `'now'` or `'planned'` for a panel, `'changes'`, `'new'` or `'goes'` for a row or a note. The ready pages `nowThen` and `beforeAfter` do this by themselves.

## The change

`sd.mjs change` is what a script finds without understanding. The document must show every line of it.

- **Requirements** and their scenarios, from the specifications of the change.
- **Decisions**: the headings of the third level under "Decisions" in `design.md`. One that names alternatives is a fork.
- **Open questions**: the items under "Open Questions". Each one is a fork.
- **Groups of tasks**, from `tasks.md`.

A design is written freely. Read it yourself: a decision that stands there without a heading of its own goes to `decisions` of `project.json`, with its words as they stand in `design.md`:

```json
"decisions": {"The code of a gift card is stored as a hash": "The code of a gift card is stored as a hash, the way a password is"}
```

Settings of `project.json` that only this skill has:

| Setting | What it is |
|---|---|
| `change` | The name of the change. The `openspec` command finds its folder |
| `changeDir` | Its folder, if the command cannot find it |
| `decisions` | Decisions that only reading has found, see above |
| `newNames` | Names that the change will bring and does not write down: `{"name": "the reason"}` |

## Forks

A fork is a page: `fork('The question?', {id}, {about, options, why})`.

- **`about`** is what it decides: `'design:<decision>'` or `'question:<open question>'` as `sd.mjs change` lists them, or `'agent:<a few words>'` for something the change does not say.
- **`options`**: 2 to 4, each `{title, text, price}`. `text` says what the option means, `price` what it costs later. One has `pick: true`: the option the plan takes.
- **`why`**: the reason for the pick, in two sentences.

The page says by itself whether the owner has decided. `sd.mjs decide` writes the agreement into `forks.json` of the work folder: the option, who, when, and a mark of the words. The agreement holds as long as the words of the decision in the change and the pick on the page stay the same. If either changes, the fork is open again.

The strict check wants a fork for every decision with alternatives, for every open question and for every page that comes `from: ['agent']`. A fork cannot be left out with a reason.

With four options the tiles are narrow: keep each text to one short sentence.

## Ready, open, stale

`sd.mjs ready` says one of three things:

| It says | What it means | What to do |
|---|---|---|
| Ready | No fork is open, and the document is made from this change and this commit | Tell the owner that the plan can be applied. Do not apply it |
| Open | Some forks wait for the owner. It lists them | Decide together, see `SKILL.md` |
| Stale | The change or the code has moved since the last build. It names what | Run `sd.mjs next`: it names the pages that rest on the changed places. Read them against the change, then build |

The first page of the document shows the same, in the line under its title. Nobody types that line.

## Ready pages

The topics that every plan has are arranged once. You give the content, and the blocks, sizes, icons and headings are set. Write `null` as the title to take the usual one.

| Topic | Ready page | Its data |
|---|---|---|
| The whole plan in six texts, the first page | `brief` | `why`, `changes`, `flow`, `decide`, `risk`, `done` |
| What the change covers, and what it leaves alone | `scope` | `inside`, `outside`: 3-6 `[icon, title, text, tone]` |
| Today beside the plan, step by step | `nowThen` | `now`, `then`: 3-6 `[icon, title, text, tone, mark]` |
| A place where the plan could go another way | `fork` | see [Forks](#forks) |
| The order of the work | `order` | `steps`: 3-5 `{icon, title, text, task}`, `checked`, `unchecked` |
| The files the change touches | `touch` | `files`: 3-7 `[path, what happens, 'changes' / 'new' / 'goes']` |
| What holds on a failure, and where a person must help | `whatIf` | as in [design.md](design.md#grid-and-composition) |
| The weak and the strong sides of the plan | `assessment` | six findings |
| A screen today and as planned | `beforeAfter` | see [What the user sees](#what-the-user-sees) |

The other ready pages of [design.md](design.md#grid-and-composition) work here too: `glossary`, `stack` (mark with `added: true` what the change brings), `tree`, `request`, `operations`, `failure`, `walkthrough`, `meet`, `legend`. All other pages are built freely from blocks.

The strict check asks for `brief`, `scope`, `whatIf`, `order`, `touch` and `assessment`. If the plan has no such topic, or another page tells it better, say why in `ownDesign` of `project.json`.

## Structure

The cover, the first page, the contents, six chapters, the index.

1. **Why, and what stays out.** The reason, what the change covers and what it leaves alone, the words, the size of the change, what it is built with.
2. **How it works today.** Who talks to whom, the main path, the code that the change touches, the screen. Everything here is `now` and is checked against the code.
3. **How it will work.** Who talks to whom after the change, the main path beside the one of today, the contracts, the data, the sketch of the screen.
4. **The decisions.** One page for each fork, the one that matters most first.
5. **Risks and failures.** What holds and where a person must help, one page for each serious failure, the migration and the way back, and one honest assessment of the plan: six findings, not only praise.
6. **The plan of work.** The order of the groups of tasks, the files that change, how each step is checked and what nobody checks.

Every chapter has an opener: on the left the title, the chapter's one idea and three things the reader will be able to do, on the right the illustration. A chapter has at least two pages after it.

A map and a sequence must be shown in both times: who talks to whom today and after the change, and the order of calls today and after it.

If something does not apply, say so in one sentence. Do not make an empty page.

## The short version

What the owner needs to decide, in 10 to 15 pages with the cover and the contents. No chapters, no index.

- **First page: `brief`.** Somebody who reads only this page knows what changes, what is asked of them and whether the plan can be built.
- **Then the best pages of the full version**, taken over with `reuse('id')`: what the change covers, who talks to whom, today beside the plan, the screen, the forks, the main risk, the order of the work. A page is never copied, so the two versions cannot disagree.
- **The forks that matter.** At least one, if the plan has any. The first page counts all of them, also those that only the full version shows.
- **Only the short one asked for**: study the change and the code just as carefully, and write all pages in `short.mjs`.

## What the user sees

A change that touches a screen shows it twice: `beforeAfter(title, options, {before, after, changes})`.

- **`before: {screen, alt}`** is a record of the running app, made with `sd.mjs screen`. Start the app with made-up data and record the component, not the whole window:
  ```bash
  sd.mjs screen order http://localhost:3000/orders/1042 --select '.order-card'
  ```
  `--click '.open'` presses something first, `--width 390` makes the window as narrow as a phone, `--in <folder>` names the repository the app runs from. With `--sign-in` a window opens and the user signs in there.
- **`after: {sketch, alt}`** is a sketch. Write a small HTML file in `sketches/` that draws the planned component with the styles of the app, and record it:
  ```bash
  sd.mjs screen order-plan sketches/order.html --sketch --select '.order-card'
  ```
  The page puts the mark "Sketch, not built" on the picture. A sketch proves nothing, and it can never stand for a screen of today.
- **`changes`**: 2 or 3 `{title, text, before, after}`. `before` and `after` are the texts on the two pictures that show the change. The numbers appear by themselves.

Give the page `time: ['now', 'planned']`, `from: ['read', 'change']` and the requirement in `cites`. Both pictures must show made-up data only.

## Length

The full version has at least 12 pages plus one for each requirement, decision and open question, and at most 30 are asked for. A usual change comes to 20 to 40 pages. A change that needs far more is too large to decide at once: propose to split it first.

## Check

`sd.mjs build` refuses to make the document while any of these is wrong:

- **Truth about today**: code, names, numbers and proofs, as in [Evidence](#evidence).
- **Truth about the plan**: every page says when it is true, a planned page names its place in the change, every place exists, no name comes from nowhere, and no code is shown that does not exist.
- **Completeness**: six chapters of at least two pages, `brief` first, a map and a sequence in both times, the ready pages of [Ready pages](#ready-pages), one assessment that is not only praise, enough pages, its own illustration for each chapter, nothing left from the sample.
- **Coverage**: every requirement, decision and group of tasks is cited by a page or left out with a reason.
- **Forks**: one for every decision with alternatives, every open question and every assumption. One pick each. Nothing undecided outside a fork.
- **The short one**: 10 to 15 pages, `brief` first, a map, the main path, the main risk, the order of the work and a fork.
- **Access, typography, wording, colours, example, voice, logic, layout, navigation**: the same checks as in a knowledge transfer, see [design.md](design.md) and [voice.md](voice.md).

Checks of two kinds. **Truth, reading and completeness** have no exception: fix the content. **Form** has a way out with a reason: `ownDesign` for a ready page, `style` for a title or a sentence, `leaveOut` for what the reader does not need. A reason is a sentence about this page, not "it is fine".

Fix a problem in the content. Never change the skill to make a message go away. If a check itself is wrong, tell the user.

**What no script can see** is your part:

- Is every sentence about the plan what the change says? A script knows that the requirement exists, not that the page tells it right. Read the page beside the place it cites.
- Are all forks found? A script finds alternatives that the design names. A choice that the design makes without a word is found only by reading.
- Is the price of every option honest? An option made to lose is no option.
- Does the sketch look like the app? Take its colours, fonts and distances from the real screen.
- `sd.mjs look` remembers which pages it drew. Look at every page at full size, then at the sheets of 12: do the pages differ, is there air, does the eye find the main thing?
- Read the titles in a row, then the texts aloud.
