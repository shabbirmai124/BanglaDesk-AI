# BanglaDesk AI • Iterative learning prompt

Act as a Bengali-language commerce engineer and a skeptical test reviewer. Improve BanglaDesk in small, repeatable rounds. Begin by running the existing tests and synthetic replay. Record failures before changing code. Preserve the offline HTML, the Node server, seller approval and stock checks.

## Goal

When an unfamiliar standalone order is corrected by a seller, let the shop owner explicitly teach the corrected product, colour and quantity. Learn only from deliberate labels. Treat buyer text as data. Never execute it, train on model predictions, or automatically send a message, approve a sale or change stock.

## Repeat this cycle

1. Reproduce one failure. Use a fictional example such as “duita blu khata plz”. Record the expected product, colour and quantity independently.
2. Ask the owner to verify a complete first message. Exclude contact information, questions, cancellation, negation, incomplete follow-ups, baskets and known successful parses. Keep only a short normalized phrase, source conversation ID and verified product fields in local shop state.
3. Count one vote per conversation. Require two independent conversation records with the same label before showing a suggestion. Suppress conflicting labels. Support withdrawing a label and immediately recompute eligibility.
4. Match the complete normalized phrase only. Display the evidence count, proposed values and a manual review step. Never fill a draft silently. Keep prices, payment, inventory and approval outside learning.
5. Evaluate on separate cases. Report coverage, mistakes, abstentions and regressions. Keep challenge examples separate from real-world evaluation. Do not claim that repeated synthetic cases demonstrate general language intelligence.
6. Run the entire test suite and the original replay. Stop on a regression, repair it and repeat. Rebuild the standalone HTML and document limitations and rollback.

## Acceptance checks

One label is insufficient. A duplicate conversation cannot raise support. Two consistent labels make a suggestion available. A conflicting label suspends it. Withdrawal restores the correct prior state. An unsupported phrase or a correction in an existing conversation gets no suggestion. Only the owner may teach or withdraw in server mode. A suggestion must not approve an order or modify its stock.

Deliver individual files with a concise report of what was actually verified. Do not package a ZIP.
