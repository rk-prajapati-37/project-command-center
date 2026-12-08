# Project Command Center — Portfolio & Blog Content
*Ready-to-paste content for R.K. Prajapati's portfolio & blog.*

> ⚠️ **Showcase safely:** Describe the project and show screenshots with **demo/blurred data**.
> **Do NOT publish the real app link** — it holds private project & client data + credential references.
> For a live demo, deploy a **separate copy with dummy data** and a shareable **guest login**.

---

## 1) PORTFOLIO — Project Card (short)

### Project Command Center
*A secure, login-protected web app to manage, back up, and recover all my projects — with zero hosting cost.*

Project Command Center is a personal "project vault" that keeps every project's details, documents, credential references, and recovery steps in one organised place. It has a username/password login, a colour-coded health dashboard, automatic Google Drive folder creation for every new project, and automated expiry & backup email reminders — so a forgotten renewal or a lost password never takes a website down again.

**Tech:** Google Apps Script · Google Sheets · Google Drive · HTML / CSS / JavaScript · SHA-256 hashed auth

**Highlights**
- 🔐 **Secure login** — salted SHA-256 passwords, session tokens, roles (Admin / User)
- 📊 **Dashboard** — live project list with 🟢 / 🟡 / 🔴 health status
- 📁 **Automation** — auto Project ID + a 14-folder structure + a Restore Guide for each project
- ⏰ **Reminders** — email alerts for domain / hosting / SSL expiry & old backups (30 / 15 / 7 / 0 days)
- 🔑 **Recovery** — password reset via email OTP, admin reset, and an owner fallback
- 📱 **Mobile-friendly** — installable to the home screen like a real app

*Private tool (real data). Screenshots below · live demo available on request.*

---

## 2) BLOG POST (detailed)

### Building a "Project Command Center": a no-hosting project vault with Google Apps Script

As a web designer and developer, I'm always juggling projects — office work, client websites, personal experiments, and the odd favour for a friend. Over time, their important details — tech stack, hosting, domain, credentials, backups — ended up scattered across random spreadsheets, folders, and (honestly) my own memory.

The scary part? One expired domain, a lost password, or a crashed server could take a live website down — with no clear way to bring it back quickly. I needed a single source of truth. So I built a **Project Command Center**: one secure place to manage, back up, and *recover* all my projects — without paying for any hosting.

#### The problem
- Project details lived in too many places.
- Passwords in plain spreadsheets (a big security risk).
- No reminders for domain/SSL/hosting renewals — easy to miss.
- No documented way to restore a site if it went down.

#### The solution
A lightweight web app on top of the tools I already use every day — **Google Sheets** (the database), **Google Drive** (files & backups), and **Google Apps Script** (the backend). No server, no monthly bill, and it works perfectly on mobile.

#### How it works
- **Secure login.** Every user logs in with a username and password. Passwords are never stored in plain text — they're hashed with a salt (SHA-256), and logins are kept alive with session tokens. There are Admin and User roles.
- **One dashboard.** After logging in, I see every project as a card with a health status — 🟢 safe, 🟡 needs attention, 🔴 critical — plus search and quick links.
- **Automation that saves time.** Adding a project auto-generates a Project ID (e.g. `PRJ-2026-001`), creates a tidy **14-folder structure** in Drive (source code, database backups, website backups, domain/SSL, invoices, a Restore Guide, and more), and writes an auto-filled Project Information doc.
- **Reminders on autopilot.** A daily check emails me before a domain, hosting plan, or SSL certificate expires (at 30, 15, 7, and 0 days) and flags backups that are getting old.
- **A real recovery plan.** Each project gets an Emergency Restore Guide, and the app has full password recovery — a reset code by email, admin resets, and an owner fallback.

#### A key security rule
The vault never stores actual passwords. It stores a **reference** to a password manager (e.g. `Bitwarden: PRJ-2026-001`). The real secrets stay in the password manager where they belong.

#### Why Google Apps Script?
- **Free** — no hosting or server costs.
- **Native** — it lives right inside my Google Sheet and Drive.
- **Fast to build & maintain** — one script file for the backend, one HTML file for the UI.
- **Mobile-ready** — it opens in any browser and installs to the home screen like an app.

#### What I learned
Sometimes the best tool isn't the fanciest stack — it's the one that removes real, daily pain with the least overhead. Apps Script let me ship a genuinely useful, secure internal tool in a weekend, using platforms I already trust.

*Want a closer look? I'm happy to share a demo (with dummy data) on request.*

---

## 3) Suggested screenshots to include
1. The **login screen** (clean, branded)
2. The **dashboard** with a few projects (use **demo names**, blur anything real)
3. The **New Project** form
4. A project's **14-folder structure** in Drive
5. (Optional) a **reminder email** example

*Tip: blur/replace client names, domains, and any "Password Ref" values before posting.*

---

## 4) SEO fields

**SEO Title** (~57 chars)
> Building a Project Command Center with Google Apps Script

*Alternatives:*
- I Built a Secure Project Vault with Google Apps Script
- Project Command Center: A No-Hosting Project Manager

**SEO Description** (~155 chars)
> How I built a secure, login-protected web app to manage, back up, and recover all my projects — using Google Apps Script, Sheets & Drive, with zero hosting.

**SEO Keywords**
> project command center, google apps script project, project management web app, google sheets web app, project vault, website backup and recovery, apps script dashboard, no-hosting web app, domain and SSL expiry reminder, free project management tool

**URL slug** (optional)
> project-command-center-google-apps-script
