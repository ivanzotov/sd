// The only command of the system design document. It lives in the skill and works on a folder that holds nothing but the content.
//
//   node sd.mjs change <name> [--in <project>]  what a script finds in a change of OpenSpec: requirements, decisions, open questions, tasks
//   node sd.mjs change --change-dir <folder>    the same for a folder, without the openspec command
//   node sd.mjs change <work folder>            the same for the change of a work folder, with decisions of its project.json. --json for a program
//   node sd.mjs decide <about> ... | --all [--by <who>] [--in <folder>]   the owner agrees with the pick of a fork. Only after they have said so
//   node sd.mjs ready [folder]                 may the plan be built: ready, open or stale. Exit code 0 only when it may
//   node sd.mjs new <folder> --repo <project>   a folder with a sample of every block
//   node sd.mjs check [folder]                  every check except "is anything missing"; use it after each chapter
//   node sd.mjs look [folder] [pages]           pictures of the pages in out/look, for example: look . 12-20
//   node sd.mjs prove <name> [--in <folder>] -- <command>   runs a command and records the result as a proof
//   node sd.mjs screen <name> <url> [--select '.card'] [--data 'GET /orders/1'] [--in <folder of the app>]   records what the user sees today
//   node sd.mjs screen <name> <file.html> --sketch [--select '.card']   records a sketch of a screen that is not built yet
//   node sd.mjs sample [folder]                 out/sample.html, marked SAMPLE, before the whole document is ready
//   node sd.mjs build [folder]                  the finished document, only when there is not a single problem
//   node sd.mjs next [folder]                   the one step to do now. Run it again after every step, until it says that nothing is left
//   node sd.mjs read [folder]                   the texts nobody has read yet, as a list. --answers <file.json> takes the answers
//   node sd.mjs logic [folder]                  which rules of logic were tested on the pages, and what breaks them
//   node sd.mjs colors <#brand> [--page #hex]    prints the palette of a brand colour
//   node sd.mjs recolor <file.svg> [folder]     puts the palette into an illustration instead of typed colours
//   node sd.mjs grid [folder]                   out/grid.pdf with the grid drawn over every page
//   build makes the formats and versions that project.json asks for: result.html with both versions, or result.pdf and result-short.pdf. The others take --short for the short one.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {main} from './engine.mjs'
import {use} from './skill.mjs'
import profile from './profile.mjs'

use(profile)
export {inspect, next, python, tryHtml} from './engine.mjs'

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).then((code) => process.exit(code), (e) => { console.error(e.message); process.exit(1) })
