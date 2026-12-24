// What a system design must have to be complete.
import fs from 'node:fs'
import path from 'node:path'
import {checkCoverage, planNow} from './plan-rules.mjs'

/** Topics the strict check wants to see made by a ready page, or explained in ownDesign of project.json. */
export const EXPECTED = ['brief', 'scope', 'whatIf', 'order', 'touch', 'assessment']
const CHAPTERS = 'why and what stays out, how it works today, how it will work, the decisions, risks and failures, the plan of work'
/** The short document: what it needs, as ready pages or kinds of blocks, and why. */
const SHORT = [[['map'], 'who talks to whom'], [['nowThen', 'sequence', 'steps'], 'the main path, today and after the change'], [['failure', 'whatIf'], 'the main risk'], [['order'], 'the order of the work']]

/** The texts and pictures of the sample must be gone. */
function leftovers({pages, used, work, template, file, say}) {
  const texts = new Set([...fs.readFileSync(path.join(template, file), 'utf8').matchAll(/'((?:[^'\\]|\\.){24,})'/g)].map((m) => m[1]))
  const left = pages.flatMap((p) => (p.texts ?? []).map((t) => t.raw)).filter((raw) => texts.has(raw))
  if (left.length) say('unfinished', `the text of the sample is still in ${file}, ${left.length} times: "${left[0].slice(0, 50)}"`)
  const samples = fs.readdirSync(path.join(template, 'art')).map((f) => fs.readFileSync(path.join(template, 'art', f), 'utf8'))
  if (used.arts.some((a) => fs.existsSync(path.join(work, a.file)) && samples.includes(fs.readFileSync(path.join(work, a.file), 'utf8')))) say('unfinished', 'an illustration of the sample is still in use')
}
const twice = (pages, say, id) => { const titles = pages.map((p) => p.title); for (const t of new Set(titles.filter((x, i) => titles.indexOf(x) !== i))) say(id, `two pages have the title "${t}"`) }

export function checkShort({kit, project, say, template}) {
  const {pages} = kit, total = pages.length + 1
  // The contents come by themselves.
  if (total < 10 || total > 15) say('short', `the short document has ${total} pages, 10 to 15 are allowed. ${total > 15 ? 'Leave out what the owner does not need to decide' : 'The main path or the main risk is probably missing'}`)
  if (pages[1]?.pattern !== 'brief') say('short', 'the page after the cover must be brief(...): the whole plan in six texts')
  for (const [kinds, why] of SHORT) if (!pages.some((p) => kinds.includes(p.pattern) || p.kinds?.some((k) => kinds.includes(k)))) say('short', `the short document has no ${kinds.join(' or ')}: ${why}`)
  if (planNow().asked.length && !pages.some((p) => p.pattern === 'fork')) say('short', 'the short document shows no fork, and the plan has some. Take over the one that matters most')
  twice(pages, say, 'short')
  leftovers({pages, used: kit.used, work: kit.work, template, file: 'short.mjs', say})
}

export function checkComplete(given) {
  const {kit, project, work, say, template} = given, {pages, used} = kit
  const chapters = pages.filter((p) => p.kind === 'opener').map((o) => ({opener: o, pages: pages.filter((p) => p.chapter === o.chapter && p !== o)}))
  if (chapters.length !== 6) say('chapters', `the document has ${chapters.length} chapters, six are needed: ${CHAPTERS}`)
  for (const {opener, pages: own} of chapters) if (own.length < 2) say('chapters', `chapter ${opener.chapter} has only ${own.length} ${own.length === 1 ? 'page' : 'pages'} after its opener`)
  if (pages[1]?.pattern !== 'brief') say('chapters', 'the page after the cover must be brief(...): the whole plan in six texts')
  // The reader compares: what talks to what, and in which order, today and after the change.
  for (const [kind, what] of [['map', 'who talks to whom'], ['sequence', 'the order of calls']]) for (const [time, when] of [['now', 'today'], ['planned', 'after the change']])
    if (!pages.some((p) => p.kinds?.includes(kind) && p.time?.includes(time))) say('chapters', `no page shows ${what} ${when}: a ${kind} on a page with time: '${time}'`)
  for (const name of EXPECTED) {
    const ready = pages.some((p) => p.pattern === name), own = name in (project.ownDesign ?? {})
    if (!ready && !own) say('ready', `no page is made with ${name}(...). Use it, or explain in ownDesign of project.json why this document needs another page or none`)
    if (ready && own) say('ready', `project.json: ownDesign["${name}"] is not needed, ${name}(...) is in use`)
  }
  const judged = pages.filter((p) => p.pattern === 'assessment')
  if (judged.length > 1) say('chapters', `${judged.length} pages assess the plan, one is enough: its six weakest and strongest sides`)
  if (judged[0] && !/t-warn|t-bad/.test(judged[0].html.replace(/<span class="from">[\s\S]*?<\/span>/g, ''))) say('chapters', 'the assessment only praises the plan. Name what is weak in it')
  twice(pages, say, 'chapters')
  const arts = used.arts.map((a) => fs.existsSync(path.join(work, a.file)) ? fs.readFileSync(path.join(work, a.file), 'utf8') : a.file)
  if (new Set(arts).size < arts.length) say('art', 'the cover and every chapter need an illustration of their own')
  leftovers({pages, used, work, template, file: 'pages.mjs', say})
  checkCoverage(given)
  const change = planNow().change
  if (change) {
    const least = Math.min(30, 12 + change.requirements.length + change.decisions.length + change.questions.length)
    if (pages.length < least) say('coverage', `${pages.length} pages are too few for a change with ${change.requirements.length} requirements and ${change.decisions.length} decisions, at least ${least} are expected`)
  }
}
