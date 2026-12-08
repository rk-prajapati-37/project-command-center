/**
 * ============================================================================
 *  PROJECT VAULT & RECOVERY MANAGER  —  Google Apps Script
 * ============================================================================
 *  Ye script aapke Google Sheet ko ek pura "Project Control Center" bana deta hai.
 *
 *  Kya-kya automatic hota hai:
 *   1) Sheet columns + dropdowns + rang (colour) status                 (setup)
 *   2) "Project Command Center" naam ka Drive folder                             (setup)
 *   3) "Add New Project" Google Form (phone se project add karne ke liye)(setup)
 *   4) Form bharte hi -> Project ID + 14 Drive subfolders + Restore Guide banega
 *   5) Roz check: domain/hosting/SSL expiry + purana backup -> email reminder
 *
 *  SETUP (sirf 1 baar):  Menu -> "First-time Setup"  ya  function `setupProjectVault` Run karo.
 *  IMPORTANT: Passwords kabhi Sheet me mat likho. Sirf Bitwarden ka reference likho.
 * ============================================================================
 */

// ----------------------------- CONFIG (yahan badla ja sakta hai) -------------
const CONFIG = {
  ROOT_FOLDER_NAME: 'Project Command Center',
  SHEET_NAME:       'Project Control Center',
  DASHBOARD_NAME:   'Dashboard',
  FORM_NAME:        'Add New Project — Project Command Center',
  ID_PREFIX:        'PRJ',
  REMINDER_DAYS:    [30, 15, 7, 0],   // in dino pehle expiry ka reminder aayega
  BACKUP_WARN_DAYS: 30,               // backup itne din purana -> 🟡
  BACKUP_CRIT_DAYS: 60,               // backup itne din purana -> 🔴
  REMINDER_HOUR:    8                 // roz subah 8 baje check chalega
};

const CATEGORIES  = ['Office', 'Personal', 'Client', 'Friend/Relative', 'Freelance', 'Testing/Demo', 'Archived'];
const OWNERSHIPS   = ['Company Owned', 'Client Owned', 'Self Owned', 'Jointly Managed'];
const STATUSES     = ['Active', 'Maintenance', 'Paused', 'Closed', 'Archived'];
const YESNO        = ['Yes', 'No'];
const CRED_STATUS  = ['Stored', 'Partial', 'Missing'];

// Har naye project me ye 14 folders automatically banenge:
const SUBFOLDERS = [
  '00_Project_Information', '01_Client_Documents',   '02_Content',
  '03_Images_And_Logo',    '04_Source_Code',         '05_Database_Backups',
  '06_Website_Backups',    '07_Domain_SSL_Hosting',  '08_Credentials_References',
  '09_Invoices_And_Payments','10_Licenses_And_Plugins','11_Restore_Guide',
  '12_Reports_And_Tasks',  '13_Other_Files'
];

/**
 * Sheet ke saare columns. `form:true` wale hi Google Form me poochhe jaate hain
 * (taaki form chhota aur mobile-friendly rahe). Baaki fields baad me sheet me bhar sakte ho.
 */
