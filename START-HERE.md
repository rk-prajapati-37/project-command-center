# 🔐 Project Vault & Recovery Manager

Aapke **saare projects** ek jagah — details, files, backup, aur "website band ho jaye to phir se kaise chalu karein" ki guide. **Sab kuch phone se chalega.** 📱

---

## 🧠 Ye kaise kaam karta hai (ek line me)

> **Google Sheet** = project ki details + dashboard · **Google Drive** = files/backup · **Bitwarden** = passwords · **Google Form** = naya project add karna · **Apps Script** = sab kuch automatic.

**Sabse zaroori niyam:** 🔴 **Password kabhi Sheet me mat likho.** Sheet me sirf Bitwarden ka reference likho, jaise:
`Bitwarden: PRJ-2026-001 - Mushyy Website`

---

## ✅ Part A — One-time Setup (laptop pe, ~10 min)

Ye sirf **ek baar** karna hai.

1. Browser me nayi Google Sheet kholo → address bar me type karo: **`sheets.new`** → Enter.
2. Sheet ka naam do: **Project Vault** (upar-left me "Untitled" pe click karke).
3. Top menu: **Extensions → Apps Script**.
4. Jo default code dikhe use **select karke delete** kar do. Ab `apps-script/Code.gs` file ka **poora code copy** karke yahan **paste** karo.
5. **Save** karo (💾 icon ya `Ctrl+S`).
6. Upar function-dropdown me **`setupProjectVault`** select karo → **Run ▶️** dabao.
7. Google **permission maangega** (kyunki script Drive/Form banayega). Ye normal hai — ye **aapka apna** script hai:
   - "Review permissions" → apna Google account chuno
   - "Google hasn't verified this app" → **Advanced** → **Go to (project) — unsafe** → **Allow**.
8. 15-20 second me **ek popup** aayega: *"✅ Setup complete!"*. Ho gaya! 🎉

Ab aapki Sheet me:
- 📊 **Dashboard** tab (colour-coded status)
- 📋 **Project Control Center** tab (saari details)
- 🔐 **"Project Vault"** menu (upar)
- 📁 Drive me **"Project Vault"** folder
- 📝 Ek **"Add New Project" Form** (link aapke email pe bhi aa gaya)

---

## 📱 Part B — Mobile Setup (~2 min)

1. Email me aaye **Form link** ko **phone ke browser** me kholo.
2. Browser menu (⋮) → **"Add to Home screen"**. Ab ek **app jaisa icon** ban gaya — isse naya project add karoge.
3. Phone me ye apps install karo:
   - **Google Sheets** (dashboard dekhne)
   - **Google Drive** (files/backup upload)
   - **Bitwarden** (passwords — free hai)

---

## 🔄 Part C — Roz ka Use (bahut easy)

| Kaam | Kaise karein |
|------|--------------|
| ➕ **Naya project** | Phone pe Form icon → bharo → Submit. Project ID + 14 folders + Restore Guide **apne aap** ban jayenge. |
| 📤 **File/backup daalna** | Drive app → project folder → sahi subfolder (jaise `05_Database_Backups`) me upload. |
| 🔑 **Password** | Bitwarden me item banao (naam = Project ID). Sheet me sirf item ka **naam** likho. |
| 📊 **Status dekhna** | Sheets app → **Dashboard** tab. 🟢 safe, 🟡 dhyaan do, 🔴 urgent. |
| ✏️ **Details update** | Control Center tab me directly cell edit karo. |

**Reminders apne aap:** domain/hosting/SSL expiry ya purana backup hone pe **email aa jayega** (30, 15, 7 aur 0 din pehle).

---

## 🆘 Part D — Recovery (jab website band/kharab ho)

1. Drive → us project ka folder → **`11_Restore_Guide`** → doc kholo.
2. Usme likhe steps follow karo. Backups yahan milenge:
   - `06_Website_Backups` → poori website ZIP
   - `05_Database_Backups` → database
   - `04_Source_Code` → code
3. Passwords **Bitwarden** se lo (item naam sheet me hai).

> 💡 **Har mahine 1 baar** important projects ka **fresh backup** lo aur "Last Website/DB Backup" date sheet me update karo — taaki status 🟢 rahe.

---

## 🛡️ Security Rules (yaad rakhne layak)

- ❌ Password/API key/`.env` **kabhi** Sheet ya khule Drive folder me nahi.
- ✅ Sab secrets **Bitwarden** me. Har account pe **2FA** on.
- ✅ **Office** projects ka backup company ke Drive me (permission ke saath). **Personal** apne Drive me. **Client** ka alag restricted folder me.
- ✅ SSL **private key** khule folder me mat rakho.
- ✅ Har 3 mahine me: purane developers/logon ka access hatao.

## 💾 Backup ka 3-2-1 Rule
**3** copies → **Live hosting** + **Google Drive** + **External Hard Drive**. Kam se kam mahine me ek baar offline (hard drive) copy.

---

## 🗂️ Har project ke 14 folders

```
PRJ-2026-001 - Project Name
├── 00_Project_Information      06_Website_Backups        12_Reports_And_Tasks
├── 01_Client_Documents         07_Domain_SSL_Hosting      13_Other_Files
├── 02_Content                  08_Credentials_References
├── 03_Images_And_Logo          09_Invoices_And_Payments
├── 04_Source_Code              10_Licenses_And_Plugins
├── 05_Database_Backups         11_Restore_Guide  ⭐ (sabse zaroori)
```

---

## 🚀 Baad me (Phase 3 — optional)

Jab zaroorat pade, isse ek proper **custom website/dashboard** me badla ja sakta hai — login, project cards, search, file upload, team access, roles. Lekin abhi **Sheet + Drive + Form** hi sabse aasaan, sasta aur secure hai. Zaroorat pade to bata dena. 🙂

---

### ❓ Common problem
- **Menu nahi dikh raha?** Sheet ko refresh karo (F5), 5 sec ruk jao.
- **"Project Vault" menu me kuch dobara chalana ho?** Menu se manual options bhi hain (folders banao, restore guide banao, status refresh).
- **Form ke fields badalne hain?** `Code.gs` me `COLUMNS` list me `form:true` add/remove karke phir `setupProjectVault` dobara Run karo.
