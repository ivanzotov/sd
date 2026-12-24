// Tests of what only this skill has. Run from anywhere: node .github/scripts/test_sd.mjs [work folder]
// With a work folder made by sample.sh, every mistake about time and sources is planted in its pages and must be caught.
// The change they read is the made-up one of the sample shop, .github/sample/shop/openspec/changes/add-gift-cards.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {test} from 'node:test'
import {fileURLToPath} from 'node:url'
import {changeText, findChange, readChange} from '../../scripts/pdf/change.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SHOP = path.join(ROOT, '.github/sample/shop'), CHANGE = path.join(SHOP, 'openspec/changes/add-gift-cards')
const sd = (...args) => spawnSync('node', [path.join(ROOT, 'scripts/pdf/sd.mjs'), ...args], {encoding: 'utf8'})
const hasOpenspec = spawnSync('openspec', ['--version'], {stdio: 'ignore'}).status === 0
/** A copy of the change that a test may break. */
const copy = (t) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-test-')); t.after(() => fs.rmSync(dir, {recursive: true, force: true})); fs.cpSync(CHANGE, dir, {recursive: true}); return dir }
const rewrite = (dir, file, from, to) => { const at = path.join(dir, file), text = fs.readFileSync(at, 'utf8'); assert.ok(text.includes(from), `${file} has no "${from}"`); fs.writeFileSync(at, text.replace(from, to)) }
const HASHED = 'The code of a gift card is stored as a hash, the way a password is'

test('the change of the sample is counted exactly', () => {
  const c = readChange(CHANGE)
  assert.deepEqual([c.requirements.length, c.decisions.length, c.questions.length, c.groups.length], [5, 2, 1, 3])
  assert.deepEqual(c.problems, [])
  assert.deepEqual(c.requirements[0], {...c.requirements[0], id: 'spec:gift-cards/Paying with a gift card', capability: 'gift-cards', kind: 'added', scenarios: ['The gift card covers a part', 'The gift card covers everything']})
  assert.deepEqual(c.decisions.map((d) => [d.title, d.alternatives]), [['The gift card pays first, the bank card pays the rest', true], ['A gift card is a row with a balance', false]])
  assert.deepEqual(c.groups.map((g) => [g.id, g.title, g.tasks.map((t) => t.id)]), [['task:1', 'Balances', ['task:1.1', 'task:1.2']], ['task:2', 'Paying', ['task:2.1', 'task:2.2', 'task:2.3']], ['task:3', 'The order card', ['task:3.1']]])
  assert.equal(c.questions[0].id, 'question:Does a gift card expire?')
  assert.equal(c.ids.length, 5 + 2 + 1 + 3 + 6)
  assert.match(c.why, /Buyers ask to give a book/)
})

test('a decision without a heading counts once it stands in decisions', () => {
  const title = 'The code of a gift card is stored as a hash'
  const c = readChange(CHANGE, {decisions: {[title]: HASHED}})
  assert.deepEqual(c.problems, [])
  assert.equal(c.decisions.length, 3)
  assert.deepEqual(c.decisions[2], {...c.decisions[2], id: `design:${title}`, byHand: true, alternatives: false})
  assert.ok(c.ids.includes(`design:${title}`))
  assert.match(changeText(c), /3 decisions:[\s\S]*from decisions of project\.json/)
})

test('decisions takes only the words of design.md', () => {
  const made = readChange(CHANGE, {decisions: {'Gift cards expire after a year': 'A gift card expires a year after it was sold'}})
  assert.equal(made.decisions.length, 2)
  assert.match(made.problems[0], /is not in design\.md/)
  const twice = readChange(CHANGE, {decisions: {'A gift card is a row with a balance': 'A new table `gift_cards` keeps the hash of the code and the balance'}})
  assert.match(twice.problems[0], /is not needed/)
})

test('a heading inside code is no decision, and a tick marks a task as done', (t) => {
  const dir = copy(t)
  rewrite(dir, 'design.md', '## Risks / Trade-offs', '```md\n### 9. Not a decision\n```\n\n## Risks / Trade-offs')
  rewrite(dir, 'tasks.md', '- [ ] 1.1', '- [x] 1.1')
  const c = readChange(dir)
  assert.equal(c.decisions.length, 2)
  assert.deepEqual(c.groups[0].tasks.map((x) => x.done), [true, false])
})

