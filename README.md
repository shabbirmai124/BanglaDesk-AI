# BanglaDesk AI 3.0

**বাংলা, Banglish ও English বার্তা থেকে অর্ডার তৈরির স্থানীয় ওয়েব অ্যাপ।** একজন বিক্রেতা সরাসরি HTML ফাইল ব্যবহার করতে পারেন। একই দোকানে পৃথক ব্যবহারকারী, কাজের ইতিহাস ও ব্যাকআপ দরকার হলে Node.js সার্ভার ব্যবহার করুন।

This package runs a single shop on a trusted workstation. It includes a self-contained website, local HTTP server, SQLite store, role checks, audit history, backup utility and regression tests. It has no runtime npm dependencies, network AI calls, telemetry or default production password. The browser-only edition and server edition store data separately.

## Version 3 release guide

**Quick demo** — Open the prebuilt BanglaDesk.html and select নমুনা চালান. A source-only checkout omits generated files. Run node build.cjs with Node.js 24 before opening the HTML or starting the server.

**Source of truth** — Edit the TypeScript files and src/index.html. The build regenerates the executable CommonJS backend, order engine, reporting module and standalone HTML. Earlier JavaScript UI sources are obsolete and excluded from the release inventory. The shared strict TypeScript project defines shop, session, receipt, label and action contracts. Node built-in calls and dynamically generated forms still have loosely typed boundaries. Runtime validation and tests remain necessary.

**Verification** — For the optional compiler check, install the pinned TypeScript development dependency with npm install --ignore-scripts and run npm run verify. Offline checks with Node 24 use node build.cjs, node --test "tests/*.test.cjs" and node tests/replay.cjs. Node may print an experimental warning for stripTypeScriptTypes. The standalone build does not require npm packages. For repeatable checks use the same Node 24 release.

**Before sharing code** — Read SECURITY.md, then run node release.cjs --prepare from the source root once. It creates GitHub-Ready with only reviewed file categories. It never publishes or overwrites an existing directory. Run tests in that folder and inspect the files manually before sharing them. The tracked check also requires a Git repository. See Software-Map.md for the component diagrams and Pilot-Checklist.md for a two-week evaluation plan.

### মালিকের প্রতিবেদন ও শেখার খাতা

ব্যবসার চিত্র থেকে শুরুর তারিখ ও শেষের তারিখ বেছে হিসাব দেখুন। ঢাকা সময়ে অর্ডার তৈরির দিন ধরে হিসাব হয়। জমার অঙ্ক বর্তমান মোট জমা। এটি ওই সময়ে ব্যাংকে জমা পড়া টাকার হিসাব নয়। কম মজুত অংশ সব সময় বর্তমান মজুত দেখায়। ব্যালেন্স CSV-তে নাম, ফোন ও ঠিকানা রাখা হয় না। অর্ডারের পূর্ণ JSON ফাইলে ব্যক্তিগত তথ্য থাকতে পারে।

শেখার খাতায় কেবল পরিচয়বিহীন অর্ডারের উদাহরণ রাখুন। অপরিচিত বার্তার প্রথম পণ্য, রং ও পরিমাণ যাচাই করে খসড়া সংরক্ষণ করুন। উদাহরণ শেখান চাপুন। দুটি আলাদা কথোপকথনে একই বার্তার একই সংশোধন দিলে পরের বার পরামর্শ আসবে। অমিল থাকলে পরামর্শ বন্ধ থাকে। প্রয়োজনে উদাহরণ সরিয়ে দিন। অনুমোদন আলাদাভাবে দিতে হয়।

## 1. পাঁচ মিনিটে শুরু

