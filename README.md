# sd

**System design with your agent, before the code.** Type `/sd` and your agent shows what it is about to build: how the system works today, how it will work, and the decisions that are still yours.

[![Agent Skill](https://img.shields.io/badge/Agent_Skill-compatible-1f2328)](https://agentskills.io)
[![MIT](https://img.shields.io/badge/license-MIT-1f2328)](LICENSE)

[![The first page of a plan: why, what changes, the main path, what the owner decides, the main risk and how it is proved. The line under the title says that one decision waits for the owner](.github/assets/page-brief.webp)](https://ivanzotov.github.io/sd-example/)

<p align="center"><b><a href="https://ivanzotov.github.io/sd-example/">Open this document</a></b> · <b><a href="https://github.com/ivanzotov/sd-example/tree/main/openspec/changes/add-gift-cards">See its change</a></b></p>

A plan in four text files is hard to judge. You approve it, the agent builds it, and only then you see what it decided on its way. `sd` runs between the two steps: after the plan is written and before it is applied. It works on a change of [OpenSpec](https://github.com/Fission-AI/OpenSpec).

The document was made for a planned change in a made-up book shop: a gift card pays for an order. Nothing of the change is built.

## Install

In Claude Code:

```
/plugin marketplace add ivanzotov/sd
/plugin install sd@sd
```

In Codex:

```bash
git clone https://github.com/ivanzotov/sd.git ~/.agents/skills/sd
```

Then, inside your project, when a change is proposed:

```
/sd add-gift-cards
```

In Codex the command starts with a dollar sign: `$sd add-gift-cards`.

Or just ask: "show me what you are going to build". [Other ways to install](#other-ways-to-install)

## What you get

Every page answers one question.

<table>
<tr>
<td width="50%" valign="top"><b>What will be different?</b><br><a href="https://ivanzotov.github.io/sd-example/#s-steps"><img alt="Two columns: the steps of a payment today, and after the change with one new step and two changed ones" src=".github/assets/page-steps.webp"></a></td>
<td width="50%" valign="top"><b>What is still mine to decide?</b><br><a href="https://ivanzotov.github.io/sd-example/#s-which"><img alt="A fork: three options with what each one costs, the pick of the agent and its reason" src=".github/assets/page-which.webp"></a></td>
</tr>
<tr>
<td valign="top"><b>What will the user see?</b><br><a href="https://ivanzotov.github.io/sd-example/#s-look"><img alt="The order card of today beside a sketch of the planned one, marked as a sketch that is not built" src=".github/assets/page-look.webp"></a></td>
<td valign="top"><b>What can go wrong?</b><br><a href="https://ivanzotov.github.io/sd-example/#s-risks"><img alt="Two lists: what keeps working on a failure, and where somebody has to step in" src=".github/assets/page-risks.webp"></a></td>
</tr>
</table>

Afterwards you can say what will change and why, compare a request of today with one after the change, decide every open point knowing its price, and tell whether the plan may be built.

## You decide, the plan follows

A place where the plan could go another way is a **fork**: the options, what each one costs later, the pick of the agent and its reason. Every fork is open until you have agreed, also a decision that the design already calls made.

- **You agree**: the agent records it, and the page says "Chosen by the owner".
- **You take another option**: the agent names the files of the plan and the edits, waits for your yes, changes the plan and builds the document again.
- **The plan changes later**: a fork whose words have changed is open again, and the document says that it is stale.

The first page says whether the plan can be built. `sd` never builds it: it says "ready" and stops.

## Short and full, both by default

One command makes two versions in one file. A switch at the top leads from one to the other.

<table>
<tr>
<td width="50%" valign="top"><b>Short</b>: 11 pages in the example<br><br><a href="https://ivanzotov.github.io/sd-example/#s-p1"><img alt="All pages of the short version" src=".github/assets/short.webp"></a></td>
<td width="50%" valign="top"><b>Full</b>: 27 pages in the example<br><br><a href="https://ivanzotov.github.io/sd-example/#p1"><img alt="All pages of the full version" src=".github/assets/full.webp"></a></td>
</tr>
<tr>
<td valign="top"><b>For</b> the decisions</td>
<td valign="top"><b>For</b> whoever wants every detail before saying yes</td>
</tr>
<tr>
<td valign="top">The plan in six texts, what it covers, who talks to whom, today beside the plan, the screen, the forks, the main risk, the order of the work</td>
<td valign="top">Six chapters: why and what stays out, how it works today, how it will work, the decisions, risks and failures, the plan of work</td>
</tr>
</table>

Need only one? Say `/sd add-gift-cards short` or `/sd add-gift-cards full`. A PDF comes on request: `/sd add-gift-cards pdf`.

## Checked against the code and against the plan

An agent can write something that sounds right and is wrong. So scripts compare the pages with both sources, and nothing is made while they find a mistake. These are real messages, shortened, after four mistakes were put into the example:

```
page 14  `bonus_amount` is neither in the code nor in the change
page 14  the change has no "spec:gift-cards/Paying twice". Close: spec:gift-cards/Paying once
page 26  note 1 does not say what the plan does to these lines. The code shown is the code of today
         no page asks the owner about "question:Does a gift card expire?", and it is an open question
```

- **Every page says when it is true**: today, planned or not decided.
- **Today** is checked against the code: code is read from the files, names exist, runs are recorded.
- **What is planned** names the requirement, decision or task that says it, and the check looks for that place.
- **What the plan does not say** is marked as an assumption of the agent, and is a fork.
- **Nothing is forgotten**: every requirement, decision and group of tasks is shown, or left out with a reason.
- **Nothing unbuilt looks built**: a planned screen is a sketch with a mark on the picture, and code that does not exist is never shown.

No script can tell whether a sentence says what the plan means. The agent reads each page beside the place it cites, and you should read the forks.

## How it works

1. **Reads** the change and the code it touches.
2. **Takes the style of your project**: brand colour, fonts and logo.
3. **Shows a sample** and waits for your answer.
4. **Builds and checks** every page, and has another agent read the texts.
5. **Decides with you**: you answer the forks, the plan is updated after your yes, the document is built again.

It never changes the code, never applies the change and never writes into it without your yes.

## Options

```
/sd <change> [format] [language] [length]
```

| Option | Values | Default |
|---|---|---|
| change | the name of a change of OpenSpec | the only unfinished one, or it asks |
| format | `html`, `pdf` | `html` |
| language | any | the language you write in |
| length | `full` or `short` | both versions |

Installed as a plugin, the full name of the command is `/sd:sd`.

## Requirements

Chrome or another Chromium browser, Node.js, [uv](https://docs.astral.sh/uv/) and the [`openspec`](https://github.com/Fission-AI/OpenSpec) command.

### Other ways to install

With the [`skills`](https://github.com/vercel-labs/skills) CLI:

```bash
npx skills add ivanzotov/sd -g
```

With git:

```bash
git clone https://github.com/ivanzotov/sd.git ~/.claude/skills/sd
```

The skill works in Claude Code and Codex. It has not been tried in other agents.

Chrome does not start inside the sandbox of an agent. When a command of the skill says so, the agent asks to run it outside the sandbox. Allow it, or the document cannot be built.

## What's inside

```
SKILL.md                 goal, workflow, accuracy, deciding together
references/document.md   steps, evidence, forks, ready pages, structure, checks
references/design.md     grid, diagrams, icons, code, logos, illustrations
references/improving.md  how to change the skill without spoiling what is good
scripts/pdf/             the engine of the document, and what makes it a system design
assets/pdf/              what a new document starts from: sample pages, colours, pictures, a sketch
```

The engine of the document is the one of [kt](https://github.com/ivanzotov/kt), which explains code that exists. `sd` shows the plan before the code, `kt` the code after it.

To change the skill, start with [AGENTS.md](AGENTS.md). Releases are in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE). The tools it uses have their own licenses.
