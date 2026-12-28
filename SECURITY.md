# BanglaDesk AI 3 • Security and release guide

## Scope

This is a loopback application for one trusted shop. The server binds to 127.0.0.1. Keep the application off public networks and do not tunnel or forward the port. The standalone file is for demonstrations on a trusted browser profile. It has no authentication. Never host a real shop database on GitHub Pages or a static file service.

## Controls included

- The server checks the host and Origin, rejects unsupported request formats, limits JSON requests to 8 KiB and limits HTTP request durations. It uses in-memory eight-hour sessions, HttpOnly SameSite=Strict cookies and server-side role checks. Session count is capped at 100. Login throttling is shared across the process. Restarting ends all sessions.
- The browser passes its current user on changes. The server rejects a mismatch after an account switch. Authorisation always uses the server session. Several tabs using the same profile share a cookie. Sign out, close old tabs and use separate profiles for separate staff.
- Script hashes are computed at build time. Inline event attributes are disabled. The server also blocks framing and restricts network connections to the same origin. Inline CSS is still used. Local files do not receive HTTP headers.
- The server recalculates order totals, validates stock, uses revision checks and commits successful mutations with audit rows. Audit history can be changed by a database administrator. It does not record reads or failed logins.
- Lesson saving requires the owner in server mode. Never teach from personal or confidential content. Automated filters cannot detect every personal detail. Withdrawing a label leaves the original conversation in storage.

## Before publishing source

1. Work from a clean folder. Run node release.cjs --prepare. This creates a new GitHub-Ready directory and refuses to overwrite an existing one. It copies only listed source files, synthetic examples and documentation. Review every included file, especially the dataset, tests, CI workflow and documentation.
2. In the prepared folder, initialise a new private repository if needed. Review the staged file list and the diff. Run node release.cjs --tracked after staging. This checks file names and a short list of common credential patterns. It cannot verify your repository history or detect all secrets. Never stage backups, local accounts, orders, browser exports, screenshots of customer data or live credentials.
3. Enable available GitHub secret scanning, push protection, required reviews, restricted workflow edits and protected branches in your repository. Require successful checks before merge. Use private vulnerability reporting. Do not put a deployment secret in a pull request workflow.
4. The workflow requests read-only contents permission, disables persisted checkout credentials and pins the checkout and Node setup actions. Review upstream changes before updating pins. TypeScript is a pinned development dependency. The build and server have no runtime package dependencies.
5. Review the actual remote configuration and deployment separately. No repository settings, cloud permissions or external integrations are changed by these files.

## Incident and recovery procedure

Stop the server, restrict access, note the time and affected accounts, and preserve a private copy of the database and logs. Revoke exposed credentials at their issuer, rotate local passwords and invalidate sessions. Check the last verified backup and restore into a new filename. Compare the revision, stock, open balances and recent receipts before resuming. Follow the shop's incident policy for notifications. Use a private channel for vulnerability reports and include only fictional examples.

## Remaining requirements for external hosting

Use a dedicated deployment design with TLS, Secure cookies, managed identity and MFA, tenant and record isolation, scoped export permissions, encrypted storage and backups, protected audit retention, monitored rate limits, restore drills, independent review and load testing. Local environment secrets, shop-wide read permission and full-snapshot writes make the current design unsuitable for untrusted multi-tenant hosting. Database holders can access the entire shop regardless of application passwords.

## References

- [GitHub secure use of Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [GitHub push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection)
- [OWASP Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)

