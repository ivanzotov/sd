// What is true of a plan. A page says when it is true: today, after the change, or not decided. Today is checked against
// the code, as in a knowledge transfer. What is planned must stand in the change, or be marked as an assumption of the agent.
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {findChange, readChange} from './change.mjs'
import {repoFolder} from './facts.mjs'
import {nearest} from './kit.mjs'

/** The values of time, and the mark each one shows under the title. */
export const TIMES = {now: 'now', planned: 'planned', open: 'undecided'}
/** The marks this skill adds, each [icon, tone]: when a page is true, what the plan does to a piece of today, who took an option, and whether the plan can be built. */
export const STATES = {now: ['check-square', 'none'], planned: ['calendar', 'accent'], undecided: ['scales', 'warn'], changes: ['pencil-simple', 'accent'], goes: ['trash', 'warn'], new: ['files', 'good'], pick: ['cpu', 'accent'], chosen: ['check-circle', 'good'], ready: ['rocket-launch', 'good']}
/** Marks of a note beside the code of today, on a page about the plan. */
const TOUCHED = ['changes', 'goes']
/** The change of the document that is checked right now. */
let plan = {change: null, project: {}, source: null, forks: {}, asked: [], files: new Set()}
const hash = (text) => createHash('sha1').update(text).digest('hex').slice(0, 12)
const FORKS = 'forks.json', BUILT = 'out/plan.json'
const readJson = (file, otherwise) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return otherwise } }

/** The folder of the change of a work folder. Asking for it takes a moment, so the answer is kept while the settings are the same. */
const folders = new Map()
function folderOf(work, project) {
  const key = [work, project.repo, project.change, project.changeDir].join('\n')
  if (!folders.has(key)) folders.set(key, findChange({name: project.change, dir: project.changeDir && path.resolve(work, project.changeDir), project: repoFolder(work, project)}))
  return folders.get(key)
}

/** A change that lies in the repository is a plan, and no code: what it names does not exist yet. The same holds for the other changes beside it. */
export function notCode({work, project, repo}) {
  try {
    const inside = path.relative(fs.realpathSync(repo), fs.realpathSync(folderOf(work, project))).split(path.sep).join('/')
    if (inside.startsWith('..') || path.isAbsolute(inside)) return null
    const plans = path.posix.dirname(inside) + '/'
    return (file) => file.startsWith(plans) && !file.startsWith(plans + 'archive/')
  } catch { return null }
}

export function prepare({work, project, source, say}) {
  plan = {change: null, project, source, forks: readJson(path.join(work, FORKS), {}), asked: [], files: new Set()}
  try {
    const found = readChange(folderOf(work, project), {decisions: project.decisions})
    found.problems.forEach((text) => say('change', text))
    // The number of a task is no number that somebody typed by hand: a text may name task 2.1.
    for (const g of found.groups ?? []) for (const n of [g.number, ...g.tasks.map((t) => t.number)]) source.numbers.add(n)
    if (found.name) plan.change = found
    // Numbers that are counted for free, like the files and lines of the code: {requirements}, {decisions}, {questions}, {groups}, {tasks}.
    if (found.name) for (const [k, n] of Object.entries({requirements: found.requirements.length, decisions: found.decisions.length, questions: found.questions.length, groups: found.groups.length, tasks: found.groups.reduce((sum, g) => sum + g.tasks.length, 0)})) source.facts[k] ??= String(n)
  } catch (e) { say('change', `project.json: change "${project.change}": ${e.message}`) }
}

/** Has the owner decided a fork? Yes, as long as the words of the change and the pick are the ones the owner agreed with.
    own: the words of a fork that the change does not hold. */
export function forkState(about, pick, own) {
  const item = plan.change && [...plan.change.decisions, ...plan.change.questions].find((x) => x.id === about)
  const mark = hash(`${own ?? item?.mark ?? ''}\n${pick}`), was = plan.forks[about]
  return {mark, decided: !!was && was.mark === mark, by: was?.by, on: was?.on}
}

/** A fork that a page asks about. The full version is written before the short one, so the short one knows all of them. */
export const noteFork = (fork) => { if (!plan.asked.some((f) => f.about === fork.about)) plan.asked.push(fork) }
/** A file that the change will add: its name may be written, though the code does not have it. */
export const expectFile = (file) => { plan.files.add(file); plan.files.add(path.posix.basename(file)) }
/** The change that is being checked, and the forks its pages ask about. */
export const planNow = () => plan