1. সরাসরি ব্যবহারের জন্য BanglaDesk.html রাখুন। সোর্স কোড থেকে চালালে নির্ধারিত ফোল্ডার বিন্যাস রেখে প্রথমে node build.cjs চালান।
2. BanglaDesk.html Chrome বা Edge-এ খুলুন। **নমুনা চালান** চাপুন। ক্রেতার তিনটি বার্তা পড়ুন। প্রথমে ২টি নীল খাতা, পরে ১টি এবং শেষে লাল রং হবে। ফল ১টি লাল খাতা, মোট ৳৮০।
3. **＋ পণ্য** থেকে ১টি কালো কলম যোগ করুন। মোট ৳৯৫ হবে। বার্তায় পরবর্তী সংশোধন শুধু প্রথম পণ্য বদলাবে। অতিরিক্ত পণ্য বদলাতে সরিয়ে আবার যোগ করুন।
4. **ক্রেতা ও ডেলিভারি** থেকে নাম, মোবাইল, ঠিকানা, ডেলিভারি খরচ ও ছাড় দিন। ফোন ও ঠিকানা ঐচ্ছিক। ডেলিভারি ৳৬০ ও ছাড় ৳১০ দিলে মোট হবে ৳১৪৫।
5. **অনুমোদন দিন** চাপার আগে মূল বার্তা, পরিমাণ, রং ও মূল্য মিলিয়ে নিন। অনুমোদন করলে মজুত কমবে। নমুনাও একই নিয়মে চলে। বাস্তব মজুতে নমুনা অনুমোদন করবেন না।
6. **অর্ডার** থেকে পেমেন্ট, রসিদ, পাঠানো ও ডেলিভারি সম্পন্ন হওয়ার তথ্য রাখুন। **পেমেন্ট** ঘরে সর্বশেষ কিস্তির পরিবর্তে এ পর্যন্ত মোট জমা লিখুন। ৳৫০ জমার পরে আরও ৳২০ পেলে ঘরে ৳৭০ লিখবেন। টাকা আদায় ও ফেরত দেওয়া দোকানের নিজস্ব মাধ্যমে করতে হবে।
7. **মজুত** থেকে নতুন পণ্য ও দাম যোগ করুন। একটি ইংরেজি সংকেত লিখুন, যেমন ছাতার জন্য umbrella। একাধিক শব্দের নাম হলে বার্তায় সংকেত ব্যবহার করুন। প্রতিটি নতুন পণ্যের বাংলা ও ইংরেজি উদাহরণ যাচাই করুন।

## 2. Choose a mode

| Capability | File mode | Local server |
| --- | --- | --- |
| Launch | Open BanglaDesk.html | Node.js 24, instructions below |
| Data | Browser localStorage key bd.v1 | SQLite file in working directory |
| Identity | Anyone with browser access | Owner and optional named staff |
| History | Order payments, shipping, cancellation | Same plus transactional action log |
| Concurrent changes | Use one tab | Optimistic revision checks |
| Recovery | Order exports only | Verified SQLite backup and restore |
| Network | No server required | 127.0.0.1 only |

Browser storage depends on the browser, profile and file location. Moving or renaming the HTML, clearing site data or using private mode can make records unavailable. Keep existing files in place during upgrades. Never use browser mode for an irreplaceable store record. Opening the website from an unrelated static host at its root will try to connect to the server API. Use the file or the bundled server.

## 3. Server installation and daily startup

Use Node.js 24, including node:sqlite. Open PowerShell 7 in the source project root. No npm install is needed.

~~~powershell
node --version
node build.cjs
node --test "tests/*.test.cjs"
node tests/replay.cjs
$env:BD_PASSWORD = Read-Host "Owner password (12 or more characters)" -MaskInput
node server.cjs
~~~

Open **http://127.0.0.1:8787/** in the same computer's browser. Enter owner as username and the password you supplied. Keep the terminal running. Click লগআউট before leaving the workstation. Stop with Ctrl+C. Then remove the environment variables if the terminal remains open.

~~~powershell
Remove-Item Env:BD_PASSWORD, Env:BD_TEAM, Env:BD_DB -ErrorAction SilentlyContinue
~~~

The password is supplied at every server start. It is not stored in the shop database. An operator who can start their own server with your database can choose a new password. Restrict OS access to the files. Use a dedicated non-administrator account and encrypted storage for customer data. Environment variables are readable by the process and potentially by privileged local users.

| Variable | Default | Usage |
| --- | --- | --- |
| BD_PASSWORD | Required | Owner secret, at least 12 characters after trimming |
| BD_TEAM | Empty object | JSON map of optional staff logins |
| BD_DB | desk.sqlite | File path, relative to the launch directory unless absolute |

Prefer an absolute database path outside the source tree. Create the parent directory first. The server creates a new empty shop if the path does not exist. Confirm the path and stock before entering orders.

### Optional staff accounts