const COLUMNS = [
  { key:'projectId',       header:'Project ID',              type:'text',   auto:true },
  { key:'projectName',     header:'Project Name',            type:'text',   form:true, formReq:true },
  { key:'category',        header:'Category',                type:'list',   options:CATEGORIES,  form:true, formReq:true },
  { key:'ownership',       header:'Ownership',               type:'list',   options:OWNERSHIPS,  form:true },
  { key:'status',          header:'Status',                  type:'list',   options:STATUSES,    form:true },
  { key:'clientName',      header:'Client / Company Name',   type:'text',   form:true },
  { key:'contactPerson',   header:'Contact Person',          type:'text',   form:true },
  { key:'email',           header:'Email',                   type:'text',   form:true },
  { key:'mobile',          header:'Mobile',                  type:'text',   form:true },
  { key:'description',     header:'Description',             type:'para',   form:true },
  { key:'websiteUrl',      header:'Website URL',             type:'text',   form:true },
  { key:'adminUrl',        header:'Admin URL',               type:'text' },
  { key:'technology',      header:'Technology / CMS',        type:'text',   form:true },
  { key:'theme',           header:'Theme',                   type:'text' },
  { key:'pageBuilder',     header:'Page Builder',            type:'text' },
  { key:'keyPlugins',      header:'Key Plugins',             type:'text' },
  { key:'phpVersion',      header:'PHP Version',             type:'text' },
  { key:'databaseType',    header:'Database Type',           type:'text' },
  { key:'repositoryUrl',   header:'Repository URL',          type:'text',   form:true },
  { key:'deployPlatform',  header:'Deployment Platform',     type:'text' },
  { key:'hostingProvider', header:'Hosting Provider',        type:'text',   form:true },
  { key:'hostingAccount',  header:'Hosting Account',         type:'text' },
  { key:'serverIp',        header:'Server IP',               type:'text' },
  { key:'domainRegistrar', header:'Domain Registrar',        type:'text' },
  { key:'domainName',      header:'Domain Name',             type:'text',   form:true },
  { key:'domainExpiry',    header:'Domain Expiry',           type:'date',   form:true },
  { key:'hostingExpiry',   header:'Hosting Expiry',          type:'date',   form:true },
  { key:'sslProvider',     header:'SSL Provider',            type:'text' },
  { key:'sslExpiry',       header:'SSL Expiry',              type:'date',   form:true },
  { key:'cdn',             header:'CDN / Cloudflare',        type:'text' },
  { key:'passwordRef',     header:'Password Manager Ref',    type:'text',   form:true },
  { key:'credStatus',      header:'Credentials Status',      type:'list',   options:CRED_STATUS },
  { key:'twoFa',           header:'2FA Enabled',             type:'list',   options:YESNO },
  { key:'recoveryEmail',   header:'Recovery Email',          type:'text' },
  { key:'accessOwner',     header:'Access Owner',            type:'text' },
  { key:'lastDbBackup',    header:'Last DB Backup',          type:'date',   form:true },
  { key:'lastWebBackup',   header:'Last Website Backup',     type:'date',   form:true },
  { key:'backupFreq',      header:'Backup Frequency',        type:'text' },
  { key:'localBackup',     header:'Local Backup',            type:'list',   options:YESNO },
  { key:'externalBackup',  header:'External Drive Backup',   type:'list',   options:YESNO },
  { key:'restoreGuide',    header:'Restore Guide Available', type:'list',   options:YESNO },
  { key:'lastTested',      header:'Last Backup Tested',      type:'date' },
  { key:'nextBackupDue',   header:'Next Backup Due',         type:'date' },
  { key:'projectOwner',    header:'Project Owner',           type:'text' },
  { key:'assignedDev',     header:'Assigned Developer',      type:'text' },
  { key:'maintenance',     header:'Maintenance Status',      type:'text' },
  { key:'monthlyCharge',   header:'Monthly Charge',          type:'number' },
  { key:'lastPayment',     header:'Last Payment',            type:'date' },
  { key:'nextRenewal',     header:'Next Renewal',            type:'date' },
  { key:'currentIssues',   header:'Current Issues',          type:'para' },
  { key:'pendingWork',     header:'Pending Work',            type:'para' },
  { key:'notes',           header:'Notes',                   type:'para' },
  { key:'driveFolder',     header:'Drive Folder Link',       type:'text',   auto:true },
  { key:'restoreDoc',      header:'Restore Guide Link',      type:'text',   auto:true },
  { key:'healthStatus',    header:'Health Status',           type:'text',   auto:true },
  { key:'healthNotes',     header:'Health Notes',            type:'text',   auto:true },
  { key:'reminderLog',     header:'Reminder Log',            type:'text',   auto:true, hidden:true },
  { key:'createdAt',       header:'Created At',              type:'date',   auto:true }
];

// ============================================================================
//  MENU
// ============================================================================
function onOpen() {
  SpreadsheetApp.getUi().createMenu('🔐 Project Command Center')
    .addItem('▶️  First-time Setup', 'setupProjectVault')
    .addSeparator()
    .addItem('📁  Create folders for selected row', 'menuCreateFolders')
    .addItem('📄  Create Restore Guide for selected row', 'menuCreateRestore')
    .addItem('🔄  Refresh health status', 'refreshHealthStatus')
    .addItem('🔔  Run reminder check now', 'dailyMaintenance')
    .addItem('🔗  Show Add-Project form link', 'menuShowForm')
    .addToUi();
}