/** What time and cites of a page mean. */
export function page(o, {problem}) {
  const times = [].concat(o.time ?? []), cites = [].concat(o.cites ?? [])
  for (const t of times) if (!TIMES[t]) problem('time', `time: there is no "${t}". Use: ${Object.keys(TIMES).join(', ')}`)
  if (cites.some((c) => typeof c !== 'string')) problem('cites', "cites is a list of places in the change, like ['spec:gift-cards/Paying once', 'design:…', 'task:2.1']")
  const known = times.filter((t) => TIMES[t])
  return {marks: known.map((t) => TIMES[t]), record: {time: known, cites: cites.filter((c) => typeof c === 'string')}}
}

const named = (text, name) => new RegExp(`(?<![\\w$])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w$])`).test(text)
const inChange = (name) => !!plan.change && Object.values(plan.change.text).some((text) => named(text, name))
const future = (page) => (page.time ?? []).some((t) => t !== 'now')

/** A name on a page about the plan may be one that the change brings. */
export function checkName(name, page, say, usual) {
  if (!future(page)) return usual()
  if (name in (plan.project.newNames ?? {}) || plan.files.has(name) || inChange(name)) return
  const wrong = []
  usual((id, text) => wrong.push([id, text]))
  if (wrong.length) say('name', `\`${name}\` is neither in the code nor in the change. If the change will bring it, explain it in newNames of project.json. ${wrong[0][1]}`)
}

export function checkPages({pages, project, say, plain}) {
  const {change, source} = plan, ids = change?.ids ?? []
  for (const [name] of Object.entries(project.newNames ?? {})) {
    if (inChange(name)) say('settings', `project.json: newNames["${name}"] is not needed, the change names it`)
    else if (source?.words.has(name)) say('settings', `project.json: newNames["${name}"] is not needed, the code has this name already`)
  }
  for (const p of pages) {
    // The cover, the chapters, the contents and the answers say nothing about the system.
    if (['cover', 'opener', 'contents', 'index'].includes(p.kind) || p.id?.startsWith('answers')) continue
    const where = `page ${p.number} (${plain(p.title).slice(0, 40)})`, time = p.time ?? [], from = p.from ?? [], cites = p.cites ?? []
    if (!time.length) { say('time', `${where}: say when this is true. time: 'now' for the code of today, 'planned' for what the change will build, 'open' for what nobody has decided. A page that compares takes ['now', 'planned']`); continue }
    const told = from.some((f) => f === 'change' || f === 'agent')
    if (future(p) && !told && p.pattern !== 'assessment') say('origin', `${where}: it tells what is planned, and the code cannot prove that. Add from: ['change'] with cites, or from: ['agent'] if the change does not say it`)
    if (!future(p) && told) say('origin', `${where}: it tells how the code works today, so it comes from the code: from: ['read'] or ['run']. Is the page about the plan? Then time: 'planned'`)
    if (from.includes('change') && !cites.length) say('cites', `${where}: from: ['change'] needs cites: the requirement, decision or task that says it, like 'spec:gift-cards/Paying once', 'design:…' or 'task:2.1'`)
    if (cites.length && !from.includes('change')) say('cites', `${where}: it cites the change, so it comes from it: add 'change' to from`)
    if (change) for (const c of cites) if (!ids.includes(c)) say('cites', `${where}: the change has no "${c}". Close: ${nearest(c, ids) || 'nothing'}. The command change lists every place`)
    if (p.pattern !== 'fork' && from.includes('agent')) say('fork', `${where}: it rests on an assumption of the agent, and that is a decision for the owner. Show it with fork(...): the options, what each one costs, and your pick`)
    if (p.pattern !== 'fork' && time.includes('open')) say('fork', `${where}: what nobody has decided is a decision for the owner. Show it with fork(...), or say what the change plans: time: 'planned'`)
    if (p.pattern === 'fork' && change && ids.includes(p.fork.about) && !/^(design|question):/.test(p.fork.about)) say('fork', `${where}: a fork is about a decision or an open question of design.md, not about "${p.fork.about}"`)
    if (p.pattern === 'fork' && pages.some((q) => q !== p && q.number < p.number && q.fork?.about === p.fork.about)) say('fork', `${where}: another page asks about "${p.fork.about}" already`)
    if (future(p) && p.kinds?.includes('code')) {
      // The code on such a page is the code of today: nothing else can be read from a file.
      for (const [, n, note] of p.html.matchAll(/<li data-note="(\d+)">([\s\S]*?)<\/li>/g))
        if (!TOUCHED.some((t) => note.includes(`data-state="${t}"`))) say('time', `${where}: note ${n} does not say what the plan does to these lines. The code shown is the code of today: give the note the status 'changes' or 'goes'. Code that does not exist yet is never shown`)
    }
  }
}

// ---- nothing of the change is forgotten

