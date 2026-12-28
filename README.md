# BanglaDesk AI 3.0

**বাংলা, Banglish ও English বার্তা থেকে অর্ডার তৈরির স্থানীয় ওয়েব অ্যাপ।** একজন বিক্রেতা সরাসরি ব্রাউজারে HTML ফাইল খুলে ব্যবহার করতে পারেন। একই দোকানে পৃথক ব্যবহারকারী, কাজের ইতিহাস (audit trail), এবং যাচাইকৃত SQLite ব্যাকআপ দরকার হলে Node.js সার্ভার ব্যবহার করুন।

> **BanglaDesk AI 3.0** is a zero-runtime-dependency, local-first sales workbench for a single Bengali-speaking shop. It turns pasted **Bengali, Banglish, and English** customer chat messages into editable draft orders, tracks shared inventory, multi-item baskets, delivery fees, discounts, cumulative payments, printable receipts, owner-verified learning examples, and Dhaka-timezone balance reconciliation.

**Key properties:**
- **Zero runtime npm dependencies** — built solely on Node.js built-ins (`node:http`, `node:crypto`, `node:fs`, `node:module`, `node:sqlite`).
- **No external AI calls, no telemetry, no default production password.**
- **Dual-mode architecture** — runs as a standalone browser HTML file (`localStorage`) or as an authenticated loopback HTTP + SQLite server with Owner / Seller / Viewer roles.
- **Human-in-the-loop by design** — the parser proposes changes; a human must review and approve before stock is reduced.
- **Content-Security-Policy hardened** — SHA-256 hashed script tags, no inline event handlers, optimistic revision checks, and transactional audit logging.

---

## Table of Contents