// ============================================================================
//  ONE-TIME SETUP
// ============================================================================
function setupProjectVault() {
  const ss = SpreadsheetApp.getActive();
  buildSheet_(ss);
  buildDashboard_(ss);
  ensureRootFolder_();
  const form = createForm_(ss);
  installTriggers_(ss);

  const url = form.getPublishedUrl();
  PropertiesService.getScriptProperties().setProperty('FORM_URL', url);

  try {
    MailApp.sendEmail(getUserEmail_(), '✅ Project Command Center ready',
      'Aapka Project Command Center taiyaar hai!\n\n' +
      '➊ Naya project add karne ka Form (phone me kholkar "Add to Home screen" karo):\n' + url + '\n\n' +
      '➋ Drive me "Project Command Center" folder ban gaya hai.\n' +
      '➌ Roz subah reminder-check on ho gaya hai.\n\n' +
      'Yaad rahe: passwords Sheet me mat likho, sirf Bitwarden ka reference likho.\n\n— Project Command Center & Recovery Manager');
  } catch (e) {}

  SpreadsheetApp.getUi().alert(
    '✅ Setup complete!\n\n' +
    '• "Project Control Center" + "Dashboard" tab ready\n' +
    '• Drive folder "Project Command Center" ban gaya\n' +
    '• Add-Project Form ban gaya (link aapke email pe bheja)\n' +
    '• Daily reminder-check on ho gaya\n\n' +
    'Form link:\n' + url);
}

function buildSheet_(ss) {
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) {
    const first = ss.getSheets()[0];
    if (ss.getSheets().length === 1 && first.getLastRow() === 0) sh = first.setName(CONFIG.SHEET_NAME);
    else sh = ss.insertSheet(CONFIG.SHEET_NAME);
  }
  const headers = COLUMNS.map(function (c) { return c.header; });
  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold').setBackground('#1f3864').setFontColor('#ffffff').setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);
  sh.setRowHeight(1, 34);

  const cm = colMap_();
  const maxRows = 1000;
  COLUMNS.forEach(function (c, idx) {
    const col = idx + 1;
    const rng = sh.getRange(2, col, maxRows - 1, 1);
    if (c.type === 'date')   rng.setNumberFormat('yyyy-mm-dd');
    if (c.type === 'number') rng.setNumberFormat('#,##0.00');
    if (c.type === 'list' && c.options) {
      const dv = SpreadsheetApp.newDataValidation().requireValueInList(c.options, true).setAllowInvalid(true).build();
      rng.setDataValidation(dv);
    }
  });
  sh.setColumnWidth(cm.projectName, 210);
  sh.setColumnWidth(cm.healthNotes, 260);
  sh.hideColumns(cm.reminderLog);
  applyConditionalFormatting_(sh, cm, maxRows);
}

function applyConditionalFormatting_(sh, cm, maxRows) {
  const rules = [];
  const hRange = sh.getRange(2, cm.healthStatus, maxRows - 1, 1);
  const health = [['🔴', '#f4cccc'], ['🟡', '#fff2cc'], ['🟢', '#d9ead3'], ['⚪', '#efefef']];
  health.forEach(function (h) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextContains(h[0]).setBackground(h[1]).setRanges([hRange]).build());
  });
  ['domainExpiry', 'hostingExpiry', 'sslExpiry', 'nextBackupDue'].forEach(function (k) {
    const col = cm[k], L = colLetter_(col);
    const rng = sh.getRange(2, col, maxRows - 1, 1);
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND($' + L + '2<>"",$' + L + '2-TODAY()<0)').setBackground('#f4cccc').setRanges([rng]).build());
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND($' + L + '2<>"",$' + L + '2-TODAY()>=0,$' + L + '2-TODAY()<=30)').setBackground('#fff2cc').setRanges([rng]).build());
  });
  sh.setConditionalFormatRules(rules);
}

