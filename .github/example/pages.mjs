// The system design of the change add-gift-cards of the made-up book shop, as the README shows it.
// .github/scripts/example.sh makes the document from these pages.
export default ({assessment, beforeAfter, brief, chapter, cover, failure, fork, map, note, nowThen, order, page, scope, sequence, stat, tile, touch, walkthrough, whatIf}) => {

cover({title: 'A gift card pays for an order', art: 'art/cover.svg'})

brief(null, {id: 'brief', from: ['change'], cites: ['spec:gift-cards/Paying with a gift card']}, {
  why: 'A book is a common present. Today the shop sells nothing to a giver who does not want to choose the book.',
  changes: 'At the checkout a buyer types the code of a gift card. Its balance pays first.',
  flow: 'The request locks the cart, lowers the balance, charges the rest through Stripe and saves the order.',
  decide: 'One decision is open: which card pays first. A balance expires a year after its last use, as the owner decided.',
  risk: 'The balance is lowered and Stripe fails. The same request has to raise the balance again.',
  done: 'Each requirement gets a test, and one test sends two requests for one cart.',
})

chapter('The reason and the limits', {
  icon: 'compass', art: 'art/why.svg',
  text: 'Gift cards are spent in this change. They are not sold in it.',
  goals: [['chat-circle-text', 'Tell a colleague what the change is for'], ['prohibit', 'List what the change does not touch'], ['list-numbers', 'Say how large the change is']],
})

scope(null, {id: 'scope', from: ['change'], cites: ['task:1']}, {
  inside: [
    ['credit-card', 'Spending a gift card', 'Its balance pays an order, all of it or a part.', 'a'],
    ['arrow-u-up-left', 'Refunds', 'A refund returns money to the bank card first, then to the gift card.'],
    ['receipt', 'The order card', 'One more line shows the amount that the gift card paid.'],
  ],
  outside: [
    [null, 'A way to buy a gift card', 'The table of balances is filled manually.'],
    ['envelope-simple', 'The letter after the payment', 'Its text does not change.', 'd'],
    [null, 'Several owners of a code', 'Whoever types a code may spend its balance.'],
  ],
})

page('The size of the change, and three new words', {id: 'size', time: 'planned', from: ['change'], cites: ['task:1', 'task:2', 'task:3']},
  [4, 2, stat('shield-check', '{requirements}', 'requirements to meet', 'none')],
  [4, 2, stat('scales', '{decisions}', 'decisions of the design', 'none')],
  [4, 2, stat('list-checks', '{tasks}', 'tasks to do', 'none')],
  [4, 3, tile({icon: 'credit-card', tone: 'a', title: 'Gift card', text: 'Money behind a code. It has no owner: the code is enough to spend it.'})],
  [4, 3, tile({icon: 'receipt', tone: 'none', title: 'Balance', text: 'The money that a gift card still has. Only a refund makes it larger.'})],
  [4, 3, tile({icon: 'key', tone: 'none', title: 'Code', text: 'The buyer types it at the checkout. The database never holds it as typed.'})],
  [12, 1, note('info', 'A script counted the three numbers in the files of the change.')])

chapter('One payment today', {
  icon: 'path', art: 'art/today.svg',
  text: 'A single request does everything: it locks, reserves, charges and saves.',
  goals: [['shield-check', 'Name the guarantee that a payment gives today'], ['map-trifold', 'Point at the part that calls Stripe'], ['file-code', 'Open the method that will change']],
})

page('Only one part of the shop calls Stripe', {id: 'map', time: 'now', from: ['read']},
  [12, 5, map([
    {id: 'buyer', at: [0, 0], icon: 'user', title: 'Buyer', text: 'fills a cart'},
    {id: 'web', at: [0, 2], icon: 'browser', tone: 'c', title: 'Website', text: 'the checkout'},
    {id: 'pay', at: [5, 2], icon: 'credit-card', tone: 'a', title: 'Payments', text: 'one request', main: true},
    {id: 'stripe', at: [9, 2], icon: 'logo:Stripe', title: 'Stripe', text: 'the bank card'},
    {id: 'db', at: [5, 4], icon: 'logo:PostgreSQL', title: 'PostgreSQL', text: 'three tables'},
    {id: 'stock', at: [5, 0], icon: 'books', tone: 'b', title: 'Stock', text: 'reserves a book'},
    {id: 'mail', at: [9, 4], icon: 'envelope-simple', tone: 'd', title: 'Letters', text: 'the receipt'},
  ], [
    {from: 'buyer', to: 'web'},
    {from: 'web', to: 'pay', text: 'the cart', tone: 'c'},
    {from: 'pay', to: 'stripe', tone: 'a', shift: -10},
    {from: 'stripe', to: 'pay', tone: 'a', back: true, shift: 10},
    {from: 'pay', to: 'stock', text: 'reserve the book', tone: 'a'},
    {from: 'pay', to: 'db', text: 'the order', tone: 'a'},
    {from: 'db', to: 'mail', back: true, tone: 'd'},
  ])],
  [12, 1, note('info', 'The card number goes from the browser to Stripe. The shop never holds it.')])

page('The lock is taken first and released last', {id: 'path', time: 'now', from: ['read']},
  [8, 6, sequence([['web', 'Website', 'browser', 'c', 'routes.js'], ['pay', 'Payments', 'credit-card', 'a', 'OrderService.js'], ['db', 'PostgreSQL', 'logo:PostgreSQL'], ['stripe', 'Stripe', 'logo:Stripe', 'none', 'StripeClient.js']], [
    ['web', 'pay', '`pay`', '', 'c'],
    ['pay', 'db', '`lockById`', '', 'a'],
    ['pay', 'db', '`findByCart`', '', 'a'],
    ['pay', 'stripe', '`charge`', '', 'a'],
    ['stripe', 'pay', 'the payment', 'back', 'good'],
    ['pay', 'db', '`save`', '', 'a'],
    ['pay', 'web', 'the order', 'back', 'c'],
  ])],
  [4, 3, tile({icon: 'cursor-click', tone: 'none', title: 'A second click waits', text: 'The second request locks the cart only after the first one releases it.'})],
  [4, 3, tile({icon: 'shopping-cart', tone: 'none', title: 'A paid cart is found', text: 'The request that waited returns the order that exists.'})])

walkthrough('All steps of a payment run between the lock and its release', {id: 'code', time: 'now', from: ['read']}, {
  file: 'src/OrderService.js', lines: ['7-23'],
  notes: [
    [10, 'The cart is locked', 'No other request can work on this cart now.'],
    [[12, 13], 'The request ends here for a paid cart', 'Its order is returned, and no money moves.'],
    [16, 'The whole price goes to Stripe', 'The change lowers the amount on this line.'],
    [20, 'The cart is released', 'The release also happens when one of the steps above has failed.'],
  ],
})

chapter('One payment after the change', {
  icon: 'rocket-launch', art: 'art/after.svg',
  text: 'The request gets a second source of money. The gift card pays before Stripe is called.',
  goals: [['path', 'List the steps of a payment with two cards'], ['table', 'Describe where a balance is kept'], ['browser', 'Say what the buyer sees afterwards']],
})

nowThen('One step is new, and two steps change', {id: 'steps', from: ['read', 'change'], cites: ['design:The gift card pays first, the bank card pays the rest', 'spec:gift-cards/Paying with a gift card']}, {
  now: [
    ['lock', 'Lock the cart', 'Other requests for it wait.'],
    ['books', 'Reserve the book', 'A sold book ends the payment.', 'b'],
    ['credit-card', 'Charge the bank card', 'The bank card pays the full price.', 'a'],
    ['database', 'Save the order', 'The order is saved with one amount.'],
  ],
  then: [
    ['lock', 'Lock the cart', 'The step stays as it is today.'],
    ['books', 'Reserve the book', 'The step stays as it is today.', 'b'],
    ['arrows-down-up', 'Lower the balance', 'The balance falls by the price, or by all that is left of it.', null, 'new'],
    ['credit-card', 'Charge the bank card', 'The bank card pays only the rest of the price.', 'a', 'changes'],
    ['database', 'Save the order', 'The order is saved with two amounts.', null, 'changes'],
  ],
})

page('Stripe is called last, and charges less', {id: 'calls', time: 'planned', from: ['change'], cites: ['design:The gift card pays first, the bank card pays the rest', 'spec:gift-cards/A refused bank card gives the balance back', 'task:2.1']},
  [8, 6, sequence([['web', 'Website', 'browser', 'c'], ['pay', 'Payments', 'credit-card', 'a'], ['db', 'PostgreSQL', 'logo:PostgreSQL'], ['stripe', 'Stripe', 'logo:Stripe', 'none']], [
    ['web', 'pay', 'the cart and a code', '', 'c'],
    ['pay', 'db', 'lock', '', 'a'],
    ['pay', 'db', 'lower the balance', '', 'a'],
    ['pay', 'stripe', 'the rest', '', 'a'],
    ['stripe', 'pay', 'the payment', 'back', 'good'],
    ['pay', 'db', 'the order', '', 'a'],
    ['pay', 'web', 'two amounts', 'back', 'c'],
  ])],
  [4, 3, tile({icon: 'database', tone: 'good', title: 'The database guards the balance', text: 'Its statement fails when the balance would fall under zero.'})],
  [4, 3, tile({icon: 'warning-circle', tone: 'warn', title: 'A refused bank card restores the balance', text: 'The balance goes up again, and then the answer 402 is sent.'})])

page('A balance is one row in a new table', {id: 'data', time: 'planned', from: ['change'], cites: ['design:A gift card is a row with a balance', 'design:A hash is kept, and not the code', 'spec:gift-cards/An unknown gift card', 'spec:gift-cards/Paying once', 'task:1.1']},
  [12, 5, map([
    {id: 'buyer', at: [0, 0], icon: 'user', title: 'Buyer', text: 'has a code'},
    {id: 'web', at: [0, 2], icon: 'browser', tone: 'c', title: 'Website', text: 'the checkout'},
    {id: 'pay', at: [5, 2], icon: 'credit-card', tone: 'a', title: 'Payments', text: 'one request', main: true},
    {id: 'stripe', at: [9, 2], icon: 'logo:Stripe', title: 'Stripe', text: 'the rest'},
    {id: 'db', at: [5, 4], icon: 'logo:PostgreSQL', title: 'PostgreSQL', text: 'four tables'},
    {id: 'gift', at: [9, 4], icon: 'table', title: 'Balances', text: 'hash and money'},
    {id: 'mail', at: [0, 4], icon: 'envelope-simple', tone: 'd', title: 'Letters', text: 'the receipt'},
    {id: 'stock', at: [5, 0], icon: 'books', tone: 'b', title: 'Stock', text: 'reserves a book'},
  ], [
    {from: 'buyer', to: 'web'},
    {from: 'web', to: 'pay', text: 'cart and code', tone: 'c'},
    {from: 'pay', to: 'stripe', tone: 'a', shift: -10},
    {from: 'stripe', to: 'pay', tone: 'a', back: true, shift: 10},
    {from: 'pay', to: 'stock', text: 'reserve the book', tone: 'a'},
    {from: 'pay', to: 'db', text: 'the order', tone: 'a'},
    {from: 'db', to: 'gift', text: 'a row', tone: 'a'},
    {from: 'db', to: 'mail', tone: 'd'},
  ])],
  [12, 1, note('info', 'The table `gift_cards` stores the hash of a code and its balance. The column `gift_amount` of a payment stores the amount that the gift card paid.')])

beforeAfter('The buyer will see the amount that the gift card paid', {id: 'look', time: ['now', 'planned'], from: ['read', 'change'], cites: ['spec:gift-cards/The buyer sees what the gift card paid', 'task:3.1']}, {
  before: {screen: 'order', alt: 'Today the card of an order has its number, the name of the book and the label Paid'},
  after: {sketch: 'order-plan', alt: 'In the sketch a line with the words Gift card and an amount stands under the book'},
  changes: [
    {title: 'A line for the gift card', text: 'An order paid by the bank card alone does not have this line.', after: 'Gift card'},
    {title: 'Nothing else moves', text: 'The label and the button stay where they are today.', before: 'Paid', after: 'Paid'},
  ],
})

chapter('What is still to decide', {
  icon: 'scales', art: 'art/decisions.svg',
  text: 'The plan could go another way in two places. The owner has to decide each one.',
  goals: [['arrows-split', 'List the options of each fork'], ['receipt', 'Weigh what each option costs later'], ['check-circle', 'Accept the pick of the plan, or choose another option']],
})

fork('Which of the two cards is charged first?', {id: 'which'}, {
  about: 'design:The gift card pays first, the bank card pays the rest',
  options: [
    {title: 'Gift card, then bank card', text: 'The balance is lowered under the lock. Stripe is called afterwards.', price: 'the balance has to be restored when the bank card is refused', pick: true},
    {title: 'Bank card, then gift card', text: 'Stripe charges first, and the balance is lowered afterwards.', price: 'an empty gift card means a refund at Stripe, which takes days'},
    {title: 'Only one of the two cards', text: 'The buyer chooses a card, and it pays everything.', price: 'a small balance cannot buy a book that costs more'},
  ],
  why: 'An undo in the database is one statement and cannot be late. An undo at Stripe is a refund.',
})

fork('Does a balance ever expire?', {id: 'expire'}, {
  about: 'design:A gift card ends a year after its last use',
  options: [
    {title: 'No expiry', text: 'Money on a gift card stays until somebody spends it.', price: 'the shop owes old balances for as long as it exists'},
    {title: 'Expiry after a year', text: 'A nightly job empties gift cards that nobody has used.', price: 'a job, a date in the table, and buyers who are angry', pick: true},
  ],
  why: 'The owner does not want the shop to owe money without an end. A year after the last use is long enough for a present.',
})

chapter('What can go wrong', {
  icon: 'warning', art: 'art/risks.svg',
  text: 'Two sources of money mean that one can succeed while the other fails.',
  goals: [['shield-check', 'List what the plan promises'], ['warning-circle', 'List what a person still has to repair'], ['wrench', 'Name the weakest place of the plan']],
})

whatIf(null, {id: 'risks', time: 'planned', from: ['change'], cites: ['spec:gift-cards/A refused bank card gives the balance back', 'spec:gift-cards/Paying once', 'spec:gift-cards/An unknown gift card', 'spec:gift-cards/An expired gift card']}, {
  holds: [
    ['cursor-click', 'Two clicks on the button', 'The shop saves one order and lowers the balance once.'],
    [null, 'The bank card is refused by Stripe', 'The balance is restored before the error is sent to the buyer.'],
    ['warning-circle', 'The code matches no gift card', 'The request ends with 422 before any money moves.'],
    ['calendar', 'The gift card has expired', 'The shop refuses it in the same way as an unknown code.'],
  ],
  hands: [
    [null, 'Stripe is slow to answer', 'The balance is restored, yet the bank card may be charged later.', 'problem'],
    ['power', 'The server stops mid-payment', 'Money has left the gift card, and nothing was bought.', 'open'],
    [null, 'A refund stops after one step', 'One card has its money again, and the other has not.', 'open'],
  ],
})

failure('Stripe may charge after the shop stopped waiting', {id: 'late', time: 'planned', from: ['change'], cites: ['spec:gift-cards/A refused bank card gives the balance back'], status: 'open'}, {
  steps: [
    {icon: null, tone: 'none', when: 'at once', title: 'The buyer pays', text: 'The balance is lowered, and Stripe is called for the rest of the price.'},
    {icon: null, tone: 'warn', when: 'ten seconds', title: 'No answer', text: 'The request stops waiting.'},
    {icon: 'arrow-u-up-left', tone: 'none', when: 'ten seconds', title: 'The undo', text: 'The balance goes up, and the buyer gets an error.'},
    {icon: null, tone: 'bad', when: 'a minute', title: 'Stripe charges', text: 'Money left the bank card for an order that does not exist.'},
  ],
  why: 'A charge that Stripe has started can finish after the request has stopped waiting for it.',
  threat: 'On the next try the buyer pays the same rest a second time.',
  fix: 'The remedy is a nightly job that looks for payments at Stripe without an order. The shop needs it today as well.',
})

assessment(null, {id: 'weak', time: 'planned'}, [
  {grade: 'good', title: 'One lock for both cards', text: 'A double click stays as harmless as it is today.', todo: 'Do not move a step out of the lock', from: 'read'},
  {grade: 'good', title: 'The balance never falls below zero', text: 'A balance under zero is refused by the database itself.', todo: 'Leave the rule in the statement', from: 'change'},
  {grade: 'better', title: 'The balance stays lowered after a stop', text: 'Only the request can restore it.', todo: 'Record the amount before calling Stripe', from: 'agent'},
  {grade: 'better', title: 'The letter leaves the amount out', text: 'Only the website shows what the gift card paid.', todo: 'Ask the owner whether the letter needs it', from: 'agent'},
  {grade: 'better', title: 'Refunds are not designed', text: 'The change describes refunds in one sentence of the proposal only.', todo: 'Write the two steps of a refund into the design', from: 'agent'},
  {grade: 'better', title: 'A late charge does more damage', text: 'After the change it also changes a balance twice.', todo: 'Build the nightly comparison with Stripe', from: 'idea'},
])

chapter('How the work goes', {
  icon: 'list-checks', art: 'art/work.svg',
  text: 'The work has three groups: the balances, the payment, then the screen. Tests end every group.',
  goals: [['list-numbers', 'Put the three groups in their order'], ['file-code', 'Name every file that the change touches'], ['test-tube', 'Say what proves each group']],
})

order(null, {id: 'work'}, {
  steps: [
    {icon: 'table', title: 'A table for balances', text: 'The group adds the schema and a small class that lowers and raises a balance.', task: '1'},
    {icon: 'credit-card', tone: 'a', title: 'The payment', text: 'The payment lowers the balance, charges less through Stripe and returns both amounts.', task: '2'},
    {icon: 'receipt', title: 'The order card', text: 'The order card gets the line for the gift card.', task: '3'},
  ],
  checked: 'Each task names its own test. Group two has the most: both cards, a refused card and a refund.',
  unchecked: 'No test stops the server between the two steps. This risk stays open.',
})

touch(null, {id: 'files', from: ['change'], cites: ['task:1', 'task:2', 'task:3']}, {
  files: [
    ['db/schema.sql', 'One table and one column more.', 'changes'],
    ['src/GiftCards.js', 'Lowers a balance and raises it again.', 'new'],
    ['src/OrderService.js', 'Lowers the balance before Stripe is called.', 'changes'],
    ['src/routes.js', 'Returns 422 for a wrong code, and two amounts.', 'changes'],
    ['src/RefundService.js', 'Returns money to the bank card and the gift card.', 'changes'],
    ['web/OrderCard.js', 'Draws the line for the gift card.', 'changes'],
  ],
})

walkthrough('The change rewrites two lines of this method', {id: 'touch', time: 'planned', from: ['change'], cites: ['task:2.1']}, {
  file: 'src/OrderService.js', lines: ['7-23'],
  notes: [
    [16, 'A smaller amount', 'The price minus the amount that the gift card pays.', 'changes'],
    [17, 'Two amounts', 'The payment records both parts.', 'changes'],
  ],
})
}
