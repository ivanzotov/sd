---
name: sd
description: Builds a system design document for a planned change, after the plan is written and before any code. One interactive HTML file (or on request a PDF) shows how the system works today, how it will work, which decisions the plan makes and which are still open, checked against the code and against the plan and drawn in the project's own style. The owner decides the open points, the plan is updated, and the document says when it is ready to be built. Use when someone asks for a system design, SD, a design document or a walkthrough of an OpenSpec change before it is applied, or wants to see and decide what an agent is going to build.
license: MIT
compatibility: Works in Claude Code and Codex. Needs Chrome, Node.js, uv and the openspec command. Chrome does not start inside the sandbox of an agent, so the commands that open it run outside the sandbox.
---

# System design

Show one planned change to its owner before any code is written, and design it together with them.

The plan is a change of [OpenSpec](https://github.com/Fission-AI/OpenSpec): a proposal, a design, specifications and tasks. The skill runs after the plan is proposed and before it is applied.

## Usage

```
/sd <change> [html | pdf] [language] [length]
```

- **change**: the name of a change of OpenSpec. Without a name, take the only change that is not finished. If there are several, name them and ask. If the project does not use OpenSpec, or has no such change, say so and make nothing: no document and no `openspec` folder.
- **format**: **HTML by default**. A PDF only when the user asks for it.
- **language**: the language the user writes in.
- **length**: by default **two** versions in one file, the short one for the decisions and the full one with everything. `full` or `short`, in any words, makes only that one.

Read before starting: [references/document.md](references/document.md), [references/design.md](references/design.md) and [references/voice.md](references/voice.md).

## Workflow

1. **Research** the change and the code it touches.
2. **Find the project's style**.
3. **Plan** the list of pages.
4. **Show a sample and wait for the answer**.
5. **Build** everything.
6. **Check** with scripts and by eye, and fix what they find.
7. **Hand over**, then [decide together](#deciding-together) until nothing is open.

`sd.mjs next` names the one step to do now. Run it after every step, until it says that nothing is left. You may work in another order: it only looks at what the folder holds.

A check that fails is fixed in the content. Never change the skill or list a mistake as an exception to get past it.

`<skill>` in the references is the folder of this file. It depends on how the skill was installed, so do not guess it. Never write into it: the results belong to the project.

If the user wants the skill itself to work or look better, read [references/improving.md](references/improving.md).

## What the skill never does

- It never changes the code of the project.
- It never applies the change and never starts to implement it, even when every decision is made. It says that the plan is ready and stops.
- It never writes into the change without a yes, see [Deciding together](#deciding-together).
- It never makes an `openspec` folder or a change. A project without them gets a sentence, not a setup.

## Goal

Afterwards the owner can:

1. **Explain** in two minutes what will be different and why.
2. **Compare** how a request runs today with how it will run.
3. **Decide** every point where the plan could go another way, knowing what each option costs.
4. **Name** the main risk and what happens when it comes true.
5. **Say** whether the plan may be built, and in which order.

The short version covers 1, 3 and the start of 2 and 4. Say so when handing it over.

## Research

- Start with `sd.mjs change`: a script lists the requirements, the decisions, the open questions and the groups of tasks. The document must show every one of them. The list is a floor: read `design.md` yourself, because a decision may stand there without a heading.
- **Read the code that the change touches**: the files its tasks name, who calls them, their tests. Half of the document is about today, and that half is checked against the code like a knowledge transfer.
- **Find out what the user sees today.** If the change touches a screen, record it from the running app, and draw the planned one as a sketch.
- **Look for what the plan does not say.** A choice that the change makes without saying so, and anything you had to assume to understand it, is a fork for the owner.
- Pick one word for each concept that has several names. Show once that they mean the same thing.
- Pick one running example, a made-up person and their data, for the pages that follow a scenario.

## The project's style

**The look belongs to the project, never to this skill or to another project.** Colours, fonts, logo, corner shapes and light or dark background are found again for every project.

1. Look for a design system: a design document, tokens, CSS variables, a Tailwind theme, a component library, the live site. Then for finished material: an earlier system design or knowledge transfer, decks.
2. Write down what you found and where: the brand colour, the background, text and code fonts, logo file, corner radius.
3. **Never pick the other colours yourself.** A script works out the whole palette from the brand colour: `sd.mjs colors '#2456c9'`. See [the colours](references/design.md#colours).
4. Nothing found? Propose one brand colour and one pair of fonts, and show them in the sample.
5. Fonts must support the language, for example Cyrillic.

## Accuracy

A plan has two kinds of truth, and every page says which one it tells: `time: 'now'`, `'planned'` or `'open'`.

- **Today is checked against the code.** Code is read from the file, names exist in the project, numbers are counted, and "confirmed by running" has a recorded run. If the change repairs something, reproduce it today and record the run.
- **What is planned is checked against the change.** Every such page names the requirement, decision or task that says it. The check looks for that place.
- **What the change does not say is an assumption of yours.** It is marked as one, and it is a fork: the owner decides it, not you.
- **Nothing that is not built is shown as built.** A planned screen is a sketch with a mark on the picture. Planned code is never typed: the document shows the code of today and says which lines will change or go.
- The change is the truth about the plan. When it contradicts itself or the code, say so on a page and make it a fork.
- Include no secrets and no real customer data.

## Deciding together

The document is the start of a conversation, not its result. A point where the plan could go another way is a **fork**: a page with the options, what each one costs, your pick and the reason. Every fork is open until the owner has agreed, also a decision that `design.md` already calls made: you made it, not they.

After handing over:

1. Run `sd.mjs ready` and tell the owner which forks are open, the most important one first.
2. **The owner agrees with a pick**: record it with `sd.mjs decide '<fork>'`. If they agree with all that is left, `sd.mjs decide --all`. Record only what they have said, never what you expect them to say.
3. **The owner takes another option, or wants something changed**: the change has to say so, because the change is what gets built. A decision that lives only in the document is lost.
   - Name the files of the change and the edits you would make, in a few lines.
   - Ask a yes-or-no question and **wait for the answer in their next message**. An answer to a question about the design is not a yes to writing.
   - After a yes, make exactly those edits. Use the skill `openspec-update-change` if it is installed. Otherwise edit the files and run `openspec validate <change>`.
   - Then make the pages say the same: the pick of the fork, the pages that cite the edited place. `sd.mjs next` names them.
   - Only now record the decision with `sd.mjs decide`.
4. **An open question or an assumption of yours is decided**: propose to write the answer into `design.md` as a decision, the same way. Then the fork is about that decision.
5. Build again. The first page says whether the plan can be built.

When `sd.mjs ready` says "Ready", tell the owner that the plan can be applied, and stop. Starting the work is their step.

If the change or the code moves after the document was made, the document is stale: `sd.mjs ready` says so, and `sd.mjs next` names the pages to read again. A fork whose words have changed is open again.

## Writing

Write like good product documentation: neutral, plain, in full sentences about what the system does. Read [references/voice.md](references/voice.md) first. The main rules:

- The subject is the system, a service, the user or a table. Not "we" and not a person with a name.
- A program has no will: it does not know, believe, stay silent or make mistakes. It stores, returns, checks, shows.
- Today is told in the present tense, the plan in the future. A reader who sees only one sentence must know which it is.
- Full sentences with a verb. No fragments, officialese, slogans, images or jokes.
- Explain a new term when it first appears. Call one thing by one word everywhere.
- The price of an option is what it costs later: work, risk, a limit. "More complex" is not a price.
- When everything is written, somebody else reads each text apart from the layout.

## Hand over

Give a link to the result. In a few lines say:

- how many forks are open, and which one matters most,
- what was confirmed by running and what was not checked,
- what the change does not say and you had to assume.

Then go on with [Deciding together](#deciding-together).