function buildDashboard_(ss) {
  let d = ss.getSheetByName(CONFIG.DASHBOARD_NAME);
  if (!d) d = ss.insertSheet(CONFIG.DASHBOARD_NAME, 0);
  d.clear();
  const cm = colMap_();
  const S = "'" + CONFIG.SHEET_NAME + "'";
  const cols  = ['projectId','projectName','category','status','healthStatus','healthNotes','domainExpiry','hostingExpiry','sslExpiry','nextBackupDue','driveFolder'];
  const heads = ['ID','Project','Category','Status','Health','What needs attention','Domain Exp','Hosting Exp','SSL Exp','Next Backup','Folder'];
  d.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold').setBackground('#1f3864').setFontColor('#ffffff');
  d.setFrozenRows(1);

  const lastL = colLetter_(COLUMNS.length);
  const sel   = cols.map(function (k) { return colLetter_(cm[k]); }).join(',');
  const pidL  = colLetter_(cm.projectId);
  const ordL  = colLetter_(cm.createdAt);
  const formula = '=IFERROR(QUERY(' + S + '!A2:' + lastL +
    ',"select ' + sel + ' where ' + pidL + ' is not null order by ' + ordL + ' desc",0),"No projects yet — add one from the Form")';
  d.getRange(2, 1).setFormula(formula);
  d.setColumnWidth(2, 220);
  d.setColumnWidth(6, 280);
  d.getRange(1, heads.length + 2).setValue('🟢 Safe   🟡 Attention   🔴 Critical   ⚪ Archived').setFontWeight('bold');
}

function ensureRootFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('ROOT_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const it = DriveApp.getFoldersByName(CONFIG.ROOT_FOLDER_NAME);
  const f = it.hasNext() ? it.next() : DriveApp.createFolder(CONFIG.ROOT_FOLDER_NAME);
  props.setProperty('ROOT_FOLDER_ID', f.getId());
  return f;
}

function createForm_(ss) {
  const props = PropertiesService.getScriptProperties();
  const existing = props.getProperty('FORM_ID');
  if (existing) { try { return FormApp.openById(existing); } catch (e) {} }

  const form = FormApp.create(CONFIG.FORM_NAME);
  form.setDescription('Naya project add karne ke liye ye form bharein. Project ID aur Drive folders automatically ban jayenge. (Passwords yahan mat likho — sirf Bitwarden item ka naam likho.)');
  COLUMNS.filter(function (c) { return c.form; }).forEach(function (c) {
    let item;
    if (c.type === 'date')                       item = form.addDateItem();
    else if (c.type === 'para')                  item = form.addParagraphTextItem();
    else if (c.type === 'list' && c.options)   { item = form.addListItem(); item.setChoiceValues(c.options); }
    else                                         item = form.addTextItem();
    item.setTitle(c.header);
    if (c.formReq) item.setRequired(true);
  });
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  props.setProperty('FORM_ID', form.getId());

  SpreadsheetApp.flush();
  const resp = ss.getSheets().filter(function (s) { return /Form Responses/i.test(s.getName()); })[0];
  if (resp) resp.hideSheet();
  return form;
}

