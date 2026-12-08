# 🌐 Project Vault — Web App Setup

Ek web page jiska apna **link** hoga → **username + password** se login → andar project banao (Sheet + folders auto). Mobile pe bhi chalega.

> ⚠️ Pehle wala setup (Code.gs) ho chuka hona chahiye. Ye usi ke upar banta hai.

---

## STEP 1 — Do nayi files Apps Script me add karo

Apni "Project Vault" Sheet → **Extensions → Apps Script** kholo.

### File 1: `WebApp` (script)
1. Baayein taraf **Files** ke paas **"+"** → **Script** pe click karo
2. Naam do: **`WebApp`** (Enter)
3. `apps-script/WebApp.gs` ka **poora code** copy karke paste karo
4. **`Ctrl + S`** (Save)

### File 2: `Index` (HTML)
1. Fir se **"+"** → **HTML** pe click karo
2. Naam do: **`Index`** (bilkul yahi, capital I — Enter)
3. Jo default HTML ho use delete karo, fir `apps-script/Index.html` ka **poora code** paste karo
4. **`Ctrl + S`** (Save)

---

## STEP 2 — Deploy (link banao)

1. Upar **dayein (right) taraf** **"Deploy"** button → **"New deployment"** pe click
2. **"Select type"** (⚙️ gear icon) → **"Web app"** chuno
3. Settings bharo:
   - **Description:** `Project Vault Web App`
   - **Execute as:** **Me** (aapka email)
   - **Who has access:** **Anyone**
     *(Ye isliye taaki link + username/password se koi bhi khol sake. Suraksha aapka login karega.)*
4. **"Deploy"** dabao
5. Permission maange to: **Authorize access** → account chuno → **Advanced → Go to Project Vault (unsafe) → Allow**
6. **"Web app" URL** milega (jaise `https://script.google.com/macros/s/AKfy..../exec`) — **"Copy"** karo

---

## STEP 3 — Pehla Admin banao (SABSE PEHLE aap)

1. Copy kiya hua **Web App URL browser me kholo**
2. Pehli baar ek screen aayegi: **"Pehli baar — Admin account banao"**
3. Apna **naam, username (jaise `rohitprajapati`), password** bharo → **Create & Login**
4. Bas! App khul gaya. 🎉

> 🔴 **Zaroori:** Deploy ke **turant baad** sabse pehle aap hi link kholkar admin banao (taaki koi aur na bana le). Link private rakho, strong password rakho.

---

## Ab kaise use karein

| Kaam | Kaise |
|------|-------|
| 📊 **Projects dekhna** | Dashboard tab — colour se health (🟢🟡🔴) |
| ➕ **Naya project** | "New Project" → bharo → Create → folders + sheet auto |
| 👥 **Kisi ko access dena** | "Users" tab (sirf Admin) → naam/username/password → Add User |
| 🚫 **Access hatana** | "Users" tab → us bande ke saamne **Disable** |
| 🔑 **Apna password badalna** | "Password" tab |

### 📱 Mobile pe
Web App URL phone me kholo → browser menu → **"Add to Home screen"** → app jaisa icon ban jayega.

---

## Baad me code update karein to (re-deploy)
Jab bhi `WebApp.gs` ya `Index.html` me kuch badlein:
**Deploy → Manage deployments → ✏️ (edit) → Version: "New version" → Deploy.**
(URL wahi rahega.)

---

### ❓ Problem
- **"Script function not found: doGet"** → `WebApp.gs` save nahi hua, ya file ka naam galat. Dubara save karo.
- **Page blank / error** → `Index` file ka naam exactly `Index` hona chahiye (capital I).
- **Purana version dikh raha** → "Manage deployments → New version" se re-deploy karo.
