# BanglaDesk AI • Business pilot and buyer demonstration

## Product scope

For a Bengali-speaking sales team that receives orders as chat messages, BanglaDesk turns pasted messages into editable drafts. Staff confirm quantities and prices before reducing stock. Owners can check delivery status and outstanding balances on one computer. A live integration, public SaaS, automated transaction or compliance certification is outside this release.

## A seven-minute demonstration

| Time | Demonstrate | Expected evidence |
| --- | --- | --- |
| 0–1 min | Start a disposable shop and sign in as owner | Owner controls and an empty order list |
| 1–2 min | Run the notebook sample | Two blue notebooks become one red notebook at ৳80 |
| 2–3 min | Add one black pen, ৳60 delivery and ৳10 discount | Merchandise ৳95, final total ৳145 |
| 3–4 min | Approve once and record ৳50 cumulative paid | Stock decreases by one per product, outstanding ৳95 |
| 4–5 min | Open ব্যবসার চিত্র and select today's date in Dhaka | One order, total ৳145, paid ৳50, due ৳95 |
| 5–6 min | Download the balance CSV and inspect audit history | No customer names, phones or addresses in that CSV. Audit shows actor and revision |
| 6–7 min | Sign out and switch to a viewer | Read access, disabled edits and no owner audit controls |

Use a fresh database. Sample approvals affect inventory. The separate full order export does include customer details.

## দুই সপ্তাহের পরীক্ষামূলক ব্যবহার

প্রথম দুই দিন বর্তমান পদ্ধতিতে অর্ডার লিখতে কত সময় লাগে ও কত ভুল হয় তা মাপুন। এরপর ব্যক্তিগত তথ্য বাদ দিয়ে একই ধরনের বার্তা দিয়ে দুই পদ্ধতির তুলনা করুন। প্রতিদিন দোকান বন্ধের আগে রসিদ, মজুত, বাকি ও জমা মিলিয়ে নিন। ভুল হলে অর্ডার নম্বর ও ত্রুটির ধরন লিখুন। ক্রেতার আসল বার্তা প্রকাশ করবেন না।

| Measure | Baseline | Pilot | Decision rule |
| --- | --- | --- | --- |
| Median seconds per reviewed order | Record | Record | Agree target with buyer before starting |
| Wrong product, quantity or colour after approval | Count | Count | Investigate every occurrence |
| Duplicate approvals or unexplained stock changes | Count | Count | Stop on any unexplained difference |
| End-of-day unreconciled BDT | Record | Record | Resolve before next day |
| Restore drill and role checks | Record | Record | Both must pass |
| Manual review rate across language groups | Record | Record | Review difficult cases with staff |

## Commercial decision

Agree the pilot owner, support hours, pilot fee, data handling, deletion schedule, end date and acceptance criteria in writing. Price from verified time savings, support costs and buyer feedback. No measured ROI, customer count, service-level guarantee or independent language accuracy is claimed. For an enterprise procurement review, provide the software map, security guide, recovery evidence and a list of unresolved requirements. Do not promise public hosting or integrations until separately delivered and tested.
