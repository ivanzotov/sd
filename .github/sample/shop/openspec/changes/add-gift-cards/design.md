# Design

## Context

`OrderService.pay` locks the cart, sets the book aside, charges the bank card through Stripe and saves the payment and the order. A second request for the same cart gets the saved order. A payment has one amount and one source.

## Goals / Non-Goals

**Goals:**

- An order paid twice by a double click stays impossible, also for the part that a gift card pays.

**Non-Goals:**

- Selling gift cards. This change only spends them.

## Decisions

The code of a gift card is stored as a hash, the way a password is: whoever reads the database cannot spend the cards.

### 1. The gift card pays first, the bank card pays the rest

The balance of the gift card is taken inside the lock of the cart, before Stripe is called. If Stripe refuses the bank card, the balance is given back in the same request.

Alternatives:

- One way of paying for each order. Simpler, but a card with less money than the book costs would be useless.
- The bank card first. Then a refused gift card would need a refund through Stripe, which takes days.

### 2. A gift card is a row with a balance

A new table `gift_cards` keeps the hash of the code and the balance. `payments` gets the column `gift_amount`. The balance changes with one statement that refuses to go below zero.

## Risks / Trade-offs

- [Stripe is silent after the balance was taken] → The balance is given back before the request answers 503.
- [Two carts spend one gift card at the same moment] → The statement that takes the balance checks it again in the database.

## Open Questions

- Does a gift card expire? Nothing in this change depends on the answer.