test('the mark changes with any file of the change, and only the changed decision gets a new one', (t) => {
  const dir = copy(t), before = readChange(dir)
  rewrite(dir, 'design.md', 'The balance changes with one statement', 'The balance changes in one statement')
  const after = readChange(dir)
  assert.notEqual(after.mark, before.mark)
  assert.equal(after.decisions[0].mark, before.decisions[0].mark)
  assert.notEqual(after.decisions[1].mark, before.decisions[1].mark)
  assert.deepEqual(after.requirements.map((r) => r.mark), before.requirements.map((r) => r.mark))
})

test('two requirements of one name are a problem', (t) => {
  const dir = copy(t)
  rewrite(dir, 'specs/gift-cards/spec.md', '### Requirement: Paying once', '### Requirement: An unknown gift card')
  assert.match(readChange(dir).problems[0], /twice/)
})

test('a folder without a change is refused', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-test-'))
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}))
  assert.match(readChange(dir).problems[0], /holds no change of OpenSpec/)
  assert.throws(() => findChange({dir: path.join(dir, 'nothing')}), /there is no folder/)
  assert.throws(() => findChange({}), /name the change/)
})

test('the command finds the change by its folder', () => {
  const run = sd('change', '--change-dir', CHANGE)
  assert.equal(run.status, 0)
  assert.match(run.stdout, /5 requirements:[\s\S]*2 decisions:[\s\S]*1 open question[\s\S]*3 groups of tasks:/)
  assert.equal(JSON.parse(sd('change', '--change-dir', CHANGE, '--json').stdout).requirements.length, 5)
})

test('the command finds the change by its name, the same way', {skip: !hasOpenspec && 'the openspec command is not installed'}, () => {
  assert.equal(sd('change', 'add-gift-cards', '--in', SHOP).stdout, sd('change', '--change-dir', CHANGE).stdout)
})

test('a change that does not exist makes no file', {skip: !hasOpenspec && 'the openspec command is not installed'}, (t) => {
  const tree = (dir) => fs.readdirSync(dir, {recursive: true}).map(String).sort().join('\n')
  const before = tree(SHOP), unknown = sd('change', 'no-such-change', '--in', SHOP)
  assert.equal(unknown.status, 1)
  assert.match(unknown.stderr, /openspec knows no change "no-such-change"/)
  assert.equal(tree(SHOP), before)
  // A project that does not use OpenSpec gets no openspec folder either.
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-test-'))
  t.after(() => fs.rmSync(empty, {recursive: true, force: true}))
  const none = sd('change', 'add-gift-cards', '--in', empty)
  assert.equal(none.status, 1)
  assert.match(none.stderr, /openspec knows no change/)
  assert.deepEqual(fs.readdirSync(empty), [])
})

test('a work folder gives its change and its decisions', (t) => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-test-'))
  t.after(() => fs.rmSync(work, {recursive: true, force: true}))
  fs.writeFileSync(path.join(work, 'project.json'), JSON.stringify({repo: SHOP, change: 'add-gift-cards', changeDir: CHANGE, decisions: {'The code of a gift card is stored as a hash': HASHED}}))
  const run = sd('change', work)
  assert.equal(run.status, 0)
  assert.match(run.stdout, /3 decisions:/)
})

// ---- planted mistakes: each one is put into the sample, and the check must name it

const WORK = process.argv[2] && path.resolve(process.argv[2])
const planted = {skip: !WORK && 'give a work folder made by .github/scripts/sample.sh'}
const {inspect} = WORK ? await import('../../scripts/pdf/sd.mjs') : {}
const {built, forksOf, next, readiness} = await import('../../scripts/pdf/plan-rules.mjs')
/** Checks the pages with some texts replaced: [[file, old, new], ...]. The files are put back afterwards. */
async function withEdits(edits, mode = 'check', browser = false, short = false) {
  const kept = {}
  try {
    for (const [file, from, to, how] of edits) {
      const at = path.resolve(WORK, file), text = kept[file] === undefined ? (kept[file] = fs.readFileSync(at, 'utf8')) : fs.readFileSync(at, 'utf8')
      // A pattern takes out a whole call, a text is replaced once, and with 'all' everywhere.
      assert.ok(from instanceof RegExp ? from.test(text) : text.includes(from), `${file} of the sample has no "${from}"`)
      fs.writeFileSync(at, how === 'all' ? text.replaceAll(from, to) : text.replace(from, to))
    }
    return await inspect(WORK, mode, {browser, keep: true, short})
  } finally { for (const [file, text] of Object.entries(kept)) fs.writeFileSync(path.resolve(WORK, file), text) }
}
const told = (seen) => seen.problems.map((p) => `[${p.id}] ${p.text}`).join('\n')
const P = 'pages.mjs', J = 'project.json'
const MAP = "{id: 'map', time: 'now', from: ['read']}", TOUCH = "time: 'planned', from: ['change'], cites: ['task:2.1']"
const names = (list) => ['"notInCode": {},', `"notInCode": {}, "newNames": ${JSON.stringify(list)},`]

