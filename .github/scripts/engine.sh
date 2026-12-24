#!/bin/sh
# The engine of the document comes from kt and is never changed here: a change is made in kt and pulled.
#
#   engine.sh [kt folder]          compares every file of engine.json with the one in kt
#   engine.sh --pull [kt folder]   copies them from kt and writes down its version and commit
#
# Without a folder it takes $KT, or kt next to this repository.
exec node - "$(cd "$(dirname "$0")/../.." && pwd)" "$@" <<'JS'
const fs = require('node:fs'), path = require('node:path'), {execFileSync} = require('node:child_process')
const [root, ...given] = process.argv.slice(2), pull = given.includes('--pull')
const kt = path.resolve(given.find((x) => x !== '--pull') ?? process.env.KT ?? path.join(root, '../kt'))
const file = path.join(root, 'engine.json'), engine = JSON.parse(fs.readFileSync(file, 'utf8')), wrong = []
if (!fs.existsSync(path.join(kt, 'scripts/pdf/engine.mjs'))) { console.error(`${kt} is not kt with an engine. Give its folder: engine.sh [--pull] <kt folder>`); process.exit(2) }
const version = JSON.parse(fs.readFileSync(path.join(kt, '.claude-plugin/plugin.json'), 'utf8')).version
const git = (...args) => execFileSync('git', ['-C', kt, ...args], {encoding: 'utf8'}).trim()

// A file that kt gets later belongs to one of the two lists.
for (const f of fs.readdirSync(path.join(kt, 'scripts/pdf')).map((x) => 'scripts/pdf/' + x))
  if (!engine.files.includes(f) && !engine.own.includes(f)) wrong.push(`${f} of kt is in no list of engine.json. Add it to files if this skill needs it, or to own if only kt does`)
for (const f of engine.files) if (!fs.existsSync(path.join(kt, f))) wrong.push(`${f} is in engine.json, but kt has no such file`)

if (pull) {
  if (wrong.length) { console.error(wrong.join('\n')); process.exit(1) }
  for (const f of engine.files) { fs.mkdirSync(path.dirname(path.join(root, f)), {recursive: true}); fs.copyFileSync(path.join(kt, f), path.join(root, f)) }
  const open = git('status', '--porcelain', '--', ...engine.files, ...engine.own).split('\n').filter(Boolean)
  fs.writeFileSync(file, JSON.stringify({...engine, version, commit: git('rev-parse', 'HEAD')}, null, 2).replace(/\[\n\s+("[^\]]*?")\n\s+\](?=,\n\s+"files")/s, (all, list) => `[${list.replace(/\n\s+/g, ' ')}]`) + '\n')
  console.log(`${engine.files.length} files of the engine are those of kt ${version} now.`)
  if (open.length) console.log(`kt has changes that are not committed in ${open.length} of them, so the commit in engine.json is older than the files. Pull again after the commit in kt`)
  process.exit(0)
}
for (const f of engine.files) {
  const mine = path.join(root, f), theirs = path.join(kt, f)
  if (!fs.existsSync(theirs)) continue
  if (!fs.existsSync(mine)) wrong.push(`${f} is missing here`)
  else if (!fs.readFileSync(mine).equals(fs.readFileSync(theirs))) wrong.push(`${f} differs from kt. Change it in kt, then: engine.sh --pull`)
}
if (engine.version !== version) wrong.push(`engine.json says kt ${engine.version || '(nothing)'}, and ${kt} is kt ${version}. Pull, or take the kt of that version`)
console.log(wrong.join('\n') || `The engine is the one of kt ${version}: ${engine.files.length} files agree.`)
process.exit(wrong.length ? 1 : 0)
JS