/** Every requirement, decision and group of tasks is shown, and everything that could go another way is asked. Only in the full version. */
export function checkCoverage({kit, project, say}) {
  const {change} = plan, {pages} = kit
  if (!change) return
  const left = project.leaveOut ?? {}, cited = new Set(pages.flatMap((p) => p.cites ?? [])), asked = new Set(pages.filter((p) => p.pattern === 'fork').map((p) => p.fork.about))
  const shown = (x) => cited.has(x.id) || (x.tasks ?? []).some((t) => cited.has(t.id))
  const forks = [...change.decisions.filter((d) => d.alternatives), ...change.questions]
  for (const x of [...change.requirements, ...change.decisions, ...change.groups]) {
    if (forks.includes(x)) continue
    const what = x.id.startsWith('spec:') ? 'requirement' : x.id.startsWith('design:') ? 'decision' : 'group of tasks'
    if (!shown(x) && !(x.id in left)) say('coverage', `no page shows the ${what} "${x.id}". Name it in cites of the page that tells it, or explain in leaveOut of project.json why the reader does not need it`)
    if (shown(x) && x.id in left) say('settings', `project.json: leaveOut["${x.id}"] is not needed, a page shows it`)
  }
  for (const x of forks) {
    const why = x.id.startsWith('question:') ? 'it is an open question' : 'design.md names alternatives'
    if (!asked.has(x.id)) say('fork', `no page asks the owner about "${x.id}", and ${why}. Show it with fork(...)${x.id in left ? '. A fork cannot be left out: remove it from leaveOut' : ''}`)
  }
  for (const id of Object.keys(left)) if (/^(spec|design|task|question):/.test(id) && !change.ids.includes(id)) say('settings', `project.json: leaveOut["${id}"]: the change has no such place`)
}

// ---- is the plan ready to be built

/** The forks of the pages, each once. */
export const forksOf = (pages) => pages.filter((p) => p.pattern === 'fork').map((p) => ({...p.fork, title: p.title, page: p.number, id: p.id})).filter((f, i, all) => all.findIndex((x) => x.about === f.about) === i)
/** What the document rests on: the change, each of its places, and the commit of the code. */
const footing = (change, commit) => ({commit, change: change.mark, places: Object.fromEntries([...change.requirements, ...change.decisions, ...change.questions, ...change.groups].map((x) => [x.id, x.mark]))})
/** Places of the change that are not what the document was made from. */
function moved(before, now) {
  const ids = new Set([...Object.keys(before.places ?? {}), ...Object.keys(now.places)])
  return [...ids].filter((id) => before.places?.[id] !== now.places[id]).map((id) => ({id, what: !(id in now.places) ? 'gone' : !(id in (before.places ?? {})) ? 'new' : 'changed'}))
}
/** ready: nothing is open and the document is made from this change and this code. open: the owner has to decide. stale: it was made from another change or commit.
    built: what the last build wrote down, or nothing if the document is being made right now. */
export function readiness({forks, change, commit, built}) {
  const open = forks.filter((f) => !f.decided), now = footing(change, commit)
  const stale = built ? [...(built.change !== now.change ? moved(built, now) : []), ...(built.commit !== commit ? [{id: 'commit', what: `was ${String(built.commit).slice(0, 8)}, is ${commit.slice(0, 8)}`}] : [])] : []
  return {state: stale.length ? 'stale' : open.length ? 'open' : 'ready', open, stale}
}

/** After a build: what the document was made from. */
export function built({out}) {
  if (plan.change) fs.writeFileSync(path.join(out, path.basename(BUILT)), JSON.stringify(footing(plan.change, plan.source.commit), null, 1))
}

/** The pages that rest on a place of the change. A page that cites a task rests on its group. */
const restOn = (pages, id) => pages.filter((p) => (p.cites ?? []).some((c) => c === id || (/^task:\d+$/.test(id) && c.startsWith(id + '.')) || (/^task:\d+\.\d+$/.test(c) && id === c.replace(/\.\d+$/, ''))))

/** One more step of next: the change was edited after the document was made. */
export async function next({work, folder, me, runs}) {
  const record = readJson(path.join(work, BUILT), null), run = runs.find((r) => !r.short) ?? runs[0]
  if (!record || !plan.change || !run?.pages) return null
  const {stale} = readiness({forks: [], change: plan.change, commit: plan.source.commit, built: record})
  if (!stale.length) return null
  const lines = stale.flatMap((x) => {
    if (x.id === 'commit') return [`the code: the commit ${x.what}. Pages about today may be wrong now, and every proof has to be recorded again`]
    const pages = restOn(run.pages, x.id)
    return [`${x.what}: ${x.id}${pages.length ? `. Pages that rest on it: ${pages.map((p) => `${p.number} (${String(p.title).slice(0, 40)})`).join(', ')}` : x.what === 'gone' ? '' : '. No page shows it yet'}`]
  })
  return {title: 'The document is older than the change. Read these pages against the change again.', lines: [...lines, 'A fork whose words have changed is open again', `When the pages say what the change says now: ${me} build ${folder}`]}
}