// [what is broken, id of the problem, part of its text, ...edits]
const MISTAKES = [
  ['a page that does not say when it is true', 'time', 'say when this is true', [P, MAP, "{id: 'map', from: ['read']}"]],
  ['a time that does not exist', 'time', 'there is no "today"', [P, MAP, "{id: 'map', time: 'today', from: ['read']}"]],
  ['a plan that claims to be read in the code', 'origin', 'the code cannot prove that', [P, TOUCH, "time: 'planned', from: ['read']"]],
  ['the change as a source, but no place in it', 'cites', 'needs cites', [P, TOUCH, "time: 'planned', from: ['change']"]],
  ['a place in the change, but another source', 'cites', "add 'change' to from", [P, TOUCH, "time: 'planned', from: ['agent'], cites: ['task:2.1']"]],
  ['the code of today taken from the change', 'origin', 'it comes from the code', [P, MAP, "{id: 'map', time: 'now', from: ['change'], cites: ['task:2.1']}"]],
  ['a requirement the change does not have', 'cites', 'the change has no "spec:gift-cards/Paying twice"', [P, "'spec:gift-cards/Paying once', 'spec:gift-cards/A refused", "'spec:gift-cards/Paying twice', 'spec:gift-cards/A refused"]],
  ['a task the change does not have', 'cites', 'the change has no "task:9.9"', [P, "cites: ['task:2.1']", "cites: ['task:9.9']"]],
  ['a decision the change does not have', 'cites', 'Close: design:A gift card is a row with a balance', [P, "'design:A gift card is a row with a balance'", "'design:A gift card is a row'"]],
  ['a name that neither the code nor the change has', 'name', 'neither in the code nor in the change', [P, '`gift_amount`', '`bonus_amount`']],
  ['a name of the change on a page about today', 'name', '"gift_cards" is not in the code', [P, "'The website never receives the card number.", "'The table `gift_cards` keeps the balances."]],
  ['a new name that the change has already', 'settings', 'the change names it', [J, ...names({gift_amount: 'a new column of the payments'})]],
  ['a new name that the code has already', 'settings', 'the code has this name already', [J, ...names({setAside: 'the method that reserves a book'})]],
  ['a new name without a reason', 'settings', 'needs a reason in words', [J, ...names({bonus_amount: ''})]],
  ['a note about planned code that says nothing of the plan', 'time', 'note 1 does not say what the plan does', [P, "without the part of the gift card.', 'changes']", "without the part of the gift card.']"]],
  ['a mark that no note can have', 'options', 'no status "changed"', [P, "without the part of the gift card.', 'changes']", "without the part of the gift card.', 'changed']"]],
  ['a change that cannot be found', 'change', 'there is no folder', [J, '"change": "add-gift-cards",', '"change": "add-gift-cards", "changeDir": "../nowhere",']],
  ['a decision that design.md does not make', 'change', 'is not in design.md', [J, '"notInCode": {},', '"notInCode": {}, "decisions": {"Gift cards expire": "A gift card expires after a year"},']],
]

test('the sample has no mistake', planted, async () => {
  const seen = await withEdits([])
  assert.equal(told(seen), '')
  const marks = Object.fromEntries(seen.pages.filter((p) => p.time).map((p) => [p.id, [p.time, [...(p.html.match(/<div class="sub">.*?<\/div>/) ?? [''])[0].matchAll(/data-state="(\w+)"/g)].map((m) => m[1])]]))
  for (const [id, mark] of Object.entries({map: [['now'], ['now']], steps: [['now', 'planned'], ['now', 'planned']], first: [['planned'], ['planned']], look: [['now', 'planned'], ['now', 'planned']], which: [['open'], ['undecided']], brief: [['planned'], ['undecided']]})) assert.deepEqual(marks[id], mark, id)
  assert.ok(seen.pages.filter((p) => !['cover', 'opener', 'contents', 'index'].includes(p.kind)).every((p) => p.time?.length))
})

