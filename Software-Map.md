# BanglaDesk AI 3 • Software map

This map defines the local single-shop release. The same website opens directly from a file or signs into a loopback server. Only the server enforces roles and keeps an audit trail.

## 1. Screen map

```mermaid
flowchart TD
  Start{Launch} -->|HTML file| Local[Local shop]
  Start -->|Server| Login[Sign in]
  Login --> Desk[Seller desk]
  Local --> Desk
  Desk --> Inbox[ইনবক্স · Conversations]
  Desk --> Sales[অর্ডার · Orders]
  Desk --> Inventory[মজুত · Inventory]
  Desk --> Help[তৈরির গাইড · Guide]
  Inbox --> Draft[Draft and basket]
  Draft --> Review[Review details and total]
  Review -->|Approve| Sales
  Inbox -->|Owner or file| Lessons[শেখার খাতা · Lessons]
  Sales --> Receipts[Payments and receipts]
  Sales --> Dispatch[Delivery and cancellation]
  Inventory --> Products[Products and prices]
  Sales -->|Owner or file| Metrics[Balances and stock alerts]
  Login -->|Owner| Audit[ইতিহাস · Audit]
```

## 2. Order lifecycle

```mermaid
flowchart TD
  Message[Customer message] --> Parse{Interpret}
  Parse -->|Price question| Answer[Quote without changing draft]
  Parse -->|Ambiguous| Review[Manual review]
  Parse -->|Recognised| Draft[Update primary item]
  Parse -->|Clear cancellation| Closed[Closed draft]
  Review -->|Check learned example| Draft
  Draft --> Basket[Add lines and delivery details]
  Basket --> Validate{Complete and in stock?}
  Validate -->|No| Review
  Validate -->|Yes| Approval{Seller approval}
  Approval -->|Wait| Draft
  Approval -->|Confirm| Reserved[Save order and deduct stock]
  Reserved -->|Unpaid and unshipped| Void[Void and restore once]
  Reserved --> Shipped[Shipped]
  Shipped --> Delivered[Delivered]
  Reserved --> Payment[Record cumulative payments]
```

## 3. Runtime and storage

```mermaid
flowchart TD
  Browser[BanglaDesk.html] --> UI[Typed screens and reports]
  UI --> Mode{Storage mode}
  Mode -->|File| Engine[Order and learning rules]
  Engine --> Storage[Browser localStorage]
  Mode -->|Server| HTTP[Loopback HTTP]
  HTTP --> Gate[Session and role checks]
  Gate --> Apply[Same order and learning rules]
  Apply --> Rev{Current revision?}
  Rev -->|No| Reload[Refresh and review]
  Rev -->|Yes| SQL[SQLite transaction]
  SQL --> State[Shop snapshot]
  SQL --> Log[Audit events]
  State --> Backup[Verified SQLite backup]
```

## 4. Permission map

| Capability | Owner | Seller | Viewer |
| --- | --- | --- | --- |
| Read shop data and export orders | Yes | Yes | Yes |
| Draft, approve, collect and dispatch | Yes | Yes | No |
| Teach, withdraw, update prices and stock | Yes | No | No |
| Void eligible orders and view audit | Yes | No | No |

File mode has no login and no access restrictions. A user who can read the shop can also see personal information. Use fictitious records for demonstrations.

## 5. Trust boundaries

- The parser proposes changes. Human approval is required before inventory decreases.
- Lessons are phrase-specific. Two matching owner labels from separate conversations enable a suggestion. Conflicts suspend it. The seller still enters the proposed values.
- The server accepts actions, calculates totals again, and rejects stale writes. Each successful mutation includes one audit event.
- Payments and dispatch record outside actions. No payment, courier, public messaging or model provider receives data.
- Multi-shop isolation, managed identity, hosted infrastructure and independent security and load reviews belong to a future production rollout.

## 6. Release checks

Build typed sources into a standalone browser file and runnable local server. Verify order corrections, totals, stock, payment caps, concurrent writes, session roles, lessons and recovery. Check Bengali text, mobile layout, keyboard focus and readable contrast. Record checks actually completed in the release notes.
