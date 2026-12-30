# Changelog

## 0.1.2

- A document of 100 pages and more passes the check of its contents.
- The tree of the files shows only the end of a long path at the top of its second column. Before, a deep folder ran over itself there. The check of the layout now finds a name that is too long.
- The engine of the document is the one of kt 0.15.2.

## 0.1.1

- The skill works in Codex as well: `$sd` there. The README says how to install it.
- Chrome does not start inside the sandbox of an agent. A command that needs it now says so and asks to be run outside the sandbox.
- The engine of the document is the one of kt 0.15.1.

## 0.1.0

- `/sd <change>` shows a change of OpenSpec as one HTML file before any code is written: how the system works today, how it will work, the decisions, the risks and the order of the work. A short version and a full one, a PDF on request.
- Every page says when it is true: today, planned or not decided. Today is checked against the code. What is planned names its place in the change, and the check looks for it.
- A point where the plan could go another way is a fork: the options, what each one costs, the pick and the reason. `sd.mjs decide` records that the owner agrees. A fork is open again when its words change.
- The document must show every requirement, decision and group of tasks of the change, or say why not.
- `sd.mjs ready` says whether the plan may be built: ready, open or stale. The first page of the document says the same.
- A screen that is not built is shown as a sketch with a mark on the picture.
- The engine of the document is the one of [kt](https://github.com/ivanzotov/kt) 0.15.0. `engine.json` lists its files, and `.github/scripts/engine.sh` checks that they are the same.