Stop the server before changing accounts. Configure the team in the same PowerShell terminal used for startup. Use unique passwords. The following example prompts for both secrets.

~~~powershell
$team = @{
  sales01 = @{ role = "seller"; password = (Read-Host "Seller password" -MaskInput) }
  review01 = @{ role = "viewer"; password = (Read-Host "Viewer password" -MaskInput) }
}
$env:BD_TEAM = $team | ConvertTo-Json -Compress
Remove-Variable team
node server.cjs
~~~

Use lowercase letters, digits, underscores and hyphens for usernames, length 2–40. The name owner is reserved. Restarting invalidates all sessions. To revoke a user, remove their entry from BD_TEAM and restart. Sessions otherwise last eight hours. A shared browser profile uses the same cookie across tabs. Sign out before changing users.

| Operation | Owner | Seller | Viewer |
| --- | --- | --- | --- |
| Read full shop data, print, export | Yes | Yes | Yes |
| Add customer, edit draft, approve | Yes | Yes | No |
| Record payments, mark delivery | Yes | Yes | No |
| Change prices, products, stock | Yes | No | No |
| Void an eligible approved order | Yes | No | No |
| Teach and withdraw examples, open the owner dashboard | Yes | No | No |
| Read action history | Yes | No | No |

Viewers can read customer details and exports. Give access only to trusted staff. These are shop-wide roles, with no per-customer data isolation. The server checks permissions for every mutation.

## 4. Daily operations and business rules

### Inbox and interpretation

Each conversation holds one draft. Start a new conversation for a new order. Enter or paste one customer message at a time. The desk does not contact the customer. An example sequence is “আমাকে ২টা নীল খাতা দিন”, “Na, 1ta din” and “Actually red colour hobe”. Missing fields remain from previous messages. Confirm any carried-over fields, especially when the product changes.

The parser normalises Bengali digits, recognises selected words and applies explicit product, quantity and colour rules. A small multinomial naive Bayes model provides an intent hint. It does not have general language comprehension. Questions, unfamiliar terms, ambiguous quantities and negations can require manual review. A recognised, unambiguous cancellation such as cancel closes an open draft. To clear a review flag, verify the customer message, select all primary fields and save the draft manually. Save manual changes before switching views or sending another message.

### Inventory and checkout

- The initial demonstration inventory is 25 units for each of ten products. Replace sample counts and prices before actual use. The low-stock label appears at five units or fewer. Saving a count sets the absolute number on hand.
- Each colour of a product shares one stock pool. Each line requires one of five supported colours. A basket holds one primary and up to 24 additional lines. Each line permits 1–999 units. Do not rely on automatic multi-item extraction from one sentence.
- Prices range from 1 to 999,999 whole BDT. Stock may be zero through 999,999. A discount cannot exceed the merchandise subtotal. There is no tax engine. Total equals the sum of quantity times unit price, plus delivery, less discount.
- Approval checks the sum per product across colours and deducts all lines in one state change. Drafts do not reserve stock. An approved receipt keeps its original unit prices. Open drafts use current prices.
- Order numbers start at BD-1001. Search by name, phone, product or order number. The filter narrows the displayed cards. Summary totals and exports cover all records. Voids are excluded from active totals. CSV retains the original value and cancellation status. Filter cancelled rows out before summing CSV sales.
- Record cumulative payments between zero and the order total. Changes appear in order details. This is manual bookkeeping. Reconcile with the actual payment channel. Printing opens the browser print dialog. Choose Save as PDF for a local copy.
- Fulfilment moves from approved to shipped to delivered. There is no automatic courier tracking. A new-format unpaid order may be voided before shipment. A void restores every line once and retains the order record. There is no automatic refund, return processing or reversal of a completed delivery.
- The optional phone field accepts Bangladesh mobile numbers beginning with 01 followed by 3–9 and eight digits, with optional 88 or +88 prefix. Bengali digits, spaces and hyphens are normalised. This checks format only.

## 5. Backup, recovery and upgrades

Use a private backup destination with restricted access. Stop the application before recovery. The utility creates a separate SQLite snapshot, checks database integrity and checks the basic shape and revision. It refuses to overwrite an existing destination. Use a new name every time.