1. [Screenshots & Complete Workflow Walkthrough](#screenshots--complete-workflow-walkthrough)
2. [Five-Minute Quick Start (বাংলা)](#five-minute-quick-start-বাংলা)
3. [Choose a Mode](#choose-a-mode)
4. [Installation & Startup](#installation--startup)
   - [Preview / Browser Mode (`npm run dev`)](#preview--browser-mode-npm-run-dev)
   - [Authenticated Local Server Mode (SQLite + RBAC)](#authenticated-local-server-mode-sqlite--rbac)
   - [Optional Staff Accounts & Permission Matrix](#optional-staff-accounts--permission-matrix)
5. [Default Catalogue, Colours & Language Rules](#default-catalogue-colours--language-rules)
6. [Daily Operations & Business Rules](#daily-operations--business-rules)
   - [Inbox & Mixed-Language Parsing](#inbox--mixed-language-parsing)
   - [Inventory, Baskets & Checkout Limits](#inventory-baskets--checkout-limits)
   - [Order Lifecycle, Payments, Receipts & Voids](#order-lifecycle-payments-receipts--voids)
   - [Owner Balances & Reconciliation (`ব্যবসার চিত্র`)](#owner-balances--reconciliation-ব্যবসার-চিত্র)
   - [Learning Notebook (`শেখার খাতা`)](#learning-notebook-শেখার-খাতা)
7. [Backup, Recovery & Upgrades](#backup-recovery--upgrades)
8. [Architecture, Project Structure & File Map](#architecture-project-structure--file-map)
9. [HTTP API & Action Payload Reference](#http-api--action-payload-reference)
10. [Testing, Replay Benchmark & Verification](#testing-replay-benchmark--verification)
11. [Security, Privacy & Release Workflow](#security-privacy--release-workflow)
12. [Troubleshooting](#troubleshooting)
13. [Enterprise Deployment Boundary](#enterprise-deployment-boundary)
14. [Supporting Documentation & License](#supporting-documentation--license)

---

## Screenshots & Complete Workflow Walkthrough

All **10 screenshots** below capture the actual end-to-end **BanglaDesk AI 3.0** workflow using fictional demo data (`নমুনা · মিতু`, order `#BD-1001`).

### Step 1 — Sales Desk Inbox & Mixed-Language Parsing (`BanglaDesk-Inbox.jpg`)

Open the app and click **▷ নমুনা চালান** (or start a new customer with **＋ নতুন ক্রেতা**). The inbox runs three sequential bilingual messages:
1. `আমাকে ২টা নীল খাতা দিন।` *(Bengali: 2 blue notebooks)*
2. `Na, 1ta din.` *(Banglish correction: change quantity to 1)*
3. `Actually red colour hobe.` *(English/Banglish correction: change colour to red)*

The parser resolves the draft into **1 red খাতা (৳80)** while keeping every original message visible for seller verification.

![BanglaDesk AI sales desk inbox showing bilingual message parsing into a draft order](BanglaDesk-Inbox.jpg)

---

### Step 2 — Multi-Item Basket & Customer Delivery Details (`BanglaDesk-Basket.jpg`, `BanglaDesk-Delivery.jpg`)

Use **＋ পণ্য** to add extra items to the same order (each conversation holds 1 primary line parsed by chat plus up to 24 additional lines). Then open **ক্রেতা ও ডেলিভারি** to record the customer name/code, optional Bangladesh mobile number, optional address, delivery charge (`৳60`), and discount (`৳10`).

| Add extra product (`অতিরিক্ত পণ্য`) | Customer & delivery details (`ক্রেতা ও ডেলিভারি`) |
| --- | --- |
| ![Add extra product dialog showing 1 black pen added to the basket](BanglaDesk-Basket.jpg) | ![Customer and delivery dialog with 60 BDT delivery fee and 10 BDT discount](BanglaDesk-Delivery.jpg) |

> **Note:** Subsequent chat message corrections apply only to the **primary** item. To modify an additional line, remove it (`সরান`) and add it again.

---

### Step 3 — Review & Approve Order (`BanglaDesk-Approval.jpg`)

Before clicking **✓ অনুমোদন দিন**, confirm the combined total on the checkout panel:
- `১টি লাল খাতা` = **৳80**
- `১টি কালো কলম` = **৳15**
- Delivery = **৳60**
- Discount = **−৳10**
- **Final Total = ৳145**

Approval checks stock across colours for every product and deducts all line quantities in **one atomic state change**. Drafts never reserve stock.

![Order checkout panel ready for approval with total 145 BDT](BanglaDesk-Approval.jpg)

---

### Step 4 — Approved Order Receipt & Payment Tracking (`BanglaDesk-Order.jpg`, `BanglaDesk-Payment.jpg`)

Approved orders receive sequential IDs starting at **`#BD-1001`** and keep their original unit prices even if catalogue prices change later.
- Move fulfillment forward manually: **অনুমোদিত → পাঠানো হয়েছে → ডেলিভারি হয়েছে**.
- Print or save a PDF receipt via **রসিদ প্রিন্ট**.
- Record **cumulative** payments in **জমার হিসাব** (for example, entering `50` records ৳50 total paid, leaving **৳95 due**; if ৳20 more arrives later, enter `70`).
- Void an **unpaid, unshipped** new-format order via **অর্ডার বাতিল** to restore stock exactly once.

| Approved order card (`#BD-1001`) | Record cumulative payment (`জমার হিসাব`) |
| --- | --- |
| ![Approved order card BD-1001 showing itemized lines, total 145 BDT, due 145 BDT, and action buttons](BanglaDesk-Order.jpg) | ![Payment dialog recording 50 BDT cumulative paid on order BD-1001](BanglaDesk-Payment.jpg) |

---

### Step 5 — Inventory Management & Custom Products (`BanglaDesk-Inventory.jpg`, `BanglaDesk-Product.jpg`)

The **মজুত** tab displays total on-hand stock across all colours for every product. After approving `#BD-1001`, both **খাতা** and **কলম** drop from **25 → 24**. Items at **5 units or fewer** show the low-stock warning (`কম মজুত`).

Click **＋ নতুন পণ্য** to add custom items with:
- Bengali or English display name (e.g., `ছাতা`)
- A unique single-word English alias (e.g., `umbrella`, 2–30 letters)
- Whole BDT unit price (`৳390`)
- Initial stock count (`12`)

| Inventory stock grid (`মজুত`) | Add new product dialog (`নতুন পণ্য`) |
| --- | --- |
| ![Inventory tab showing all 10 products with updated stock counts](BanglaDesk-Inventory.jpg) | ![New product dialog adding umbrella with Bengali name, English alias, price 390 BDT, and stock 12](BanglaDesk-Product.jpg) |

---

### Step 6 — Learning Notebook (`BanglaDesk-Learning.jpg`)

When an unfamiliar first message (such as `duita blu khata plz`) requires manual review:
1. Manually select the verified product (`খাতা`), colour (`নীল`), and quantity (`2`) and save the draft.
2. Click **এই উদাহরণ শেখান** (only after confirming no personal data is in the message).
3. Repeat in a **second separate conversation** with the exact same normalized phrase.

Once **2 independent conversations agree**, BanglaDesk shows a read-only suggestion (`শেখা পরামর্শ`) on future matches. It **never** fills a draft automatically, approves an order, or modifies stock. If labels conflict, suggestions pause automatically until the conflicting example is removed (**উদাহরণ সরান**).

![Learning notebook showing taught phrase duita blu khata plz awaiting a second matching example](BanglaDesk-Learning.jpg)

---

### Step 7 — Owner Balances & Reconciliation (`BanglaDesk-Balances.jpg`)

The **ব্যবসার চিত্র** tab (available in browser mode and to the `owner` role in server mode) provides:
- Date range filtering by **order creation date in `Asia/Dhaka` timezone** (voided orders excluded).
- Live totals: **মোট অর্ডার মূল্য (`৳145`)**, **মোট জমা (`৳50`)**, **বাকি (`৳95`)**, and **সক্রিয় অর্ডার (`1`)**.
- Delivery status progress bars (`অনুমোদিত`, `পাঠানো হয়েছে`, `ডেলিভারি হয়েছে`, plus cancelled count).
- Top **6 unpaid orders** sorted by highest outstanding balance.
- **Current low-stock alerts** (`≤ 5` units on hand).
- **Arithmetic reconciliation check** flagging any mismatched totals (`গরমিল`) or legacy receipts lacking line-level items.
- **Privacy-safe CSV export (`BanglaDesk-balances.csv`)** — excludes customer names, phone numbers, and addresses.

![Owner balances dashboard showing 145 BDT total order value, 50 BDT paid, 95 BDT due, delivery status, and reconciliation check](BanglaDesk-Balances.jpg)

---

## Five-Minute Quick Start (বাংলা)

1. সরাসরি ব্যবহারের জন্য `BanglaDesk.html` রাখুন। সোর্স কোড থেকে চালালে প্রথমে `node build.cjs` চালান।
2. Chrome বা Edge-এ `BanglaDesk.html` খুলুন। **▷ নমুনা চালান** চাপুন। তিনটি বার্তা পড়ুন (`আমাকে ২টা নীল খাতা দিন।`, `Na, 1ta din.`, `Actually red colour hobe.`)। ফলাফল হবে **১টি লাল খাতা, মোট ৳৮০**।
3. **＋ পণ্য** থেকে ১টি কালো কলম যোগ করুন। মোট হবে **৳৯৫**।
4. **ক্রেতা ও ডেলিভারি** থেকে নাম, মোবাইল (ঐচ্ছিক), ঠিকানা (ঐচ্ছিক), ডেলিভারি **৳৬০** ও ছাড় **৳১০** দিন। মোট হবে **৳১৪৫**।
5. **✓ অনুমোদন দিন** চাপার আগে মূল বার্তা, পরিমাণ, রং ও মূল্য মিলিয়ে নিন। অনুমোদন করলে মজুত কমবে (বাস্তব মজুতে নমুনা অনুমোদন করবেন না)।
6. **অর্ডার** ট্যাব থেকে পেমেন্ট (এ পর্যন্ত **মোট জমা** লিখুন, সর্বশেষ কিস্তি নয়), রসিদ প্রিন্ট, পাঠানো ও ডেলিভারি অবস্থা আপডেট করুন।
7. **মজুত** থেকে নতুন পণ্য ও দাম যোগ করুন। প্রতিটি নতুন পণ্যের জন্য একটি এক-শব্দের ইংরেজি সংকেত দিন (যেমন ছাতার জন্য `umbrella`)।

---

## Choose a Mode

| Capability | Standalone HTML (`BanglaDesk.html`) | Preview Server (`npm run dev`, no password) | Local Server (`BD_PASSWORD` set) |
| --- | --- | --- | --- |
| Launch | Open file directly in browser | `npm run dev` on port `3000` (`0.0.0.0`) | Set `BD_PASSWORD` & run `node server.cjs` |
| URL detection | `file://` → offline mode | `/` redirects `302` → `/BanglaDesk.html` → offline mode | `/` → authenticated server mode |
| Data storage | Browser `localStorage` key `bd.v1` | Browser `localStorage` key `bd.v1` | SQLite file (`desk.sqlite` or `BD_DB`) |
| Identity & roles | Single user (no login) | Single user (no login) | `owner` + optional `seller` / `viewer` |
| Audit log | Order payment/stage/void history only | Same | Same + transactional `audit` table (last 500 events) |
| Concurrency | Single tab recommended | Single tab recommended | Optimistic revision check (`409` on conflict) |
| Backups | Manual order JSON/CSV exports | Manual order JSON/CSV exports | Verified SQLite `backup.cjs` copy & restore |
| Network binding | None | Preview host (`0.0.0.0:3000`) | Loopback only (`127.0.0.1:8787` by default) |

> **Important:** Browser storage (`localStorage`) depends on the browser, profile, and file location. Moving/renaming the file, clearing site data, or using incognito mode can erase records. Never rely on browser mode for irreplaceable store records.

---

## Installation & Startup

### Requirements

- **Node.js 22+** (uses native `node:module` `stripTypeScriptTypes` and `node:sqlite` `DatabaseSync`; originally developed on Node.js 24).
- **Zero runtime npm dependencies.** `typescript` (`6.0.3`) is the only `devDependency` and is only required for `npm run typecheck` / `npm run verify`.

> Note: Node.js may print an `ExperimentalWarning` for `stripTypeScriptTypes` or `SQLite`. This is expected on Node 22/24.

### Preview / Browser Mode (`npm run dev`)

```bash
node build.cjs      # Generates BanglaDesk.html, server.cjs, backup.cjs, src/engine.js, src/insights.js, data/intents.json
npm run dev         # Builds and starts preview server on http://0.0.0.0:3000/ (redirects to /BanglaDesk.html)
```

When `BD_PASSWORD` is unset, `server.cjs` starts a safe preview server that serves `/BanglaDesk.html` (with SHA-256 CSP script hashes) and the 10 allowed `BanglaDesk-*.jpg` images without requiring a login or hardcoding any credentials.

### Authenticated Local Server Mode (SQLite + RBAC)

**PowerShell 7 (Windows):**

```powershell
node --version
node build.cjs
node --test "tests/*.test.cjs"
node tests/replay.cjs
$env:BD_PASSWORD = Read-Host "Owner password (12 or more characters)" -MaskInput
node server.cjs
```

**Bash (Linux / macOS):**

```bash
node --version
node build.cjs
node --test "tests/*.test.cjs"
node tests/replay.cjs
read -s -p "Owner password (12+ chars): " BD_PASSWORD && echo
export BD_PASSWORD
node server.cjs
```

Open **`http://127.0.0.1:8787/`**, enter username **`owner`**, and supply the password you entered. Click **লগআউট** before leaving the workstation, stop with `Ctrl+C`, and clear env variables afterward (`Remove-Item Env:BD_PASSWORD, Env:BD_TEAM, Env:BD_DB` in PowerShell or `unset BD_PASSWORD BD_TEAM BD_DB` in Bash).

#### Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `BD_PASSWORD` | Required for server mode | Owner password (at least 12 characters after trimming). If unset, `server.cjs` starts preview mode serving `BanglaDesk.html`. |
| `BD_TEAM` | `{}` | JSON object defining optional staff accounts (`seller` or `viewer`). |
| `BD_DB` | `desk.sqlite` | SQLite database file path (prefer an absolute path outside the source tree). |
| `PORT` | `8787` (server) / `3000` (preview) | HTTP listening port. |
| `BD_HOST` | `127.0.0.1` | Bind address for authenticated mode (keep loopback for local pilot use). |

### Optional Staff Accounts & Permission Matrix

Stop the server before updating `BD_TEAM`. Usernames must match `/^[a-z0-9_-]{2,40}$/` (`owner` is reserved). Passwords must be unique and at least 12 characters. Sessions last 8 hours and are cleared on server restart.

**PowerShell example:**

```powershell
$team = @{
  sales01 = @{ role = "seller"; password = (Read-Host "Seller password" -MaskInput) }
  review01 = @{ role = "viewer"; password = (Read-Host "Viewer password" -MaskInput) }
}
$env:BD_TEAM = $team | ConvertTo-Json -Compress
Remove-Variable team
node server.cjs
```

| Operation | Owner | Seller | Viewer |
| --- | :---: | :---: | :---: |
| Read full shop data, print receipt, export CSV/JSON | Yes | Yes | Yes |
| Add customer, edit draft, add/remove basket lines, save details | Yes | Yes | No |
| Approve order, record payments, advance delivery stage | Yes | Yes | No |
| Cancel open draft | Yes | Yes | No |
| Add products, update prices, adjust stock | Yes | No | No |
| Void eligible (unpaid, unshipped) approved order | Yes | No | No |
| Teach & withdraw learning examples (`শেখার খাতা`) | Yes | No | No |
| Open owner balances dashboard (`ব্যবসার চিত্র`) | Yes | No | No |
| View action audit log (`ইতিহাস`, newest 500 events) | Yes | No | No |

> Viewers retain shop-wide read access including customer details and exports. Only grant access to trusted staff.

---

## Default Catalogue, Colours & Language Rules

The initial demo database seeds **25 units** of each of the 10 default products across a shared stock pool per product:

| Index (`p`) | Product (বাংলা) | Default Price (`৳`) | Recognised Aliases |
| :---: | --- | :---: | --- |
| `0` | খাতা | `80` | `khata`, `notebook`, `খাতা` |
| `1` | কলম | `15` | `কলম`, `kolom`, `pen` |
| `2` | পেন্সিল | `10` | `পেন্সিল`, `পেনসিল`, `pencil` |
| `3` | ব্যাগ | `750` | `ব্যাগ`, `bag`, `backpack` |
| `4` | শার্ট | `550` | `শার্ট`, `shirt` |
| `5` | মগ | `180` | `মগ`, `mug` |
| `6` | বোতল | `240` | `বোতল`, `bottle` |
| `7` | ফাইল | `50` | `file`, `ফাইল` |
| `8` | ডায়েরি | `220` | `ডায়েরি`, `ডায়েরি`, `diary` |
| `9` | ক্যাপ | `190` | `cap`, `ক্যাপ` |

**Supported Colours (`c`):**

| Index (`c`) | Display | Recognised Aliases |
| :---: | --- | --- |
| `0` | লাল | `red`, `lal`, `laal` |
| `1` | নীল | `blue`, `nil`, `neel` |
| `2` | কালো | `black`, `kalo` |
| `3` | সাদা | `white`, `sada` |
| `4` | সবুজ | `green`, `sobuj` |

**Supported Numbers:** Bengali digits (`০–৯`), ASCII digits (`0–9`), number words (`এক`/`one`/`ek` through `দশ`/`ten`/`dosh`), and common counters (`টি`, `টা`, `খানা`, `ta`, `ti`, `pcs`, `pc`).

---

## Daily Operations & Business Rules

### Inbox & Mixed-Language Parsing
- Each conversation thread holds **one draft**. Start a new thread for a new order.
- A **multinomial naive Bayes classifier** (trained from `training` in `src/engine.ts` and exported to `data/intents.json`) hints at intent (`order`, `edit`, `query`, `cancel`), while **explicit deterministic rules** govern every state change.
- Missing fields carry over from earlier messages in the same thread — always verify carried-over fields when products change.
- **Ambiguous / unsafe messages trigger manual review (`review = true`)**, including:
  - Multiple products, colours, or quantities in one message
  - Unknown words or unsupported colours
  - Negations (`না`, `na`, `not`, `নয়`)
  - Currency/price values (`৳`, `tk`, `taka`, `টাকা`) without a price question
  - Questions (`?`, `？`) other than clear price/stock enquiries
  - Fractional, negative, or out-of-range quantities
- Unambiguous cancellations (`cancel`, `cancel order`, `batil`, `বাতিল`, `বাদ দিন`, `লাগবে না`) close an open draft without affecting stock.
- Price/stock enquiries (`দাম কত`, `price?`, `available?`, `stock`) reply with price and current stock **without modifying the draft**.
- To clear a review flag, verify the message, set all primary fields (`product`, `colour`, `quantity`), and click **খসড়া সংরক্ষণ**.

### Inventory, Baskets & Checkout Limits
- **Stock range:** `0` to `999,999` whole units per product (shared across all colours). Low-stock indicator appears at `≤ 5` units.
- **Unit price range:** `1` to `999,999` whole BDT.
- **Quantity per line:** `1` to `999` whole units.
- **Basket size:** `1` primary line + up to `24` additional lines (`25` lines total).
- **Discount cap:** `0` up to merchandise subtotal (never negative, never exceeds subtotal). No tax engine.
- **Formula:** `Total = Σ(qty × unitPrice) + deliveryFee − discount`.
- **Optional mobile validation:** Accepts Bangladesh mobile format beginning with `01[3-9]` + 8 digits (optional `+88` / `88` prefix). Bengali digits, spaces, and hyphens are normalised. Format check only.
- **Custom product alias rules:** Single word, `2–30` ASCII letters (`/^[a-z]{2,30}$/`), unique and non-conflicting with existing aliases, colours, numbers, or reserved keywords.

### Order Lifecycle, Payments, Receipts & Voids
- Order IDs start at **`BD-1001`**.
- Search filters by customer name/code, phone, product, or order number (`BD-xxxx`). Status filter supports: `অনুমোদিত`, `পাঠানো হয়েছে`, `ডেলিভারি হয়েছে`, `বাতিল`, and `বাকি আছে`.
- **Cumulative payment:** Must be an integer from `0` to `order.total`. Each change is appended to `order.history`. Bookkeeping only — reconcile with your actual bank/MFS channel.
- **Fulfillment:** One-way transitions: `অনুমোদিত (0)` → `পাঠানো হয়েছে (1)` → `ডেলিভারি হয়েছে (2)`. No automatic courier integration.
- **Voiding:** Only allowed for **unpaid (`paid === 0`), unshipped (`stage === 0`)** new-format orders containing `items`. Restores every line's stock exactly once, marks the order voided, cancels the source thread, and records the void in `order.history`.
- **CSV Export (`BanglaDesk-sales.csv`):** UTF-8 with BOM and spreadsheet formula-injection neutralization (prefixes leading `=`, `+`, `@`, `-` with `'`). Retains cancelled orders with status `বাতিল` — filter them out before summing sales manually.
- **JSON Export (`BanglaDesk-orders.json`):** Contains full order records including optional personal details. Store securely.

### Owner Balances & Reconciliation (`ব্যবসার চিত্র`)
- Uses `Asia/Dhaka` calendar date based on `order.created` (UTC midnight boundary handled accurately).
- Excludes voided orders from gross, paid, and due totals.
- Note: `paid` reflects the **current cumulative paid balance** of orders created inside the selected period, not cash-flow deposit dates.
- **Reconciliation check** verifies `Σ(item.qty × item.price) + fee − discount === total` and `0 <= paid <= total`.
- **Balance CSV (`BanglaDesk-balances.csv`)** intentionally omits customer names, phones, and addresses.

### Learning Notebook (`শেখার খাতা`)
- Only **standalone, first-message, single-line** drafts that failed parsing (`intent === 'review'`) and were manually corrected and saved are eligible.
- Automatically excludes messages containing:
  - Fewer than 3 or more than 9 words, or > 80 characters, or > 2 digits (blocks phone numbers)
  - Non-alphanumeric punctuation (emails, URLs, symbols)
  - Reserved/sensitive words (`cancel`, `phone`, `address`, `email`, `price`, `না`, `বাতিল`, `কত`, `দাম`, etc.)
  - Any phrase the built-in parser already accepts
- **2-vote consensus:** Two separate conversations must teach the exact same `(p, c, q)` for the same normalized phrase before a suggestion activates.
- **Conflict safety:** Any conflicting vote suspends suggestions immediately until withdrawn.
- **No stale lessons:** Editing a taught conversation to different values automatically drops its stale lesson.

---

## Backup, Recovery & Upgrades

Stop the server before recovery. Always back up to a **new** filename outside public folders (`backup.cjs` refuses to overwrite existing files).

```powershell
New-Item -ItemType Directory -Force backups | Out-Null
$stamp = Get-Date -Format yyyyMMdd-HHmmss
$copy = "backups/shop-$stamp.sqlite"
node backup.cjs backup desk.sqlite $copy
node backup.cjs verify $copy
node backup.cjs restore $copy recovered.sqlite
$env:BD_DB = (Resolve-Path recovered.sqlite).Path
node server.cjs
```

What `backup.cjs` checks:
- Runs `PRAGMA integrity_check` (`'ok'`).
- Confirms `desk` row `id=1` parses as valid JSON with matching `rev` and array fields (`threads`, `stock`, `orders`).
- Uses SQLite `VACUUM INTO` for a clean, consistent snapshot.

> JSON and CSV exports are **not** full database backups. Keep encrypted off-device copies and periodically rehearse restoring into a fresh filename.

**Upgrading from earlier snapshots:** Keep existing product catalogue order intact because draft references use zero-based numeric indices. Legacy orders without `items` remain readable and printable but cannot be automatically voided.

---

## Architecture, Project Structure & File Map

```text
BanglaDesk-AI/
├── src/
│   ├── contracts.ts          # Shared TypeScript interfaces & action/state contracts
│   ├── engine.ts             # Parser, naive Bayes classifier, validation, learning & transitions
│   ├── insights.ts           # Dhaka-timezone reconciliation & balance CSV generator
│   ├── reports.ts            # Sales CSV export (formula-safe), audit viewer & role gating
│   ├── sales.ts              # Dialog forms, multi-item basket, payment, invoice printing, search
│   ├── ui.ts                 # App shell, navigation, login, inbox, inventory & Bengali guide
│   ├── events.ts             # Centralized delegated click/submit/input handlers (no inline JS)
│   └── index.html            # Responsive UI shell, print styles & CSP placeholder
├── data/
│   ├── conversations.json    # 100 synthetic bilingual replay cases (25 × 4 directions)
│   └── intents.json          # Classifier training fixture generated by build.cjs
├── tests/
│   ├── desk.test.cjs         # Parser, corrections, cancellation, review & stock limits
│   ├── sales.test.cjs        # Mixed baskets, discounts, phones, payments, voids & custom products
│   ├── learning.test.cjs     # Teaching consensus, conflict pause, withdrawal & RBAC HTTP checks
│   ├── insights.test.cjs     # Dhaka date filter, balance CSV privacy, voids & mismatch checks
│   ├── operations.test.cjs   # Roles, audit log, 8 KiB limit, throttling & backup/restore
│   ├── safety.test.cjs       # Release inventory, secret guard, CSP hashes & security headers
│   ├── ui.test.cjs           # Simulated DOM execution, XSS escaping, concurrency & persistence
│   └── replay.cjs            # 4-direction bilingual benchmark harness vs. last-number baseline
├── .github/workflows/
│   └── test.yml              # GitHub Actions matrix (ubuntu-latest, windows-latest)
├── build.cjs                 # Strips TS, bundles BanglaDesk.html + SHA-256 CSP hashes, writes .cjs/.js
├── server.ts                 # Loopback HTTP server, auth, RBAC, SQLite tx + preview mode fallback
├── backup.ts                 # SQLite backup, integrity verification & restore utility
├── release.cjs               # Release allowlist & credential pattern checker (--prepare / --tracked)
├── package.json              # Scripts (dev, build, typecheck, start, test, verify) & TS devDep
├── tsconfig.json             # Strict TypeScript config (ES2022, noEmit)
├── BanglaDesk-*.jpg (10)     # Walkthrough screenshots embedded in this README
├── Software-Map.md           # Mermaid diagrams for screens, order lifecycle, runtime & trust boundaries
├── SECURITY.md               # Threat model, release checklist & incident response procedure
├── Pilot-Checklist.md        # 7-minute buyer demo script & 2-week shop pilot evaluation plan
├── Learning-Prompt.md        # Iterative evaluation guide for extending the learning notebook
├── LICENSE                   # Apache License 2.0
└── README.md                 # This documentation
```

**Build pipeline (`node build.cjs`):**
1. Strips TypeScript types from `src/engine.ts`, `src/reports.ts`, `src/sales.ts`, `src/insights.ts`, `src/events.ts`, `src/ui.ts`, `server.ts`, and `backup.ts`.
2. Computes SHA-256 hashes of the two inline `<script>` blocks (`engine` and `browser`).
3. Injects scripts and CSP hashes into `BanglaDesk.html` (fails if any inline `on*=` handler exists).
4. Writes `src/engine.js`, `src/insights.js`, `server.cjs`, `backup.cjs`, and regenerates `data/intents.json`.

> **Generated files (`.gitignore`):** `src/*.js`, `server.cjs`, `backup.cjs`, `BanglaDesk.html`, `GitHub-Ready/`, `*.sqlite*`, `*.csv`, `BanglaDesk-*.json`, and `.env*` are ignored by Git. Always edit the `.ts` / `src/index.html` sources and re-run `node build.cjs`.

---

## HTTP API & Action Payload Reference

In authenticated server mode, all requests must match the loopback host (`127.0.0.1:<port>`). `POST` requests require `Content-Type: application/json`, a matching `Origin` header, and a maximum body size of **8,192 bytes**.

| Method & Path | Auth | Request / Response |
| --- | --- | --- |
| `GET /` | Public | Serves `BanglaDesk.html` with CSP & security headers |
| `POST /login` | Public | `{ "user": "owner", "password": "..." }` → returns snapshot + `HttpOnly; SameSite=Strict` cookie (rate-limited: 10 failures/min) |
| `GET /state` | Session | Returns current shop snapshot, `user`, and `role` |
| `POST /action` | Session + Role | `{ "rev": <number>, "user": "<optional>", "a": <Action> }` → returns updated snapshot (`409` on stale `rev`) |
| `GET /audit` | Owner only | Returns newest 500 audit events (`rev`, `actor`, `action`, `target`, `created`) |
| `POST /logout` | Session | `{}` → invalidates session cookie |

### Supported Actions (`a.type`)

| Action `type` | Fields (besides `type`) | Role |
| --- | --- | --- |
| `new` | `name` | Owner, Seller |
| `message` | `i`, `msg` | Owner, Seller |
| `edit` | `i`, `p`, `c`, `q` | Owner, Seller |
| `addLine` | `i`, `p`, `c`, `q` | Owner, Seller |
| `removeLine` | `i`, `index` (within `more[]`) | Owner, Seller |
| `details` | `i`, `name?`, `phone?`, `address?`, `fee`, `discount` | Owner, Seller |
| `cancel` | `i` | Owner, Seller |
| `approve` | `i` | Owner, Seller |
| `payment` | `id`, `paid` (cumulative integer) | Owner, Seller |
| `ship` | `id` | Owner, Seller |
| `void` | `id` (unpaid & unshipped with `items`) | Owner |
| `stock` | `p`, `n` (absolute count) | Owner |
| `price` | `p`, `price` | Owner |
| `product` | `name`, `alias`, `price`, `n` | Owner |
| `teach` | `i` (manually saved standalone review draft) | Owner |
| `withdraw` | `i` | Owner |

`i`, `p`, `c`, and `id` are zero-based indices for thread, product, colour, and order.

---

## Testing, Replay Benchmark & Verification

```bash
npm run typecheck    # tsc --project tsconfig.json (strict mode)
npm test             # node build.cjs && node --test && node tests/replay.cjs
npm run verify       # Runs typecheck + full test + replay suite
node release.cjs     # Checks release manifest + 10 screenshot JPEGs
```

### Latest Verified Results

| Check | Result |
| --- | --- |
| TypeScript (`6.0.3`, strict) | **0 errors** |
| Unit, DOM, HTTP, learning, safety & insights tests (`node --test`) | **84 / 84 passed** (`0` failed) |
| Release check (`node release.cjs`) | **32 source files and 10 images checked** |
| README screenshot links | **10 / 10 linked**, `0` missing, `0` unreferenced |

**Synthetic Replay Benchmark (`node tests/replay.cjs` — 100 cases):**

| Language Direction | Cases | Exact Match | Quantity Match | Last-Number Baseline | Review | Stale Qty |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `BN → BN` | 25 | 25 | 25 | 21 | 0 | 0 |
| `BN → Latin` | 25 | 25 | 25 | 21 | 0 | 0 |
| `Latin → BN` | 25 | 25 | 25 | 21 | 0 | 0 |
| `Latin → Latin` | 25 | 25 | 25 | 21 | 0 | 0 |
| **Total** | **100** | **100** | **100** | **84** | **0** | **0** |

> These synthetic templates verify regression safety and do **not** estimate accuracy on unseen real-world customer messages. Run `node tests/replay.cjs path/to/held-out.json` with consented, anonymized data before tuning rules.

---

## Security, Privacy & Release Workflow

- **Server hardening:** Loopback host check, exact `Origin` check, `application/json` enforcement, 8 KiB body cap, HTTP request/header/keep-alive timeouts, 100-session cap, 8-hour `HttpOnly; SameSite=Strict` cookies, `timingSafeEqual` SHA-256 password verification, shared login rate-limiter (10 failures / 60s), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Resource-Policy: same-origin`, `Referrer-Policy: no-referrer`, and hash-locked CSP.
- **Data minimization:** The audit log excludes message bodies, passwords, and phone numbers. `BanglaDesk-balances.csv` excludes customer names, phones, and addresses.
- **Pre-publish checklist:** Run `node release.cjs --prepare` to copy only allowlisted source files and screenshot JPEGs into `GitHub-Ready/`, then run `node release.cjs --tracked` after staging in Git. Review every file manually — automated pattern checks cannot catch all secrets or history issues.

See [`SECURITY.md`](SECURITY.md) for full threat model, incident response, and GitHub Actions security guidance.

---

## Troubleshooting

| Symptom | Resolution |
| --- | --- |
| Cannot open the server site | Ensure the process is running and visit `http://127.0.0.1:8787/` (or preview URL `/BanglaDesk.html`). |
| Opens login screen instead of offline demo | Authenticated mode runs on `/` when `BD_PASSWORD` is set. Open `/BanglaDesk.html` (or unset `BD_PASSWORD` for preview mode) for the browser edition. |
| `node:sqlite` unavailable | Upgrade to Node.js 22+ (Node 24 recommended) and check `node --version`. |
| Server refuses to start | Confirm password is ≥ 12 characters after trimming, `BD_TEAM` JSON is valid, username matches `[a-z0-9_-]{2,40}`, and the port is free. |
| Empty store after restart | Verify working directory and `BD_DB` path before entering new orders. |
| `400 Bad Request` | Check phone format (`01[3-9]xxxxxxxx`), stock/qty/price ranges, discount ≤ subtotal, and alias uniqueness. |
| `401` / `429` | Sign in again, or wait 60 seconds after 10 failed login attempts. |
| `403 Forbidden` | Check user role permissions and exact `Host` / `Origin` headers. |
| `409 Conflict` | Another tab or user updated the shop revision (`rev`). Review the refreshed state and reapply. |
| `413 Payload Too Large` | Keep JSON requests under 8,192 bytes (messages ≤ 500 characters). |
| Approval button disabled | Save manual edits, clear review flags, fill product/colour/qty, verify stock across colours, and check discount ≤ subtotal. |
| `release.cjs` flags a file | Remove private/exported data or check `manifest` / `images` allowlists in `release.cjs`. |

---

## Enterprise Deployment Boundary

This release is designed for a **trusted single-shop local pilot**. Do **not** expose the loopback server directly to the public internet or forward its port. Before any public, multi-tenant, or commercial rollout:

1. Add managed identity, MFA, per-user provisioning/revocation, TLS, `Secure` cookies, and independent penetration testing.
2. Isolate shops per tenant and move from single-JSON-snapshot writes to indexed relational tables with schema migrations, pagination, idempotent writes, and per-variant stock reservations.
3. Implement customer consent, data retention/deletion workflows, encrypted storage and backups, and immutable audit storage.
4. Establish monitoring, alerting, incident ownership, disaster-recovery objectives (RPO/RTO), and load testing.
5. Integrate WhatsApp, Messenger, payment gateways, couriers, and external LLM providers strictly through approved accounts with verified webhooks, idempotency, reconciliation, and human approval.
6. Pilot with independently collected, anonymized customer messages and record seller sign-off metrics using [`Pilot-Checklist.md`](Pilot-Checklist.md).

---

## Supporting Documentation & License

| File | Description |
| --- | --- |
| [`Software-Map.md`](Software-Map.md) | Mermaid diagrams for screen navigation, order lifecycle, runtime storage, RBAC matrix, and trust boundaries |
| [`SECURITY.md`](SECURITY.md) | Security controls, release preparation procedure, incident recovery, and hosting requirements |
| [`Pilot-Checklist.md`](Pilot-Checklist.md) | 7-minute live demo script and 2-week shop pilot evaluation scorecard |
| [`Learning-Prompt.md`](Learning-Prompt.md) | Iterative engineering & acceptance criteria for the owner-supervised learning loop |
| [`LICENSE`](LICENSE) | Apache License, Version 2.0 |
