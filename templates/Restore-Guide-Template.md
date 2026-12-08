# 🆘 Emergency Restore Guide — TEMPLATE

> Har project ke `11_Restore_Guide` folder me ye automatically ban jaata hai.
> Ye reference copy hai — chahein to manually bhi use kar sakte hain.
> **Sabse important niyam:** yahan actual password mat likho, sirf Bitwarden reference.

---

**Project ID:** PRJ-2026-___
**Project Name:** ____________________
**Last updated:** __________

## 1. Quick Facts
- Website URL: ____________________
- Admin URL: ____________________
- Technology / CMS: ____________________ (WordPress / Shopify / React / Next.js / PHP …)
- Hosting provider: ____________________
- Domain: ____________________
- Password ref (Bitwarden): `Bitwarden: PRJ-2026-___ - ____`

## 2. Backup kahan hai?
- [ ] Website ZIP → `06_Website_Backups` (date: ____)
- [ ] Database → `05_Database_Backups` (date: ____)
- [ ] Source code → `04_Source_Code`
- [ ] External Hard Drive copy → (yes/no, drive label: ____)

## 3. Credentials (sab Bitwarden se lo — yahan sirf list)
- [ ] Hosting / cPanel login
- [ ] Database (name, user, host)
- [ ] WP-admin / CMS admin
- [ ] Domain registrar login
- [ ] Email / SMTP settings
- [ ] Cloudflare / DNS login

## 4. Restore Steps (is project ke hisaab se likho)
1. Hosting / server ready karo
2. Files upload karo (`06_Website_Backups`)
3. Database import karo (`05_Database_Backups`)
4. `wp-config.php` / `.env` me DB details set karo
5. Domain DNS point karo (details `07_Domain_SSL_Hosting`)
6. SSL install / verify karo
7. Site test karo

## 5. Domain / DNS / SSL
- Registrar: ____________________
- Nameservers: ____________________
- DNS records (A / CNAME / MX): ____________________
- SSL provider & expiry: ____________________

## 6. Restore ke baad — checklist
- [ ] Homepage khulta hai
- [ ] Login chalta hai
- [ ] Contact form / email chalta hai
- [ ] Payment / important features chalte hain
- [ ] SSL green (https) hai
- [ ] **Ek fresh backup le lo** aur sheet me date update karo

## 7. Last Restore Test
| Date | Kisne kiya | Result | Notes |
|------|-----------|--------|-------|
|      |           |        |       |

> 💡 Saal me kam se kam 1 baar **restore test** zaroor karo — taaki emergency me guide sach me kaam kare.
