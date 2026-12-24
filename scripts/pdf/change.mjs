// What a script finds in a change of OpenSpec without understanding it: the requirements, the decisions, the open
// questions and the groups of tasks. The document must show each of them. The list is a floor: a design is written
// freely, so a decision without a heading is found only by reading, and then stands in decisions of project.json.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const mark = (text) => createHash('sha1').update(text.replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 12)
const read = (file) => fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : ''
/** The lines under a heading, up to the next heading of the same level or above. Code is not searched for headings. */
function sections(text, level) {
  const found = [], head = new RegExp(`^#{${level}} +(.+?) *$`), end = new RegExp(`^#{1,${level}} `)
  let now = null, fenced = false
  for (const line of text.split('\n')) {
    if (/^(```|~~~)/.test(line)) fenced = !fenced
    const title = !fenced && line.match(head)?.[1]
    if (title) found.push(now = {title, lines: []})
    else if (!fenced && end.test(line)) now = null
    else now?.lines.push(line)
  }
  return found.map((s) => ({title: s.title, text: s.lines.join('\n').trim()}))
}
const section = (text, level, name) => sections(text, level).find((s) => name.test(s.title))?.text ?? ''
/** The items of a list, each with the lines that continue it. */
const items = (text) => text.split(/\n(?=[-*] )/).filter((x) => /^[-*] /.test(x)).map((x) => x.replace(/^[-*] +/, '').replace(/\n\s+/g, ' ').trim())
const ALTERNATIVES = /\balternatives?\b|\brejected\b|\binstead of\b|альтернатив|отвергн|вместо этого/i

/** Every file of the change that plans something, with its text. */
function files(dir) {
  const specs = path.join(dir, 'specs')
  const found = fs.existsSync(specs) ? fs.readdirSync(specs, {recursive: true}).map(String).filter((f) => /(^|[\\/])spec\.md$/.test(f)).map((f) => path.join('specs', f).split(path.sep).join('/')).sort() : []
  return ['proposal.md', 'design.md', 'tasks.md', ...found].filter((f) => fs.existsSync(path.join(dir, f))).map((f) => [f, read(path.join(dir, f))])
}

/** Reads the change in a folder. decisions: {title: 'its words in design.md'}, what only reading has found. */
export function readChange(dir, {decisions = {}} = {}) {
  const problems = [], all = files(dir), text = Object.fromEntries(all)
  if (!text['proposal.md'] && !text['tasks.md']) return {problems: [`${dir} holds no change of OpenSpec: there is neither proposal.md nor tasks.md`]}
  const requirements = []
  for (const [file, body] of all) {
    if (!file.startsWith('specs/')) continue
    const capability = file.slice('specs/'.length, -'/spec.md'.length)
    for (const part of sections(body, 2)) {
      const kind = part.title.match(/^(ADDED|MODIFIED|REMOVED|RENAMED) Requirements$/)?.[1].toLowerCase()
      if (!kind) continue
      for (const r of sections(part.text, 3)) {
        const name = r.title.match(/^Requirement: *(.+)$/)?.[1]
        if (!name) continue
        requirements.push({id: `spec:${capability}/${name}`, capability, name, kind, file, text: r.text.split(/\n#### /)[0].trim(), scenarios: sections(r.text, 4).flatMap((s) => s.title.match(/^Scenario: *(.+)$/)?.[1] ?? []), mark: mark(r.text)})
      }
    }
  }
  const design = text['design.md'] ?? '', decided = section(design, 2, /^Decisions$/i)
  const found = sections(decided, 3).map((d) => {
    const title = d.title.replace(/^(?:Decision\s*)?\d+[.):]?\s*/i, '').replace(/^Decision:\s*/i, '')
    return {id: `design:${title}`, title, text: d.text, alternatives: ALTERNATIVES.test(d.text), mark: mark(d.text)}
  })
  const flat = design.replace(/\s+/g, ' ')
  for (const [title, words] of Object.entries(decisions)) {
    const quote = String(words ?? '').replace(/\s+/g, ' ').trim()
    if (found.some((d) => d.title === title)) problems.push(`decisions["${title}"] is not needed, design.md has this decision under its own heading`)
    else if (quote.length < 12 || !flat.includes(quote)) problems.push(`decisions["${title}"]: give the words of design.md that make this decision, as they stand there. "${quote.slice(0, 50)}" is not in design.md`)
    else found.push({id: `design:${title}`, title, text: quote, alternatives: ALTERNATIVES.test(quote), mark: mark(quote), byHand: true})
  }
  const questions = items(section(design, 2, /^Open Questions$/i)).map((q) => ({id: `question:${q.split(/(?<=[.?!])\s/)[0].slice(0, 80)}`, text: q, mark: mark(q)}))
  const groups = sections(text['tasks.md'] ?? '', 2).flatMap((g) => {
    const [, number, title] = g.title.match(/^(\d+)\.\s*(.+)$/) ?? []
    if (!number) return []
    const tasks = [...g.text.matchAll(/^- \[([^\]]*)\] +(\d+\.\d+)\s+(.+)$/gm)].map(([, box, id, words]) => ({id: `task:${id}`, number: id, text: words.trim(), done: /^\s*x\s*$/i.test(box)}))
    return [{id: `task:${number}`, number, title, tasks, mark: mark(g.text)}]
  })
  for (const list of [requirements, found, questions, groups]) for (const id of new Set(list.map((x) => x.id).filter((id, i, ids) => ids.indexOf(id) !== i))) problems.push(`the change has "${id}" twice, so nobody can tell them apart`)
  const proposal = text['proposal.md'] ?? ''
  return {
    dir, name: path.basename(dir), why: section(proposal, 2, /^Why$/i), files: all.map(([f]) => f), text,
    requirements, decisions: found, questions, groups, problems,
    /** Everything a page may name as its source. */
    ids: [...requirements, ...found, ...questions, ...groups, ...groups.flatMap((g) => g.tasks)].map((x) => x.id),
    /** Changes whenever a file of the change does. */
    mark: mark(all.map(([f, body]) => f + '\n' + body).join('\n')),
  }
}

/** The folder of a change: given, or asked from the openspec command, which also knows a store outside the project. */
export function findChange({name, dir, project = '.'}) {
  if (dir) {
    if (!fs.existsSync(dir)) throw new Error(`there is no folder ${dir}`)
    return path.resolve(dir)
  }
  if (!name) throw new Error('name the change, or give its folder with --change-dir')
  let answer
  try { answer = execFileSync('openspec', ['status', '--change', name, '--json'], {cwd: project, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}) } catch (e) {
    if (e.code === 'ENOENT') throw new Error('the openspec command is not found. Install it, or give the folder of the change with --change-dir')
    let told = ''
    try { told = JSON.parse(e.stdout || '{}').status?.[0]?.message ?? '' } catch { /* not JSON */ }
    throw new Error(`openspec knows no change "${name}" in ${path.resolve(project)}${told ? `: ${told}` : `. ${String(e.stderr || e.stdout || '').trim().split('\n').slice(-1)[0]}`}`)
  }
  const root = JSON.parse(answer).changeRoot
  if (!root || !fs.existsSync(root)) throw new Error(`openspec knows no change "${name}" in ${path.resolve(project)}`)
  return root
}

/** The list for a person: what the document must show. */
export function changeText(change) {
  const {requirements, decisions, questions, groups} = change, n = (list, one, many) => `${list.length} ${list.length === 1 ? one : many}`
  return [
    `Change ${change.name}, ${change.files.length} files, mark ${change.mark}`,
    '',
    `${n(requirements, 'requirement', 'requirements')}:`,
    ...requirements.map((r) => `  ${r.id}${r.kind === 'added' ? '' : ` (${r.kind})`}, ${n(r.scenarios, 'scenario', 'scenarios')}`),
    '',
    `${n(decisions, 'decision', 'decisions')}:`,
    ...decisions.map((d) => `  ${d.id}${d.alternatives ? ', with alternatives: a fork' : ''}${d.byHand ? ', from decisions of project.json' : ''}`),
    '',
    `${n(questions, 'open question', 'open questions')}, each one a fork:`,
    ...questions.map((q) => `  ${q.id}`),
    '',
    `${n(groups, 'group of tasks', 'groups of tasks')}:`,
    ...groups.map((g) => `  ${g.id} ${g.title}: ${g.tasks.map((t) => t.number).join(', ')}`),
    '',
    'The document shows every line above, or gives a reason in leaveOut of project.json. This list is a floor: a design is written freely.',
    'Read design.md yourself. A decision that stands there without a heading of its own goes to decisions of project.json: {"its title": "its words in design.md"}',
    ...change.problems.map((p) => `[change] ${p}`),
  ].join('\n')
}
