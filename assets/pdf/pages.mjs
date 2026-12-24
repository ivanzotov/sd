// SAMPLE: a made-up book shop and a made-up change, paying with a gift card. It shows one page of every kind. Replace all of it.
// Pages are made only of the blocks this function receives. A long document may keep each chapter in its own file.
// Ready pages (scripts/pdf/patterns.mjs and plan-patterns.mjs) for the usual topics, blocks (scripts/pdf/kit.mjs) for everything else.
// Every page says when it is true: time: 'now' for the code of today, 'planned' for what the change will build.
// A planned page names its place in the change with cites, as the command change lists them. What the change does not say is a fork.
export default ({assessment, beforeAfter, brief, chapter, cover, failure, fork, map, note, nowThen, order, page, scope, sequence, stat, tile, touch, walkthrough, whatIf}) => {

cover({title: 'Paying with a gift card', art: 'art/shop.svg'})

brief(null, {id: 'brief', from: ['change'], cites: ['spec:gift-cards/Paying with a gift card']}, {
  why: 'Buyers want to give a book as a present, and an order can only be paid with a bank card.',
  changes: 'A gift card pays an order fully or in part. The bank card pays what is left.',
  flow: 'The cart is locked, the balance is taken, Stripe charges the rest, and the order is saved.',
  decide: 'Which card pays first, and whether a gift card expires.',
  risk: 'Stripe does not answer after the balance was taken. The balance has to return in the same request.',
  done: 'Tests pay a cart with both cards, with a refused bank card and with two requests at once.',
})

chapter('Why, and what stays out', {
  icon: 'compass', art: 'art/shop.svg',
  text: 'The change lets a gift card pay for an order. It does not sell gift cards.',
  goals: [['chat-circle-text', 'Say in two sentences what the change is for'], ['prohibit', 'Name what the change leaves alone'], ['scales', 'Know which decisions are still open']],
})

scope(null, {id: 'scope', from: ['change'], cites: ['design:A gift card is a row with a balance', 'task:1']}, {
  inside: [
    ['credit-card', 'Paying with a gift card', 'An order is paid fully or in part from its balance.', 'a'],
    ['arrow-u-up-left', 'Refunds', 'The money returns to the bank card first, then to the gift card.'],
    ['receipt', 'The order card', 'It shows what the gift card paid.'],
  ],
  outside: [
    [null, 'A way to buy one', 'Balances are put into the table by hand for now.'],
    ['envelope-simple', 'The letter to the buyer', 'It stays as it is and does not name the gift card.', 'd'],
    [null, 'Several owners of one code', 'A code belongs to whoever types it.'],
  ],
})

page('The change in numbers and in three words', {id: 'size', time: 'planned', from: ['change'], cites: ['task:1', 'task:2', 'task:3']},
  [4, 2, stat('shield-check', '{requirements}', 'requirements', 'none')],
  [4, 2, stat('scales', '{decisions}', 'decisions in the design', 'none')],
  [4, 2, stat('list-checks', '{tasks}', 'tasks in three groups', 'none')],
  [4, 3, tile({icon: 'credit-card', tone: 'a', title: 'Gift card', text: 'A code with money on it. Whoever types the code can spend the money.'})],
  [4, 3, tile({icon: 'receipt', tone: 'none', title: 'Balance', text: 'What is left on a gift card. It only gets smaller, except on a refund.'})],
  [4, 3, tile({icon: 'key', tone: 'none', title: 'Code', text: 'What the buyer types at the checkout. The shop keeps only its hash.'})],
  [12, 1, note('info', 'The numbers are counted from the change. The command change lists every requirement, decision and task.')])

chapter('How an order is paid today', {
  icon: 'path', art: 'art/code.svg',
  text: 'One request locks the cart, charges the bank card and saves the order.',
  goals: [['shield-check', 'Say what the payment guarantees today'], ['map-trifold', 'Show which part sends requests to Stripe'], ['file-code', 'Find the method that the change touches']],
})

page('Only the payment service sends requests to Stripe', {id: 'map', time: 'now', from: ['read']},
  [12, 5, map([
    {id: 'buyer', at: [0, 0], icon: 'user', title: 'Buyer', text: 'chooses a book'},
    {id: 'web', at: [0, 2], icon: 'browser', tone: 'c', title: 'Website', text: 'cart and checkout'},
    {id: 'pay', at: [5, 2], icon: 'credit-card', tone: 'a', title: 'Payments', text: 'takes the money', main: true},
    {id: 'stripe', at: [9, 2], icon: 'logo:Stripe', title: 'Stripe', text: 'charges the card'},
    {id: 'db', at: [5, 4], icon: 'logo:PostgreSQL', title: 'PostgreSQL', text: 'orders, payments'},
    {id: 'stock', at: [5, 0], icon: 'books', tone: 'b', title: 'Stock', text: 'reserves books'},
    {id: 'mail', at: [9, 4], icon: 'envelope-simple', tone: 'd', title: 'Letters', text: 'sends the receipt'},
  ], [
    {from: 'buyer', to: 'web'},
    {from: 'web', to: 'pay', text: 'pay this cart', tone: 'c'},
    {from: 'pay', to: 'stripe', tone: 'a', shift: -10},
    {from: 'stripe', to: 'pay', tone: 'a', back: true, shift: 10},
    {from: 'pay', to: 'stock', text: 'reserve the book', tone: 'a'},
    {from: 'pay', to: 'db', text: 'save the order', tone: 'a'},
    {from: 'db', to: 'mail', back: true, tone: 'd'},
  ])],
  [12, 1, note('info', 'The website never receives the card number. Stripe shows the card form itself.')])

page('A payment is four calls in a fixed order', {id: 'path', time: 'now', from: ['read']},
  [8, 6, sequence([['web', 'Website', 'browser', 'c', 'routes.js'], ['pay', 'Payments', 'credit-card', 'a', 'OrderService.js'], ['db', 'PostgreSQL', 'logo:PostgreSQL'], ['stripe', 'Stripe', 'logo:Stripe', 'none', 'StripeClient.js']], [
    ['web', 'pay', '`pay` the cart', '', 'c'],
    ['pay', 'db', '`lockById`: lock the cart', '', 'a'],
    ['pay', 'db', '`findByCart`: paid before?', '', 'a'],
    ['pay', 'stripe', '`charge` the card', '', 'a'],
    ['stripe', 'pay', 'paid', 'back', 'good'],
    ['pay', 'db', '`save` the order', '', 'a'],
    ['pay', 'web', 'the saved order', 'back', 'c'],
  ])],
  [4, 3, tile({icon: 'lock', tone: 'none', title: 'One request at a time', text: 'The lock is held until the order is saved, so a second click has to wait.'})],
  [4, 3, tile({icon: 'warning-circle', tone: 'warn', title: 'The slowest step', text: 'Stripe answers in about a second. The cart stays locked during this time.'})])

walkthrough('The cart is locked before the card is charged', {id: 'code', time: 'now', from: ['read']}, {
  file: 'src/OrderService.js', lines: ['7-23'],
  notes: [
    [10, 'A second request waits here', 'It continues when the first one is finished.'],
    [[12, 13], 'It finds the saved order', 'The method returns this order and does not charge the card.'],
    [[15, 16, 18], 'The book is reserved first', 'If the book is not available, the card is not charged.'],
  ],
})

chapter('How it will work', {
  icon: 'rocket-launch', art: 'art/shop.svg',
  text: 'The gift card pays inside the same lock, before Stripe is asked for the rest.',
  goals: [['path', 'Follow a payment with two cards step by step'], ['table', 'Name the new table and the new column'], ['browser', 'Describe what the buyer will see']],
})

nowThen('The balance is taken between the lock and Stripe', {id: 'steps', from: ['read', 'change'], cites: ['design:The gift card pays first, the bank card pays the rest', 'spec:gift-cards/Paying with a gift card']}, {
  now: [
    ['lock', 'The cart is locked', 'A second request for the same cart waits.'],
    ['books', 'The book is reserved', 'A book that is sold out stops the payment.', 'b'],
    ['credit-card', 'The bank card pays everything', 'Stripe charges the whole price.', 'a'],
    ['database', 'The order is saved', 'The payment holds one amount.'],
  ],
  then: [
    ['lock', 'The cart is locked', 'Nothing changes here.'],
    ['books', 'The book is reserved', 'Nothing changes here.', 'b'],
    ['arrows-down-up', 'The balance gets smaller', 'The gift card gives its part inside the lock.', null, 'new'],
    ['credit-card', 'The bank card pays the rest', 'Stripe is not asked when nothing is left.', 'a', 'changes'],
    ['database', 'The order is saved', 'The payment holds two amounts.', null, 'changes'],
  ],
})

page('The balance is taken before Stripe is asked', {id: 'calls', time: 'planned', from: ['change'], cites: ['design:The gift card pays first, the bank card pays the rest', 'task:2.1']},
  [8, 6, sequence([['web', 'Website', 'browser', 'c'], ['pay', 'Payments', 'credit-card', 'a'], ['db', 'PostgreSQL', 'logo:PostgreSQL'], ['stripe', 'Stripe', 'logo:Stripe', 'none']], [
    ['web', 'pay', 'pay the cart with a code', '', 'c'],
    ['pay', 'db', 'lock the cart', '', 'a'],
    ['pay', 'db', 'take the balance', '', 'a'],
    ['pay', 'stripe', 'charge the rest', '', 'a'],
    ['stripe', 'pay', 'paid', 'back', 'good'],
    ['pay', 'db', 'save the order', '', 'a'],
    ['pay', 'web', 'the order and both amounts', 'back', 'c'],
  ])],
  [4, 3, tile({icon: 'receipt', tone: 'none', title: 'One statement takes the balance', text: 'It refuses to go below zero, so two carts cannot spend one gift card twice.'})],
  [4, 3, tile({icon: 'arrow-u-up-left', tone: 'warn', title: 'A refusal gives it back', text: 'If Stripe refuses the bank card, the balance returns before the answer is sent.'})])

page('The gift card pays first, the bank card pays the rest', {id: 'first', time: 'planned', from: ['change'], cites: ['spec:gift-cards/Paying with a gift card', 'spec:gift-cards/An unknown gift card', 'spec:gift-cards/Paying once', 'spec:gift-cards/A refused bank card gives the balance back', 'design:A gift card is a row with a balance', 'task:1.1']},
  [12, 5, map([
    {id: 'buyer', at: [0, 0], icon: 'user', title: 'Buyer', text: 'types a code'},
    {id: 'web', at: [0, 2], icon: 'browser', tone: 'c', title: 'Website', text: 'cart and checkout'},
    {id: 'pay', at: [5, 2], icon: 'credit-card', tone: 'a', title: 'Payments', text: 'takes the money', main: true},
    {id: 'stripe', at: [9, 2], icon: 'logo:Stripe', title: 'Stripe', text: 'charges the rest'},
    {id: 'db', at: [5, 4], icon: 'logo:PostgreSQL', title: 'PostgreSQL', text: 'orders, payments'},
    {id: 'gift', at: [9, 4], icon: 'table', title: 'Balances', text: 'a new table'},
    {id: 'mail', at: [0, 4], icon: 'envelope-simple', tone: 'd', title: 'Letters', text: 'sends the receipt'},
    {id: 'stock', at: [5, 0], icon: 'books', tone: 'b', title: 'Stock', text: 'reserves books'},
  ], [
    {from: 'buyer', to: 'web'},
    {from: 'web', to: 'pay', text: 'pay with this code', tone: 'c'},
    {from: 'pay', to: 'stripe', tone: 'a', shift: -10},
    {from: 'stripe', to: 'pay', tone: 'a', back: true, shift: 10},
    {from: 'pay', to: 'stock', text: 'reserve the book', tone: 'a'},
    {from: 'pay', to: 'db', text: 'save the order', tone: 'a'},
    {from: 'db', to: 'gift', text: 'balances', tone: 'a'},
    {from: 'db', to: 'mail', tone: 'd'},
  ])],
  [12, 1, note('info', 'The balances are stored in the table `gift_cards`. A payment keeps the part of the gift card in the column `gift_amount`.')])

beforeAfter('The order card will show what the gift card paid', {id: 'look', time: ['now', 'planned'], from: ['read', 'change'], cites: ['spec:gift-cards/The buyer sees what the gift card paid', 'task:3.1']}, {
  before: {screen: 'order', alt: 'The order card of today shows the number of the order, the book and the label Paid'},
  after: {sketch: 'order-plan', alt: 'The sketch of the order card has one more line: Gift card, 5.00'},
  changes: [
    {title: 'One more line', text: 'It appears only when a gift card paid a part of the order.', after: 'Gift card'},
    {title: 'The rest stays', text: 'The number, the book and the label do not move.', before: 'Order 1042', after: 'Order 1042'},
  ],
})

chapter('The decisions', {
  icon: 'scales', art: 'art/code.svg',
  text: 'Two places of the plan could go another way. The owner decides them before any code is written.',
  goals: [['arrows-split', 'Name the options of each fork'], ['receipt', 'Say what each option costs'], ['check-circle', 'Agree with the pick of the plan, or take another option']],
})

fork('Which card pays first?', {id: 'which'}, {
  about: 'design:The gift card pays first, the bank card pays the rest',
  options: [
    {title: 'The gift card first', text: 'The balance is taken inside the lock of the cart, then Stripe gets the rest.', price: 'a refused bank card means giving the balance back', pick: true},
    {title: 'The bank card first', text: 'Stripe is charged for the rest, then the balance is taken.', price: 'a refused gift card needs a refund that takes days'},
    {title: 'One way of paying', text: 'An order is paid either with a gift card or with a bank card.', price: 'a gift card with less money than the book costs is useless'},
  ],
  why: 'Giving a balance back is one statement in the database of the shop. A refund through Stripe takes days and can fail.',
})

fork('Does a gift card expire?', {id: 'expire'}, {
  about: 'question:Does a gift card expire?',
  options: [
    {title: 'It never expires', text: 'A balance stays until it is spent.', price: 'old balances stay in the books of the shop for ever', pick: true},
    {title: 'It expires after a year', text: 'A job sets old balances to zero.', price: 'one more job to write, and buyers who lose their money'},
  ],
  why: 'The change spends gift cards and does not sell them. Nothing in it needs a date, so the simpler rule is enough.',
})

chapter('Risks and failures', {
  icon: 'warning', art: 'art/shop.svg',
  text: 'Money now moves in two places, and the second one can fail after the first one has paid.',
  goals: [['shield-check', 'Say what the plan guarantees'], ['warning-circle', 'Name what still needs a person'], ['wrench', 'Point at the weakest side of the plan']],
})

whatIf(null, {id: 'risks', time: 'planned', from: ['change'], cites: ['spec:gift-cards/A refused bank card gives the balance back', 'spec:gift-cards/Paying once', 'spec:gift-cards/An unknown gift card']}, {
  holds: [
    ['cursor-click', 'A double click', 'The balance is taken once, and both requests get the same order.'],
    [null, 'Stripe refuses the bank card', 'The balance returns in the same request.'],
    ['warning-circle', 'The code is unknown', 'The answer is 422, and nothing is charged.'],
  ],
  hands: [
    [null, 'Stripe answers too late', 'The balance has returned, but the bank card may have been charged.', 'problem'],
    ['power', 'The server stops halfway', 'The balance is gone and no order exists.', 'open'],
    [null, 'A refund fails after its first step', 'The bank card has its money back, the gift card has not.', 'open'],
  ],
})

failure('A late answer of Stripe leaves the bank card charged', {id: 'late', time: 'planned', from: ['change'], cites: ['spec:gift-cards/A refused bank card gives the balance back'], status: 'open'}, {
  steps: [
    {icon: null, tone: 'none', when: 'second 0', title: 'The buyer pays', text: 'The cart is locked and the balance is taken.'},
    {icon: null, tone: 'warn', when: 'second 10', title: 'No answer', text: 'The payment stops waiting for Stripe.'},
    {icon: 'arrow-u-up-left', tone: 'none', when: 'second 10', title: 'The balance returns', text: 'The buyer sees an error and can try again.'},
    {icon: null, tone: 'bad', when: 'later', title: 'Stripe charges after all', text: 'The bank card has paid, and no order exists.'},
  ],
  why: 'Stripe may finish a charge after the shop has stopped waiting for the answer.',
  threat: 'The buyer pays the rest twice: once now and once on the second try.',
  fix: 'Compare the payments with Stripe every night, as the shop has to do today.',
})

assessment(null, {id: 'weak', time: 'planned'}, [
  {grade: 'good', title: 'The lock is reused', text: 'The balance is taken inside the lock that makes a double click safe today.', todo: 'Keep both steps inside it', from: 'read'},
  {grade: 'good', title: 'The balance cannot go below zero', text: 'The database refuses it, whatever the code does.', todo: 'Keep the rule in the statement', from: 'change'},
  {grade: 'better', title: 'A stopped server loses a balance', text: 'Nothing gives the balance back when the request never ends.', todo: 'Write the taken amount down before Stripe is asked', from: 'agent'},
  {grade: 'better', title: 'The receipt does not name the gift card', text: 'The buyer sees the amount only on the website.', todo: 'Decide whether the letter needs it', from: 'agent'},
  {grade: 'better', title: 'A refund has two steps', text: 'The design does not say what happens when the second one fails.', todo: 'Add the order of the steps to the design', from: 'agent'},
  {grade: 'better', title: 'Late answers stay a problem', text: 'The change makes them cost more: two places hold money now.', todo: 'Compare payments with Stripe every night', from: 'idea'},
])

chapter('The plan of work', {
  icon: 'list-checks', art: 'art/code.svg',
  text: 'Three groups of tasks, each one checked before the next one starts.',
  goals: [['list-numbers', 'Say in which order the work goes'], ['file-code', 'Name the files that change'], ['test-tube', 'Know how each step is checked']],
})

order(null, {id: 'work'}, {
  steps: [
    {icon: 'table', title: 'The table of balances', text: 'A new table and the two statements that change a balance.', task: '1'},
    {icon: 'credit-card', tone: 'a', title: 'Paying', text: 'The payment takes the balance first. The endpoint answers with both amounts.', task: '2'},
    {icon: 'receipt', title: 'The order card', text: 'The website shows what the gift card paid.', task: '3'},
  ],
  checked: 'Every group ends with tests of its own. The second one pays a cart with both cards and with a refused bank card.',
  unchecked: 'No test stops the server between the two steps. That case is described on the page of failures.',
})

touch(null, {id: 'files', from: ['change'], cites: ['task:1', 'task:2', 'task:3']}, {
  files: [
    ['db/schema.sql', 'A new table and a new column.', 'changes'],
    ['src/GiftCards.js', 'Takes a balance and gives it back.', 'new'],
    ['src/OrderService.js', 'Takes the balance before Stripe is asked.', 'changes'],
    ['src/routes.js', 'Answers 422 for an unknown code and returns both amounts.', 'changes'],
    ['src/RefundService.js', 'Returns money to the gift card as well.', 'changes'],
    ['web/OrderCard.js', 'Shows the amount of the gift card.', 'changes'],
  ],
})

walkthrough('Two lines of the payment will change', {id: 'touch', time: 'planned', from: ['change'], cites: ['task:2.1']}, {
  file: 'src/OrderService.js', lines: ['7-23'],
  notes: [
    [16, 'The amount gets smaller', 'Stripe will be asked for the total without the part of the gift card.', 'changes'],
    [17, 'The payment gets a second amount', 'The saved payment will also hold what the gift card paid.', 'changes'],
  ],
})
}