for (const [what, id, part, ...edits] of MISTAKES) test(`caught: ${what}`, planted, async () => {
  const seen = await withEdits(edits)
  assert.ok(seen.problems.some((p) => p.id === id && p.text.includes(part)), `expected [${id}] ... ${part} ..., got:\n${told(seen) || 'no problem'}`)
})

test('a new name with a reason is accepted on a page about the plan', planted, async () => {
  assert.equal(told(await withEdits([[P, '`gift_amount`', '`bonus_amount`'], [J, ...names({bonus_amount: 'the review may rename the column'})]])), '')
})

test('a page that compares shows both marks, and an open one shows that nothing is decided', planted, async () => {
  const both = await withEdits([[P, MAP, "{id: 'map', time: ['now', 'planned'], from: ['read', 'change'], cites: ['task:2.1']}"]])
  assert.equal(told(both), '')
  assert.deepEqual([...both.pages.find((p) => p.id === 'map').html.match(/<div class="sub">.*?<\/div>/)[0].matchAll(/data-state="(\w+)"/g)].map((m) => m[1]), ['now', 'planned'])
  const open = await withEdits([[P, TOUCH, "time: 'open', from: ['agent']"]])
  assert.match(open.pages.find((p) => p.id === 'touch').html, /data-state="undecided"[^>]*>.*?Not decided/)
  assert.match(open.pages.find((p) => p.id === 'touch').html, /The code shown|data-state="changes"/)
})

// ---- forks, coverage, readiness

const T = '../shop/openspec/changes/add-gift-cards/tasks.md', D = '../shop/openspec/changes/add-gift-cards/design.md', SPEC = '../shop/openspec/changes/add-gift-cards/specs/gift-cards/spec.md'
const ORDER = 'design:The gift card pays first, the bank card pays the rest', EXPIRE = 'question:Does a gift card expire?'
const run = (...args) => sd(...args, '--in', WORK)
/** What the owner has decided is forgotten after a test, and so is what a build wrote down. */
const forget = (t) => t.after(() => { for (const f of ['forks.json', 'out/plan.json']) fs.rmSync(path.join(WORK, f), {force: true}) })
const forks = (seen) => Object.fromEntries(forksOf(seen.pages).map((f) => [f.about, f.decided]))
const FOUR = [P, "    {title: 'It expires after a year', text: 'A job sets old balances to zero.', price: 'one more job to write, and buyers who lose their money'},",
  "    {title: 'It expires after a year', text: 'A job sets old balances to zero.', price: 'one more job to write, and buyers who lose their money'},\n    {title: 'After five years', text: 'A job ends very old balances.', price: 'the same job'},\n    {title: 'A setting decides', text: 'It holds the months.', price: 'one more setting'},"]

const OMISSIONS = [
  ['a requirement that no page shows', 'coverage', 'no page shows the requirement "spec:gift-cards/The buyer sees what the gift card paid"', [P, "'spec:gift-cards/The buyer sees what the gift card paid', ", '']],
  ['a decision that no page shows', 'coverage', 'no page shows the decision "design:A gift card is a row with a balance"', [P, "'design:A gift card is a row with a balance', ", '', 'all']],
  ['a group of tasks that no page shows', 'coverage', 'no page shows the group of tasks "task:4"', [T, '## 3. The order card', '## 4. The letter\n\n- [ ] 4.1 Name the gift card in the receipt, and verify the text of the letter\n\n## 3. The order card']],
  ['a decision with alternatives that nobody is asked about', 'fork', `no page asks the owner about "${ORDER}", and design.md names alternatives`, [P, `about: '${ORDER}'`, "about: 'agent:which card pays first'"]],
  ['an open question that nobody is asked about', 'fork', 'it is an open question', [P, `about: '${EXPIRE}'`, "about: 'agent:when a gift card expires'"]],
  ['an assumption of the agent outside a fork', 'fork', 'an assumption of the agent', [P, TOUCH, "time: 'planned', from: ['agent']"]],
  ['something not decided outside a fork', 'fork', 'what nobody has decided is a decision for the owner', [P, TOUCH, "time: 'open', from: ['change'], cites: ['task:2.1']"]],
  ['a fork left out with a reason', 'fork', 'A fork cannot be left out', [P, `about: '${EXPIRE}'`, "about: 'agent:when a gift card expires'"], [J, '"notInCode": {},', `"notInCode": {}, "leaveOut": {"${EXPIRE}": "nobody needs to decide this now"},`]],
  ['a reason for something that is shown', 'settings', 'is not needed, a page shows it', [J, '"notInCode": {},', '"notInCode": {}, "leaveOut": {"task:2": "the reader does not need the tasks"},']],
  ['a reason for a place the change does not have', 'settings', 'the change has no such place', [J, '"notInCode": {},', '"notInCode": {}, "leaveOut": {"task:7": "the reader does not need the tasks"},']],
  ['a fork with two picks', 'fork', '2 options have pick: true', [P, "price: 'one more job to write, and buyers who lose their money'}", "price: 'one more job to write, and buyers who lose their money', pick: true}"]],
  ['a fork about a requirement', 'fork', 'a fork is about a decision or an open question', [P, `about: '${EXPIRE}'`, "about: 'spec:gift-cards/Paying once'"]],
  ['two forks about one thing', 'fork', 'another page asks about', [P, `about: '${EXPIRE}'`, `about: '${ORDER}'`]],
]