~~~powershell
New-Item -ItemType Directory -Force backups | Out-Null
$stamp = Get-Date -Format yyyyMMdd-HHmmss
$copy = "backups/shop-$stamp.sqlite"
node backup.cjs backup desk.sqlite $copy
node backup.cjs verify $copy
node backup.cjs restore $copy recovered.sqlite
$env:BD_DB = (Resolve-Path recovered.sqlite).Path
node server.cjs
~~~

Substitute your active BD_DB for desk.sqlite when using a custom path. Keep the original database unchanged until you have checked order counts, one recent receipt, payment totals, stock and audit records in the recovered copy. Continue launching with the correct absolute path. A JSON or CSV export is not a database backup. Keep protected off-device copies and periodically rehearse recovery.

Version 2 reads the earlier single-item snapshot and adds an audit table on startup. Historical actions are not reconstructed. Older orders do not contain line-level stock references and cannot be automatically voided. Back up before upgrading. Never run old and new servers against the same database. Preserve the original catalogue order because persisted draft fields use numeric indices.

## 6. Architecture and code map

| Location | Responsibility |
| --- | --- |
| src/index.html | HTML shell, responsive styles, invoice printing |
| src/engine.ts | Shared parser, classifier, validation and order transitions |
| src/ui.ts | Navigation, login, inbox, stock and Bengali help |
| src/sales.ts | Forms, basket, payment, invoice, sales filtering |
| src/reports.ts | CSV generation, audit display and role-aware controls |
| build.cjs | Embeds scripts into BanglaDesk.html and writes the intent fixture |
| src/contracts.ts, src/events.ts | Shared data contracts and named browser controls |
| src/insights.ts | Owner balance and inventory report |
| server.ts → server.cjs | Loopback HTTP, authentication, roles, SQL transactions |
| backup.ts → backup.cjs | SQLite copy, verification and recovery |
| data/intents.json | Classifier examples generated from the engine |
| data/conversations.json | Synthetic bilingual replay cases |
| tests/ | Unit, simulated DOM, local HTTP, recovery and replay checks |
| .github/workflows/test.yml | Windows and Linux validation workflow for GitHub Actions |

Edit source files, run node build.cjs, then restart the server. The server reads the HTML once at startup. The generated browser bundle and backend must use the same engine version. The app stores one JSON snapshot in desk, with a revision number. A writer submits the revision it read. The server computes the new state, updates only if the revision matches and appends an audit row in the same transaction. A conflict returns 409. Review the refreshed values before reapplying the change.

### HTTP contract

All requests use the exact loopback host. POST requires application/json and the matching Origin header. Use the session cookie returned at login. The maximum request body is 8,192 bytes. The site does not offer third-party API tokens.

| Method and path | Request and result |
| --- | --- |
| GET / | Application HTML |
| POST /login | user and password, returns state plus role and an HttpOnly session cookie |
| GET /state | Current shop snapshot, user and role |
| POST /action | JSON object with rev and a, returns the updated snapshot |
| GET /audit | Owner only, newest 500 changes |
| POST /logout | Empty JSON object, invalidates session |

Example request bodies for a fresh server. Execute in order only on a disposable test store. The second request changes stock.

~~~json
{"rev":0,"a":{"type":"message","i":0,"msg":"2 blue pens"}}
~~~

~~~json
{"rev":1,"a":{"type":"approve","i":0}}
~~~

| Action | Fields besides type |
| --- | --- |
| teach, withdraw | i, owner only |
| new | name |
| message | i, msg |
| edit, addLine | i, p, c, q |
| removeLine | i, index within additional lines |
| details | i, name, address, phone, fee, discount |
| cancel, approve | i |
| product | name, alias, price, n |
| stock, price | p and n or price |
| payment | id, paid |
| ship, void | id |

i, p, c and id are zero-based thread, product, colour and order indices. q is quantity. n is absolute stock. The audit log records successful changes with actor, time, action, revision and internal target index. It excludes message bodies and passwords. It is not an immutable log, and does not record login attempts or read access.

## 7. Testing and release checks

~~~powershell
node build.cjs
node --test "tests/*.test.cjs"
node tests/replay.cjs
~~~

