# Security Policy

## Supported versions

Security fixes are provided for the latest released version of web-manim.

| Version | Supported |
| ------- | --------- |
| 0.10.x  | Yes       |
| < 0.10  | No        |

## Reporting a vulnerability

Please **do not** report security vulnerabilities in public issues, pull
requests or discussions.

Report them privately through GitHub's private vulnerability reporting:

1. Open the repository's
   [Security Advisories](https://github.com/prashant-180206/manim-web/security/advisories)
   page.
2. Click **Report a vulnerability** and describe the issue, affected version,
   impact and reproduction steps.
3. Include a proof of concept or minimal scene file if one is available.

You will receive an acknowledgement as soon as possible, and we will coordinate
a fix and disclosure timeline with you. Please give us reasonable time to
address the issue before publicly disclosing it.

## Scope

web-manim is a client-side web and desktop application. Relevant reports
include, but are not limited to:

- script injection through scene files, expressions or rendered text/LaTeX
- vulnerabilities in the Tauri shell or its IPC surface
- unsafe file handling or URL opening in the desktop app
- dependency vulnerabilities with a practical exploit path

Out-of-scope reports include missing hardening headers on a local dev server,
best-practice suggestions without an exploit path, and attacks that require a
compromised local machine.