test('the sample forgets nothing of the change', planted, async () => {
  const seen = await withEdits([], 'build')
  assert.equal(told({problems: seen.problems.filter((p) => ['coverage', 'fork', 'cites', 'time', 'change'].includes(p.id))}), '')
})

for (const [what, id, part, ...edits] of OMISSIONS) test(`caught: ${what}`, planted, async () => {
  const seen = await withEdits(edits, 'build')
  assert.ok(seen.problems.some((p) => p.id === id && p.text.includes(part)), `expected [${id}] ... ${part} ..., got:\n${told(seen) || 'no problem'}`)
})

test('a fork fits with two options and with four', planted, async () => {
  const two = await withEdits([], 'check', true), four = await withEdits([FOUR], 'check', true)
  assert.equal(told(two), '')
  assert.equal(told(four), '')
  assert.equal((four.pages.find((p) => p.id === 'expire').html.match(/data-size="3x3"/g) ?? []).length, 4)
})

test('a fork is open until the owner agrees, and open again when its words change', planted, async (t) => {
  forget(t)
  const first = await withEdits([])
  assert.deepEqual(forks(first), {[ORDER]: false, [EXPIRE]: false})
  assert.match(first.pages.find((p) => p.id === 'which').html, /data-state="undecided"[\s\S]*data-state="pick"/)
  assert.match(run('decide', ORDER).stdout, /decided: design:The gift card pays first[\s\S]*Still open: question:Does a gift card expire\?/)
  const one = await withEdits([])
  assert.deepEqual(forks(one), {[ORDER]: true, [EXPIRE]: false})
  assert.deepEqual(one.pages.find((p) => p.id === 'which').time, ['planned'])
  assert.match(one.pages.find((p) => p.id === 'which').html, /data-state="planned"[\s\S]*data-state="chosen"[\s\S]*Decided\./)
  assert.match(run('decide', '--all').stdout, /No fork is open/)
  assert.deepEqual(forks(await withEdits([])), {[ORDER]: true, [EXPIRE]: true})
  const record = JSON.parse(fs.readFileSync(path.join(WORK, 'forks.json'), 'utf8'))
  assert.deepEqual(Object.keys(record[ORDER]).sort(), ['by', 'choice', 'mark', 'on'])
  assert.equal(record[ORDER].choice, 'The gift card first')
  // The words of the decision change in design.md: the owner has not seen them.
  assert.deepEqual(forks(await withEdits([[D, 'before Stripe is called', 'before Stripe is asked']])), {[ORDER]: false, [EXPIRE]: true})
  // The page takes another option than the one the owner agreed with.
  const other = await withEdits([[P, "a refused bank card means giving the balance back', pick: true}", "a refused bank card means giving the balance back'}"], [P, "a refused gift card needs a refund that takes days'}", "a refused gift card needs a refund that takes days', pick: true}"]])
  assert.deepEqual(forks(other), {[ORDER]: false, [EXPIRE]: true})
  assert.equal(run('decide', 'design:Nothing').status, 1)
})

