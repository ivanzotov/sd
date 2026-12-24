// What makes this engine the system design: its command, its sample, its pages and its checks.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {changeText, findChange, readChange} from './change.mjs'
import {STATES, built, checkName, checkPages, decide, finishPages, next, notCode, page, prepare, ready} from './plan-rules.mjs'
import {EXPECTED, checkComplete, checkShort} from './plan-complete.mjs'
import {makePlanPatterns} from './plan-patterns.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const words = JSON.parse(fs.readFileSync(path.join(HERE, 'plan-words.json'), 'utf8'))

/** sd.mjs change <name> [--in <project>] | --change-dir <folder> | <work folder>: what the change holds. */
async function change(rest, {option}) {
  const dir = option('--change-dir'), project = option('--in'), [given] = rest
  // A work folder knows its change and the decisions that only reading has found.
  const settings = given && fs.existsSync(path.join(given, 'project.json')) ? JSON.parse(fs.readFileSync(path.join(given, 'project.json'), 'utf8')) : null
  const where = settings
    ? findChange({name: settings.change, dir: dir ?? settings.changeDir, project: project ?? path.resolve(given, settings.repo ?? '.')})
    : findChange({name: given, dir, project: project ?? '.'})
  const found = readChange(where, {decisions: settings?.decisions})
  if (!found.name) throw new Error(found.problems.join('\n'))
  console.log(rest.includes('--json') ? JSON.stringify({...found, text: undefined}, null, 1) : changeText(found))
  return found.problems.length ? 1 : 0
}

export default {
  name: 'sd',
  entry: path.join(HERE, 'sd.mjs'),
  template: path.join(HERE, '../../assets/pdf'),
  expected: EXPECTED,
  checkComplete,
  checkShort,
  steps: [
    ['Make the files run', ['folder', 'settings', 'repo', 'change', 'colors', 'theme', 'import', 'content', 'order']],
    ['Make it true', ['name', 'claim', 'counted', 'proof', 'fact', 'example', 'lines', 'file', 'link', 'secret', 'stack', 'logo', 'origin', 'screen', 'time', 'cites']],
    ['Forget nothing', ['chapters', 'ready', 'tree', 'coverage', 'fork', 'short', 'art', 'unfinished', 'terms']],
    ['Use the blocks as they are meant', ['count', 'size', 'options', 'block', 'tone', 'parts', 'icon', 'color', 'html', 'notes', 'map', 'access', 'contrast', 'logic']],
    ['Make the text read well', ['wording', 'style', 'example', 'typography', 'language', 'text']],
    ['Make every page fit', ['layout']],
    ['Let somebody else read the texts', ['read']],
  ],
  start: {
    title: 'The pages are still the sample. Study the change and the code it touches, then replace it.',
    lines: (me, folder) => [
      `${me} change ${folder}    lists the requirements, decisions, open questions and tasks of the change. Read the code as well`,
      'Set the brand colour and the fonts of the project, see references/design.md',
      'Plan the pages: every title says one thought, and the titles in a row tell the whole story',
      `Write five pages, then: ${me} sample ${folder}    Show the sample to the user and wait for the answer`,
    ],
  },
  handOver: 'Say which forks are open, what was confirmed by running and what was not checked, and ask for the decisions',
  commands: {change, decide, ready},
  patterns: makePlanPatterns,
  next,
  built,
  words,
  states: STATES,
  origins: {change: 'list-checks', agent: 'cpu'},
  pageOptions: ['time', 'cites'],
  page,
  settings: ['changeDir', 'decisions', 'newNames'],
  reasons: ['newNames'],
  notCode,
  prepare,
  finishPages,
  screens: false,
  sketch: true,
  checkPages,
  checkName,
}