function installTriggers_(ss) {
  const wanted = { onFormSubmit: true, dailyMaintenance: true };
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (wanted[t.getHandlerFunction()]) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('onFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('dailyMaintenance').timeBased().everyDays(1).atHour(CONFIG.REMINDER_HOUR).create();
}

// ============================================================================
//  FORM SUBMIT  ->  auto Project ID + folders + docs + sheet row
// ============================================================================
function onFormSubmit(e) {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  const cm = colMap_();
  const nv = (e && e.namedValues) || {};
  const val = function (h) { const v = nv[h]; return (v && v.length) ? String(v[0]).trim() : ''; };

  const byKey = {};
  COLUMNS.forEach(function (c) {
    if (c.form) { const raw = val(c.header); byKey[c.key] = (c.type === 'date') ? parseDate_(raw) : raw; }
  });
  if (!byKey.status) byKey.status = 'Active';

  const projectId = nextProjectId_(sh, cm);
  const folder = createProjectFolder_(projectId, byKey.projectName || 'Untitled');
  createProjectInfoDoc_(folder, projectId, byKey);
  const restoreUrl = createRestoreGuideDoc_(folder, projectId, byKey);

  const get = function (k) { return k === 'restoreGuide' ? 'Yes' : (k in byKey ? byKey[k] : ''); };
  const health = computeHealth_(get);

  const row = COLUMNS.map(function (c) {
    switch (c.key) {
      case 'projectId':    return projectId;
      case 'driveFolder':  return folder.getUrl();
      case 'restoreDoc':   return restoreUrl;
      case 'restoreGuide': return 'Yes';
      case 'healthStatus': return health.emoji;
      case 'healthNotes':  return health.notes;
      case 'reminderLog':  return '';
      case 'createdAt':    return new Date();
      default:             return (c.key in byKey) ? byKey[c.key] : '';
    }
  });
  sh.appendRow(row);
}

function nextProjectId_(sh, cm) {
  const year = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy');
  const last = sh.getLastRow();
  let max = 0;
  if (last >= 2) {
    const ids = sh.getRange(2, cm.projectId, last - 1, 1).getValues();
    const re = new RegExp('^' + CONFIG.ID_PREFIX + '-' + year + '-(\\d+)$');
    ids.forEach(function (r) { const m = String(r[0]).match(re); if (m) { const n = parseInt(m[1], 10); if (n > max) max = n; } });
  }
  return CONFIG.ID_PREFIX + '-' + year + '-' + String(max + 1).padStart(3, '0');
}

// ============================================================================
//  DRIVE FOLDERS + DOCS
// ============================================================================
function createProjectFolder_(projectId, name) {
  const root = ensureRootFolder_();
  const folder = root.createFolder(projectId + ' - ' + sanitize_(name));
  SUBFOLDERS.forEach(function (f) { folder.createFolder(f); });
  return folder;
}

function createProjectInfoDoc_(folder, projectId, b) {
  const doc = DocumentApp.create(projectId + ' - Project Information');
  const body = doc.getBody();
  body.appendParagraph('PROJECT INFORMATION').setHeading(DocumentApp.ParagraphHeading.HEADING1);
  const info = [
    ['Project ID', projectId], ['Project Name', b.projectName || ''], ['Category', b.category || ''],
    ['Ownership', b.ownership || ''], ['Client / Company', b.clientName || ''], ['Contact Person', b.contactPerson || ''],
    ['Email', b.email || ''], ['Mobile', b.mobile || ''], ['Website URL', b.websiteUrl || ''],
    ['Technology / CMS', b.technology || ''], ['Hosting Provider', b.hostingProvider || ''], ['Domain', b.domainName || ''],
    ['Password Manager Ref', b.passwordRef || ''], ['Description', b.description || '']
  ];
  body.appendTable(info);
  body.appendParagraph('').appendText('Note: Actual passwords yahan mat likho. Sirf password manager (Bitwarden/1Password) ka reference rakho.').setItalic(true);
  doc.saveAndClose();
  moveTo_(doc.getId(), getSub_(folder, '00_Project_Information'));
  return doc.getUrl();
}

function createRestoreGuideDoc_(folder, projectId, b) {
  const doc = DocumentApp.create(projectId + ' - Restore Guide');
  const body = doc.getBody();
  body.appendParagraph('EMERGENCY RESTORE GUIDE').setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph(projectId + '  —  ' + (b.projectName || '')).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  const secs = [
    ['1. Quick Facts',
      'Website: ' + (b.websiteUrl || '-') + '\nTechnology: ' + (b.technology || '-') +
      '\nHosting: ' + (b.hostingProvider || '-') + '\nDomain: ' + (b.domainName || '-') +
      '\nPassword ref (Bitwarden): ' + (b.passwordRef || '-')],
    ['2. Backup kahan hai?',
      'Website ZIP -> 06_Website_Backups\nDatabase   -> 05_Database_Backups\nSource code -> 04_Source_Code\nExternal Hard Drive: (yes/no + label likho)'],
    ['3. Credentials',
      'Password manager se lo: ' + (b.passwordRef || 'Bitwarden item') +
      '\n(Hosting/cPanel, Database, WP-admin, Domain registrar, Email/SMTP)'],
    ['4. Restore steps (is project ke hisaab se bharo)',
      '1) Hosting/server ready karo\n2) Files upload karo (06_Website_Backups)\n3) Database import karo (05_Database_Backups)\n4) wp-config / .env me DB details set karo\n5) Domain DNS point karo (07_Domain_SSL_Hosting)\n6) SSL install karo\n7) Site test karo'],
    ['5. Domain / DNS / SSL',
      'Registrar: ' + (b.domainRegistrar || '-') + '\nNameservers: -\nSSL provider: -'],
    ['6. Restore ke baad — checklist',
      '[ ] Homepage khulta hai\n[ ] Login chalta hai\n[ ] Forms/email chalte hain\n[ ] SSL green hai\n[ ] Ek fresh backup le lo'],
    ['7. Last restore test',
      'Date: -   |   By: -   |   Result: -']
  ];
  secs.forEach(function (s) {
    body.appendParagraph(s[0]).setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph(s[1]);
  });
  doc.saveAndClose();
  moveTo_(doc.getId(), getSub_(folder, '11_Restore_Guide'));
  return doc.getUrl();
}

// ============================================================================
//  DAILY MAINTENANCE  (health + reminders)
// ============================================================================
function dailyMaintenance()   { processRows_(true); }
function refreshHealthStatus(){ processRows_(false); SpreadsheetApp.getActive().toast('Health status updated ✅'); }

function processRows_(sendMail) {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) return;
  const cm = colMap_();
  const last = sh.getLastRow();
  if (last < 2) return;

  const width = COLUMNS.length;
  const rng = sh.getRange(2, 1, last - 1, width);
  const data = rng.getValues();
  const email = getUserEmail_();

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (!row[cm.projectId - 1]) continue;
    const get = function (k) { return row[cm[k] - 1]; };

    const h = computeHealth_(get);
    row[cm.healthStatus - 1] = h.emoji;
    row[cm.healthNotes - 1]  = h.notes;

    if (sendMail) {
      let log = String(row[cm.reminderLog - 1] || '');
      const name = row[cm.projectName - 1];
      [['domainExpiry', 'Domain'], ['hostingExpiry', 'Hosting'], ['sslExpiry', 'SSL'], ['nextBackupDue', 'Backup due']]
        .forEach(function (p) {
          const d = parseDate_(get(p[0]));
          if (!d) return;
          const n = daysUntil_(d);
          if (CONFIG.REMINDER_DAYS.indexOf(n) === -1) return;
          const token = p[0] + '|' + fmtDate_(d) + '|' + n;
          if (log.indexOf(token) !== -1) return;
          try {
            sendReminderEmail_(email, name, p[1], d, n, row[cm.driveFolder - 1]);
            log += (log ? ';' : '') + token;
          } catch (err) {}
        });
      row[cm.reminderLog - 1] = log;
    }
  }
  rng.setValues(data);
}