test('the plan is ready, open or stale', planted, async (t) => {
  forget(t)
  const state = async (edits = []) => {
    const seen = await withEdits(edits), change = readChange(path.resolve(WORK, path.dirname(D)))
    return {seen, r: readiness({forks: forksOf(seen.pages), change, commit: seen.source.commit, built: JSON.parse(fs.readFileSync(path.join(WORK, 'out/plan.json'), 'utf8'))})}
  }
  const made = await withEdits([])
  built({out: made.out})
  let {r} = await state()
  assert.deepEqual([r.state, r.open.map((f) => f.about), r.stale], ['open', [ORDER, EXPIRE], []])
  assert.equal(sd('ready', WORK).status, 1)
  run('decide', '--all')
  r = (await state()).r
  assert.deepEqual([r.state, r.open, r.stale], ['ready', [], []])
  const cli = sd('ready', WORK)
  assert.equal(cli.status, 0)
  assert.match(cli.stdout, /^Ready:/)
  // The change is edited after the document was made.
  const fs_ = path.resolve(WORK, SPEC), text = fs.readFileSync(fs_, 'utf8')
  t.after(() => fs.writeFileSync(fs_, text))
  fs.writeFileSync(fs_, text.replace('once for a cart, however many requests arrive for it', 'once for a cart, also when two requests arrive together'))
  r = (await state()).r
  assert.equal(r.state, 'stale')
  assert.deepEqual(r.stale, [{id: 'spec:gift-cards/Paying once', what: 'changed'}])
  const stale = sd('ready', WORK)
  assert.equal(stale.status, 1)
  assert.match(stale.stdout, /^Stale:.*spec:gift-cards\/Paying once \(changed\)/)
  // The code moves on.
  fs.writeFileSync(fs_, text)
  const plan = path.join(WORK, 'out/plan.json'), record = JSON.parse(fs.readFileSync(plan, 'utf8'))
  fs.writeFileSync(plan, JSON.stringify({...record, commit: '0'.repeat(40)}))
  r = (await state()).r
  assert.deepEqual([r.state, r.stale.map((x) => x.id)], ['stale', ['commit']])
})

test('next names the pages that rest on a changed place of the change, and no others', planted, async (t) => {
  forget(t)
  const made = await withEdits([])
  built({out: made.out})
  const ask = async (edits) => { const seen = await withEdits(edits); return next({work: WORK, folder: '.', me: 'sd', runs: [{short: false, ...seen}]}) }
  assert.equal(await ask([]), null)
  const number = (id) => made.pages.find((p) => p.id === id).number
  const one = await ask([[SPEC, 'once for a cart, however many requests arrive for it', 'once for a cart, also when two requests arrive together']])
  assert.match(one.title, /older than the change/)
  const lines = one.lines.filter((l) => /^(changed|new|gone|the code)/.test(l))
  assert.equal(lines.length, 1)
  assert.match(lines[0], new RegExp(`^changed: spec:gift-cards/Paying once\\. Pages that rest on it: ${number('first')} \\(The gift card pays first.*, ${number('risks')} \\(Behaviour during failures\\)$`))
  assert.doesNotMatch(lines[0], new RegExp(`${number('touch')} \\(Two|${number('which')} \\(Which|${number('map')} \\(Only`))
  // A task belongs to its group: the page that cites task 2.1 rests on group 2.
  const group = await ask([['../shop/openspec/changes/add-gift-cards/tasks.md', '- [ ] 2.2 Answer 422', '- [ ] 2.2 Answer 409']])
  assert.match(group.lines[0], /^changed: task:2\. Pages that rest on it: /)
  for (const id of ['calls', 'work', 'files', 'touch']) assert.match(group.lines[0], new RegExp(`[ ,]${number(id)} \\(`), id)
  assert.doesNotMatch(group.lines[0], new RegExp(`[ ,]${number('look')} \\(`))
  // A decision that changes names the page of its fork.
  const fork = await ask([[D, 'before Stripe is called', 'before Stripe is asked']])
  assert.ok(fork.lines[0].startsWith(`changed: ${ORDER}. Pages that rest on it: `))
  for (const id of ['steps', 'calls', 'which']) assert.match(fork.lines[0], new RegExp(`[ ,]${number(id)} \\(`), id)
})

// ---- is the document complete

