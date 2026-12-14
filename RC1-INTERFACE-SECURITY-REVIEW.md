# OMNIS RC1 Interface and Security Review

Branch: fix/rc1-ui-and-worker-security

## Changes made

- Replaced the placeholder landing page with a responsive OMNIS interface.
- Added live API health display with explicit unavailable state.
- Added an account and project console using the existing local API routes.
- Added organization and project creation, asset registration, and Digital DNA snapshot controls.
- Kept RC1 limitations visible. The page does not present unverified systems as operational.
- Removed dependency on an absent hero image and implicit browser globals.
- Changed the Cloudflare Worker password storage to salted PBKDF2-SHA-256 with 310,000 iterations.
- Added password length, email, JSON body, project name, and criticality validation in the Worker.
- Added session expiry checks and session logout revocation in the Worker.
- Added HttpOnly, Secure, SameSite=Lax cookie authentication and CSRF/origin checks for cookie-authenticated POST requests in the Worker.
- Added organization ownership checks before Worker project creation.
- Removed the unsupported `staging: true` health claim. Worker environment is now reported as UNVERIFIED.
- Tightened local CSRF token verification to require an exact 64-character hexadecimal token.
- Made malformed cookies and malformed Origin headers fail safely rather than throwing.

## Important compatibility note

The previous Worker stored passwords as unsalted SHA-256 digests. The updated Worker deliberately does not accept those legacy hashes. Existing Worker accounts need a controlled password reset or re-registration before using the updated Worker authentication. Do not silently migrate old password digests.

The local Node server and Cloudflare Worker use different database schemas and runtime adapters. This branch does not claim that the two deployment targets are interchangeable.

## Verification status

Repository source was reviewed through GitHub. Changes were committed to this review branch only.

A local runtime test, browser rendering test, Worker D1 integration test, npm test run, npm audit run, deployment test, and external security audit have not been executed in this environment. Do not treat the prior RC1 test count as validation of these new changes.

## Review before merge

- Run `npm test` and `npm audit` in the project runtime.
- Run the Worker against a disposable Cloudflare D1 database.
- Test registration, login, cookie persistence, CSRF rejection, logout, session expiry, and cross-organization project creation.
- Test the page at mobile, tablet, and desktop widths.
- Verify all API flows against the actual selected deployment target.
- Confirm account migration/reset handling before enabling the updated Worker.
- Keep staging and production disabled until the existing RC1 blockers are cleared.