function sendReminderEmail_(to, name, label, date, days, folderUrl) {
  const when = (days === 0) ? 'expires TODAY' : 'expiring in ' + days + ' day(s)';
  const subject = '⏰ ' + label + ' ' + when + ' — ' + name;
  const body =
    'Project: ' + name + '\n' +
    label + ' date: ' + fmtDate_(date) + '\n' +
    'Days left: ' + days + '\n\n' +
    'Folder: ' + (folderUrl || '-') + '\n\n' +
    '— Project Command Center & Recovery Manager';
  MailApp.sendEmail(to, subject, body);
}

function computeHealth_(get) {
  const status = String(get('status') || '');
  if (/archiv|clos/i.test(status)) return { emoji: '⚪ Archived', notes: 'Archived / closed' };

  const crit = [], warn = [];
  const now = new Date();
  const chk = function (k, label) {
    const d = parseDate_(get(k));
    if (!d) return;
    const n = daysUntil_(d);
    if (n < 0)       crit.push(label + ' EXPIRED');
    else if (n <= 7) crit.push(label + ' in ' + n + 'd');
    else if (n <= 30) warn.push(label + ' in ' + n + 'd');
  };
  chk('domainExpiry', 'Domain');
  chk('hostingExpiry', 'Hosting');
  chk('sslExpiry', 'SSL');

  const arr = [parseDate_(get('lastWebBackup')), parseDate_(get('lastDbBackup'))].filter(Boolean);
  if (!arr.length) crit.push('No backup recorded');
  else {
    const newest = arr.map(function (x) { return new Date(x).getTime(); }).sort(function (a, b) { return b - a; })[0];
    const age = Math.floor((now.getTime() - newest) / 86400000);
    if (age > CONFIG.BACKUP_CRIT_DAYS)      crit.push('Backup ' + age + 'd old');
    else if (age > CONFIG.BACKUP_WARN_DAYS) warn.push('Backup ' + age + 'd old');
  }
  if (!String(get('passwordRef') || '').trim()) warn.push('No password ref');
  if (String(get('restoreGuide') || '').toLowerCase() !== 'yes') warn.push('No restore guide');

  return {
    emoji: crit.length ? '🔴 Critical' : (warn.length ? '🟡 Attention' : '🟢 Safe'),
    notes: [].concat(crit, warn).join('; ') || 'All good'
  };
}