// ---- the commands

const today = () => new Date().toISOString().slice(0, 10)
/** The pages as they are, without the browser. */
async function pagesOf(work) {
  const {inspect} = await import('./engine.mjs'), settings = readJson(path.join(work, 'project.json'), {})
  const seen = await inspect(work, 'check', {browser: false, keep: true, short: !(settings.versions ?? ['full']).includes('full')})
  if (!seen.pages) throw new Error(seen.problems.map((p) => `[${p.id}] ${p.text}`).join('\n'))
  return seen
}

/** sd.mjs decide [--all | <about> ...] [--by <who>] [--in <work folder>]: the owner agrees with the pick of a fork. */
export async function decide(rest, {option}) {
  const by = option('--by') ?? 'the owner', work = path.resolve(option('--in') ?? '.'), all = rest.includes('--all'), wanted = rest.filter((x) => x !== '--all')
  if (!all && !wanted.length) throw new Error("sd.mjs decide 'design:<decision>' ... [--by <who>] [--in <work folder>], or --all for every open fork. Only after the owner has said so")
  const forks = forksOf((await pagesOf(work)).pages), record = readJson(path.join(work, FORKS), {})
  for (const about of wanted) if (!forks.some((f) => f.about === about)) throw new Error(`no page asks about "${about}". The forks: ${forks.map((f) => f.about).join(', ') || 'none'}`)
  const taken = forks.filter((f) => all ? !f.decided : wanted.includes(f.about))
  for (const f of taken) { record[f.about] = {choice: f.pick, by, on: today(), mark: f.mark}; console.log(`decided: ${f.about} -> ${f.pick}`) }
  fs.writeFileSync(path.join(work, FORKS), JSON.stringify(record, null, 1) + '\n')
  const open = forks.filter((f) => !f.decided && !taken.includes(f))
  console.log(open.length ? `Still open: ${open.map((f) => f.about).join(', ')}` : 'No fork is open. Build the document again: its first page says so')
  return 0
}

/** sd.mjs ready [work folder]: may the plan be built? Exit code 0 only when it may. */
export async function ready(rest) {
  const work = path.resolve(rest[0] ?? '.'), seen = await pagesOf(work)
  if (!plan.change) throw new Error(seen.problems.filter((p) => p.id === 'change').map((p) => p.text).join('\n') || 'the change was not found')
  const r = readiness({forks: forksOf(seen.pages), change: plan.change, commit: plan.source.commit, built: readJson(path.join(work, BUILT), null)})
  if (r.state === 'stale') console.log(`Stale: the document was made from another state. ${r.stale.map((x) => `${x.id} (${x.what})`).join(', ')}. Run next`)
  else if (r.state === 'open') console.log(`Open: ${r.open.length === 1 ? '1 fork waits' : `${r.open.length} forks wait`} for the owner.\n${r.open.map((f) => `  page ${f.page}: ${f.title}  [${f.about}], the plan takes "${f.pick}"`).join('\n')}`)
  else console.log(`Ready: no fork is open, and the document is made from this change and this commit.${fs.existsSync(path.join(work, BUILT)) ? '' : ' It has not been built yet'}`)
  return r.state === 'ready' ? 0 : 1
}

// ---- the first page says whether the plan can be built

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** Fills the line under the title of brief(...). Only now is every fork known. */
export function finishPages({pages, kit, project}) {
  const brief = pages.find((p) => p.pattern === 'brief'), {words} = project
  if (!brief) return
  const open = plan.asked.filter((f) => !f.decided), name = open.length ? 'undecided' : 'ready', [icon, tone] = STATES[name]
  const first = open[0], link = first && (pages.some((p) => p.id === first.id) ? `<a href="#${first.id}">${escape(first.title)}</a>` : escape(first.title))
  const text = open.length ? `${escape(open.length === 1 ? words.briefOpenOne : String(words.briefOpen).replace('{n}', open.length))} ${link}` : escape(words.briefReady)
  brief.ready = !open.length
  brief.html = brief.html.replace(/<div class="sub">[\s\S]*?<\/div>/, `<div class="sub"><span class="tag state t-${tone}" data-state="${name}">${kit.icon(icon, 20)}${escape(words.states?.[name]?.[0] ?? name)}</span><span>${text}</span></div>`)
}
