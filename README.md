# 🔐 Project Command Center

**A secure, login-protected web app to manage, back up, and recover all my web projects — with zero hosting cost.**

Built entirely on Google Apps Script, Sheets & Drive. No server, no monthly bill, and it works on mobile.

---

## 💡 The problem

As a web designer & developer I juggle a lot of projects — office work, client sites, personal experiments. Their important details (tech stack, hosting, domain, credentials, backups) kept ending up scattered across spreadsheets, folders, and memory. One expired domain or a lost password could take a live site down — with no clear way to bring it back.

I needed a single source of truth: one secure place to **manage, back up, and _recover_** every project.

## ✨ What it does

- 🔐 **Secure login** — salted SHA-256 password hashing, session tokens, Admin / User roles
- 📊 **Health dashboard** — every project as a card with 🟢 / 🟡 / 🔴 status
- 📁 **Automation** — each new project auto-gets a Project ID, a 14-folder Drive structure, and an auto-filled info doc
- ⏰ **Reminders** — email alerts before domain / hosting / SSL expiry (30 / 15 / 7 / 0 days) and for ageing backups
- 🆘 **Recovery** — an Emergency Restore Guide per project, plus full password recovery (email OTP, admin reset, owner fallback)
- 📱 **Mobile-friendly** — installs to the home screen like a native app

## 🏗️ How it works

```
Google Form  ─┐
              ├─►  Apps Script (backend)  ─►  Google Sheet (database)
 Web App UI  ─┘            │
                           ├─►  Google Drive   (files & backups)
                           └─►  Password manager (passwords — by reference only)
```

- **Backend:** Google Apps Script (`Code.gs`, `WebApp.gs`)
- **Database:** Google Sheets
- **Files / backups:** Google Drive (auto 14-folder structure per project)
- **Frontend:** a single `Index.html` served by Apps Script
- **Passwords:** never stored here — only a *reference* to a password manager (e.g. `Bitwarden: PRJ-2026-001`)

## 🧰 Tech stack

`Google Apps Script` · `Google Sheets` · `Google Drive` · `HTML / CSS / JavaScript` · `SHA-256 hashed auth`

## 🔒 Security

- Passwords are **hashed (salted SHA-256)** — never stored in plain text
- The vault stores **credential references**, not real passwords — secrets stay in a password manager
- "Web Users" / "Web Sessions" sheets are hidden; sessions expire after 7 days
- **This repo contains code + docs only** — no real project, client, or credential data

## 📂 Repo structure

```
apps-script/
  Code.gs          # core: setup, Sheet/Form/Drive automation, reminders
  WebApp.gs        # web app: auth, sessions, dashboard, recovery
  Index.html       # the web app UI
templates/
  Restore-Guide-Template.md
showcase/
  demo-screens.html
  portfolio-and-blog-content.md
START-HERE.md      # one-time setup guide
WEBAPP-SETUP.md    # web-app deploy guide
```

## 🚀 Setup

Full step-by-step guides are included in the repo:

1. **[START-HERE.md](START-HERE.md)** — one-time setup (Sheet + Apps Script + Form + Drive)
2. **[WEBAPP-SETUP.md](WEBAPP-SETUP.md)** — deploy the login-protected web app

## 🖼️ Screenshots

> Add screenshots here using **demo / blurred data** — login screen, dashboard, new-project form, and the 14-folder Drive structure.

## ⚠️ Note

This is a **private tool that runs on real data** in its live instance, so the real app link is intentionally **not** published. A **live demo with dummy data** is available on request.

## 👤 Author

**R.K. Prajapati** — web designer & developer
GitHub: [@rk-prajapati-37](https://github.com/rk-prajapati-37)