// ============================================================================
//  MENU ACTIONS (manual)
// ============================================================================
function menuCreateFolders() {
  const sh = SpreadsheetApp.getActive().getActiveSheet();
  const cm = colMap_();
  const r = sh.getActiveRange().getRow();
  if (r < 2) { ui_('Pehle koi project row select karo.'); return; }
  const row = sh.getRange(r, 1, 1, COLUMNS.length).getValues()[0];
  if (row[cm.driveFolder - 1]) { ui_('Is row ka folder already bana hua hai.'); return; }

  let pid = row[cm.projectId - 1];
  if (!pid) { pid = nextProjectId_(sh, cm); sh.getRange(r, cm.projectId).setValue(pid); }
  const b = {}; COLUMNS.forEach(function (c) { b[c.key] = row[cm[c.key] - 1]; });

  const folder = createProjectFolder_(pid, b.projectName || 'Untitled');
  createProjectInfoDoc_(folder, pid, b);
  const restoreUrl = createRestoreGuideDoc_(folder, pid, b);
  sh.getRange(r, cm.driveFolder).setValue(folder.getUrl());
  sh.getRange(r, cm.restoreDoc).setValue(restoreUrl);
  sh.getRange(r, cm.restoreGuide).setValue('Yes');
  ui_('✅ Folder + Restore Guide ban gaya.');
}

function menuCreateRestore() {
  const sh = SpreadsheetApp.getActive().getActiveSheet();
  const cm = colMap_();
  const r = sh.getActiveRange().getRow();
  if (r < 2) { ui_('Pehle project row select karo.'); return; }
  const row = sh.getRange(r, 1, 1, COLUMNS.length).getValues()[0];
  const b = {}; COLUMNS.forEach(function (c) { b[c.key] = row[cm[c.key] - 1]; });

  let folder = null;
  const url = row[cm.driveFolder - 1];
  if (url) { const m = String(url).match(/folders\/([\w-]+)/); if (m) folder = DriveApp.getFolderById(m[1]); }
  if (!folder) { ui_('Is row ka folder nahi mila. Pehle "Create folders" chalao.'); return; }

  const restoreUrl = createRestoreGuideDoc_(folder, row[cm.projectId - 1] || '', b);
  sh.getRange(r, cm.restoreDoc).setValue(restoreUrl);
  sh.getRange(r, cm.restoreGuide).setValue('Yes');
  ui_('✅ Restore Guide ban gaya.');
}

function menuShowForm() {
  const u = PropertiesService.getScriptProperties().getProperty('FORM_URL');
  ui_(u ? ('Add-Project Form:\n\n' + u + '\n\nPhone me kholo -> browser menu -> "Add to Home screen".')
        : 'Form abhi nahi bana. Pehle "First-time Setup" chalao.');
}

// ============================================================================
//  HELPERS
// ============================================================================
function ui_(msg)        { SpreadsheetApp.getUi().alert(msg); }
function colMap_()       { const m = {}; COLUMNS.forEach(function (c, i) { m[c.key] = i + 1; }); return m; }
function colLetter_(n)   { let s = ''; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; }
function sanitize_(s)    { return String(s || 'Untitled').replace(/[\\\/:*?"<>|]/g, '-').slice(0, 80); }
function getSub_(folder, name) { const it = folder.getFoldersByName(name); return it.hasNext() ? it.next() : folder; }
function moveTo_(fileId, folder) { const f = DriveApp.getFileById(fileId); f.moveTo(folder); return f; }
function parseDate_(v)   { if (!v) return ''; if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v) ? '' : v; const d = new Date(v); return isNaN(d) ? '' : d; }
function fmtDate_(d)     { if (!d) return ''; return Utilities.formatDate(new Date(d), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function daysUntil_(d)   { const day = 86400000; return Math.floor((new Date(d).setHours(0,0,0,0) - new Date().setHours(0,0,0,0)) / day); }
function getUserEmail_() { return Session.getEffectiveUser().getEmail() || Session.getActiveUser().getEmail(); }