The release was exercised on Windows using Node.js 24. The included CI workflow runs after you place the project in GitHub and enable Actions. Hosted CI has not been run here. The automated UI test executes the built scripts against a simulated DOM. Real browser checks separately verified sample correction, adding a pen, approving the basket, stock deductions, reload persistence, owner login, four audit events and logout. Printer hardware, independent mobile devices and real customer conversations were not tested.

| Suite | Examples |
| --- | --- |
| desk.test.cjs | Corrections, missing fields, cancellation, review, stock limits |
| sales.test.cjs | Mixed baskets, payment caps, duplicate void protection, custom products |
| ui.test.cjs | Script execution, escaping, concurrent approvals and SQLite restart |
| operations.test.cjs | Roles, audit, request size, login throttling and restore |
| replay.cjs | Four language directions, quantity baseline and exact field matching |

The benchmark contains 25 template scenarios in four language directions, yielding 100 cases. The development run matched all 100 expected final drafts. A last-number baseline got 84 quantities correct. These measurements do not estimate accuracy on independent customers. Compare quantity to quantity. The exact metric additionally checks product, colour, review flag and draft status. Use node tests/replay.cjs path/to/held-out.json with the same schema. Use node tests/replay.cjs --generate only to replace the synthetic fixture. Obtain consent, remove identifying data, separate sellers and templates before tuning, and have independent reviewers label corrections.

## 8. Troubleshooting

| Symptom | Action |
| --- | --- |
| Cannot open the site | Check the terminal is running and use http://127.0.0.1:8787/ exactly. |
| Node cannot load node:sqlite | Use Node.js 24 and verify the active executable with Get-Command node. |
| Server rejects startup | Check passwords, team JSON, database folder permissions and whether port 8787 is occupied. |
| Empty store after restart | Check the working directory and BD_DB before entering new orders. |
| 400 | Check phone format, quantity, stock, amount, conflicting aliases and action fields. |
| 401 or 429 | Sign in again, or wait for the one-minute login window after 10 failed attempts. |
| 403 | Check role and exact loopback origin. |
| 409 | Another writer changed the snapshot. Verify current state before retrying. |
| 413 | Reduce the request size. A message is limited to 500 characters. |
| Approval unavailable | Save edits, review unknown text, check stock across colours, check discount and fill every required field. |
| Data missing in file mode | Open the original file in the same profile. Browser storage cannot be recovered from order exports. |
| Failed write or unexpected server error | Stop further edits. Check disk capacity, file permissions and the latest verified backup. Preserve the original database. |

### Release evidence

The local release passed 84 Node tests, including six safety and four reporting cases. The 100 synthetic replay examples passed. TypeScript 6.0.3 reported zero diagnostics. The browser check recorded an ৳80 sample order, ৳30 cumulative payment and ৳50 outstanding, verified mobile navigation width and signed out. Physical mobile hardware, public hosting, independent penetration testing, load testing and hosted GitHub Actions remain unverified. The owner dashboard is a UI view. Trusted staff retain shop-wide read access and can independently calculate these values.

## 9. Enterprise deployment boundary

This build is intended for a local pilot. Keep it bound to loopback. Do not port-forward it or expose it as an internet service. The HTTP session is local, SQLite and exports are unencrypted at the application layer, login throttling is shared, and sessions are held in one process. Each mutation clones the full shop and returns the snapshot. Performance will decrease as history grows. Customer data is visible across authorised roles. There is no independent security assessment or service-level guarantee.

Before a public or multi-tenant rollout, plan and validate the following.

1. Introduce managed identity, MFA, individual account provisioning, revocation, TLS, secure cookies, a strict script policy and independent security testing.
2. Separate shops and restrict data access per role. Move large workloads to indexed relational tables with schema migrations, pagination, idempotent writes and per-variant stock reservations.
3. Establish consent, customer-data retention and deletion procedures, encrypted backups, access reviews and protected audit storage.
4. Define incident ownership, monitoring, alert thresholds, recovery objectives and tested disaster recovery. Load-test representative traffic and large histories.
5. Use approved provider accounts and sandbox testing for WhatsApp, Messenger, payment, courier and external language-model integrations. Implement verified webhooks, duplicate-event handling, reconciliation and human review before enabling real actions.
6. Pilot with independently collected messages, measure incorrect approvals and lost corrections, and obtain seller sign-off before relying on automation.

No customer messages are sent, money transferred, courier bookings created or public hosting configured by this package.

