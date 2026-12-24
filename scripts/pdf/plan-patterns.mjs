// Ready pages that only a plan has. They are made like the ones of patterns.mjs: name('Title', {id, sub}, {its data}).
import {expectFile, forkState, noteFork} from './plan-rules.mjs'

/** An option is known by its number: no picture says "the second way". */
const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven'].map((n) => 'number-circle-' + n)

export function makePlanPatterns({blocks, words, project, take, count, problem, pages, source}) {
  const {page, tile, note, panel, list, steps} = blocks
  /** A ready page: its usual title unless the document gives a better one, and its name. */
  const ready = (name, title, options, ...blocks_) => {
    const usual = words['title' + name[0].toUpperCase() + name.slice(1)] ?? ''
    if (usual && title && title !== usual && !(title in (project.style ?? {}))) problem('style', `${name}: write null instead of "${title}", the usual title is "${usual}". If yours is better, give the reason in style of project.json`)
    page(title || usual, options, ...blocks_)
    if (usual && !title) for (const t of pages.at(-1).texts) if (t.kind === 'title') t.fixed = true
    pages.at(-1).pattern = name
  }
  /** A row is [icon, title, text, tone of a part if it is about one, mark]. null as the icon takes the one that fits the title. */
  const rows = (what, items, least, most, t) => list(count(what, items, least, most, 'items').map(([icon, title, text, own, status]) => [icon, {title, text, ...(status && {status})}, own ?? t]), {tone: t, even: true})
  return {
    /** The whole plan on one page, the first one after the cover. Six texts: why (the reason for the change), changes (what will be different),
        flow (the main path after it), decide (what the owner has to decide), risk (the main one), done (how it is proved that it works).
        Titles and icons are fixed. The line under the title says by itself whether the plan can be built. */
    brief: (title, options, data) => {
      const d = take('brief', data, ['why', 'changes', 'flow', 'decide', 'risk', 'done'])
      ready('brief', title, {time: 'planned', ...options}, ...[['why', 'compass', 'Why'], ['changes', 'pencil-simple', 'Changes'], ['flow', 'path', 'Flow'], ['decide', 'scales', 'Decide', 'warn'], ['risk', 'warning', 'Risk', 'warn'], ['done', 'test-tube', 'Done', 'good']]
        .map(([k, icon, word, tone = 'none']) => [4, 3, tile({icon, tone, title: words['brief' + word] ?? k, text: d[k]})]))
    },

    /** How it works today beside how it will work. now, then: 3-6 [icon, title, text, tone], the same steps in the same order where that is possible.
        tone is the colour of a part, or null. A row of then may have a fifth item, what the plan does to it: 'changes', 'new' or 'goes'. */
    nowThen: (title, options, data) => {
      const d = take('nowThen', data, ['now', 'then'])
      ready('nowThen', title, {time: ['now', 'planned'], ...options},
        [6, 6, panel({tone: 'none', title: words.nowTitle, status: 'now'}, rows('nowThen now', d.now, 3, 6, 'none'))],
        [6, 6, panel({tone: 'accent', title: words.thenTitle, status: 'planned'}, rows('nowThen then', d.then, 3, 6, 'accent'))])
    },

    /** What the change covers and what it leaves alone. inside, outside: 3-6 [icon, title, text, tone]: tone is the colour of a part, if the row is about one. */
    scope: (title, options, data) => {
      const d = take('scope', data, ['inside', 'outside'])
      ready('scope', title, {time: 'planned', ...options},
        [6, 6, panel({icon: 'check-circle', tone: 'accent', title: words.scopeIn}, rows('scope inside', d.inside, 3, 6, 'accent'))],
        [6, 6, panel({icon: 'prohibit', tone: 'none', title: words.scopeOut}, rows('scope outside', d.outside, 3, 6, 'none'))])
    },

    /** In which order the work goes. steps: 3-5 {icon, title, text, task: '2', tone}: task is the number of a group of tasks.md.
        checked: how each step is checked. unchecked: what stays unchecked. */
    order: (title, options, data) => {
      const d = take('order', data, ['steps', 'checked', 'unchecked'])
      const given = count('order', d.steps, 3, 5, 'steps').map((x) => take('order step', x, ['icon', 'title', 'text', 'task'], ['tone']))
      ready('order', title, {time: 'planned', from: ['change'], ...options, cites: [...new Set([...[].concat(options?.cites ?? []), ...given.map((x) => `task:${x.task}`)])]},
        [12, 3, steps(given.map((x) => ({icon: x.icon, tone: x.tone ?? 'none', when: String(words.orderGroup ?? '{n}').replace('{n}', x.task), title: x.title, text: x.text})))],
        [6, 3, tile({icon: 'test-tube', tone: 'good', title: words.orderChecked, text: d.checked})],
        [6, 3, tile({icon: 'eye-slash', tone: 'warn', title: words.orderUnchecked, text: d.unchecked})])
    },

    /** The files the change touches. files: 3-7 [path from the root of the repository, what happens to it, 'changes', 'new' or 'goes']. */
    touch: (title, options, data) => {
      const d = take('touch', data, ['files'])
      const given = count('touch', d.files, 3, 7, 'files')
      for (const [file, , mark] of given) {
        if (!['changes', 'new', 'goes'].includes(mark)) problem('options', `touch: "${file}" needs what happens to it: 'changes', 'new' or 'goes'`)
        const exists = source.files.includes(String(file))
        if (mark === 'new' && exists) problem('file', `touch: ${file} is in the project already, so it is not new`)
        if (mark !== 'new' && !exists) problem('file', `touch: there is no file ${file} in the project. A file that the change adds is 'new'`)
        if (mark === 'new') expectFile(String(file))
      }
      ready('touch', title, {time: 'planned', ...options},
        [12, 6, panel({icon: 'files', tone: 'none', title: words.touchEach}, list(given.map(([file, what, mark], i) => [NUMBERS[i], {title: `\`${file}\``, text: what, status: mark}, 'none']), {tone: 'none', even: true}))])
    },

    /** A place where the plan could go another way. The title is the question.
        about: what it decides: 'design:<decision>' or 'question:<open question>' as the command change lists them,
        or 'agent:<a few words>' for something the change does not say and the agent assumed.
        options: 2-4 {title, text: what it means, price: what it costs, pick: true for the one the plan takes, icon}. why: the reason for the pick.
        The page says by itself whether the owner has decided: the command decide records it. */
    fork: (title, options, data) => {
      const d = take('fork', data, ['about', 'options', 'why'])
      const given = count('fork', d.options, 2, 4, 'options').map((x) => take('fork option', x, ['title', 'text', 'price'], ['icon', 'pick']))
      const picked = given.filter((x) => x.pick)
      if (given.length && picked.length !== 1) problem('fork', `fork: ${picked.length} options have pick: true. Mark the one option that the plan takes`)
      const about = String(d.about ?? ''), own = about.startsWith('agent:'), pick = picked[0] ?? given[0]
      if (!/^(design|question|agent):./.test(about)) problem('fork', `fork: about is 'design:<decision>', 'question:<open question>' or 'agent:<a few words>', got "${about}"`)
      const titles = given.map((x) => x.title)
      for (const t of new Set(titles.filter((x, i) => titles.indexOf(x) !== i))) problem('fork', `fork: two options are called "${t}"`)
      const s = forkState(about, String(pick?.title ?? ''), own ? [title, ...given.map((x) => [x.title, x.text, x.price].join('\n'))].join('\n') : null)
      const wide = 12 / Math.max(2, Math.min(4, given.length))
      page(title, {...options, time: s.decided ? 'planned' : 'open', from: [own ? 'agent' : 'change'], ...(!own && {cites: [about]})},
        ...given.map((x, i) => [wide, 3, tile({icon: x.icon ?? NUMBERS[i], tone: x === pick ? 'accent' : 'none', title: x.title, text: x.text, small: `${words.costs}: ${x.price}`, ...(x === pick && {status: s.decided ? 'chosen' : 'pick'})})]),
        [12, 2, tile({wide: true, icon: 'lightbulb', tone: 'none', title: words.forkWhy, text: d.why})],
        [12, 1, note(s.decided ? 'check-circle' : 'scales', s.decided ? words.forkDecided : words.forkOpen, s.decided ? 'good' : 'warn')])
      Object.assign(pages.at(-1), {pattern: 'fork', fork: {about, pick: String(pick?.title ?? ''), mark: s.mark, decided: s.decided, by: s.by, on: s.on}})
      noteFork({...pages.at(-1).fork, title, id: pages.at(-1).id})
    },
  }
}