const S = 'short.mjs'
const whole = (name) => new RegExp(`\\n${name}\\((?:null|'[^']*'), \\{[\\s\\S]*?\\n\\}\\)\\n`)
const INCOMPLETE = [
  ['a document of five chapters', 'chapters', 'the document has 5 chapters, six are needed', false, [P, /\nchapter\('The decisions'[\s\S]*?\n\}\)\n/, '\n']],
  ['a document without its first page', 'chapters', 'the page after the cover must be brief(...)', false, [P, whole('brief'), '\n']],
  ['a document that does not say what happens on a failure', 'ready', 'no page is made with whatIf(...)', false, [P, whole('whatIf'), '\n']],
  ['a short document of nine pages', 'short', 'the short document has 9 pages, 10 to 15 are allowed', true, [S, "reuse('map')\n", ''], [S, "reuse('scope')\n", '']],
  ['a short document that starts with something else', 'short', 'the page after the cover must be brief(...)', true, [S, "reuse('brief')\nreuse('scope')", "reuse('scope')\nreuse('brief')"]],
  ['a short document without a fork', 'short', 'the short document shows no fork', true, [S, "reuse('which')\nreuse('expire')\n", "reuse('path')\nreuse('code')\n"]],
  ['no map of the system after the change', 'chapters', "no page shows who talks to whom after the change: a map on a page with time: 'planned'", false, [P, "{id: 'first', time: 'planned', from: ['change'],", "{id: 'first', time: ['now'], from: ['read', 'change'],"]],
  ['an assessment that only praises', 'chapters', 'the assessment only praises the plan', false, [P, "grade: 'better'", "grade: 'good'", 'all']],
  ['a reason for a ready page that is in use', 'ready', 'ownDesign["scope"] is not needed', false, [J, '"notInCode": {},', '"notInCode": {}, "ownDesign": {"scope": "the change is too small for it"},']],
]

test('the sample lacks only what a sample cannot have', planted, async () => {
  for (const short of [false, true]) {
    const seen = await withEdits([], 'build', false, short)
    // Its own texts and pictures, and a second reader.
    assert.deepEqual([...new Set(seen.problems.map((p) => p.id))].sort(), short ? ['read', 'unfinished'] : ['art', 'read', 'unfinished'], told(seen))
  }
})

for (const [what, id, part, short, ...edits] of INCOMPLETE) test(`caught: ${what}`, planted, async () => {
  const seen = await withEdits(edits, 'build', false, short)
  assert.ok(seen.problems.some((p) => p.id === id && p.text.includes(part)), `expected [${id}] ... ${part} ..., got:\n${told(seen) || 'no problem'}`)
})

test('the first page says whether the plan can be built', planted, async (t) => {
  forget(t)
  const line = (seen) => seen.pages.find((p) => p.id === 'brief').html.match(/<div class="sub">([\s\S]*?)<\/div>/)[1].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '|')
  const open = await withEdits([])
  assert.match(line(open), /Not decided\|\|2 decisions wait for the owner, the first one: \|Which card pays first\?\|/)
  assert.match(open.pages.find((p) => p.id === 'brief').html, /<a href="#which">Which card pays first\?<\/a>/)
  run('decide', ORDER)
  assert.match(line(await withEdits([])), /Not decided\|\|1 decision waits for the owner: \|Does a gift card expire\?\|/)
  run('decide', '--all')
  const ready = await withEdits([])
  assert.match(line(ready), /Ready to build\|\|Every fork is decided\. The plan can be built\./)
  assert.equal(ready.pages.find((p) => p.id === 'brief').ready, true)
  // The short version knows of the forks it does not show.
  fs.rmSync(path.join(WORK, 'forks.json'))
  const short = await withEdits([[S, "reuse('which')\n", '']], 'check', false, true)
  assert.match(line(short), /2 decisions wait for the owner, the first one: Which card pays first\?\|/)
})

test('a sketch is marked on the picture, and a record of today is not', planted, async () => {
  const seen = await withEdits([]), look = seen.pages.find((p) => p.id === 'look').html
  assert.match(look, /<div class="pic sketch"[^>]*><img src="\.\.\/screens\/order-plan\.png"[^>]*><b>Sketch, not built<\/b><\/div>/)
  assert.match(look, /<div class="pic"[^>]*><img src="\.\.\/screens\/order\.png"/)
  // A sketch cannot stand for the screen of today.
  const wrong = await withEdits([[P, "before: {screen: 'order',", "before: {screen: 'order-plan',"]])
  assert.ok(wrong.problems.some((p) => p.id === 'proof' && p.text.includes('is a sketch of a screen that is not built')), told(wrong))
})
