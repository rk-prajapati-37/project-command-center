/**
 * ============================================================================
 *  PROJECT VAULT — WEB APP (login + dashboard + create project + recovery)
 * ============================================================================
 *  Works together WITH Code.gs (reuses its functions).
 *
 *  Security:
 *   - Passwords are stored SHA-256 + salt hashed (never plain text)
 *   - After login a 7-day session token is kept in the "Web Sessions" sheet
 *   - "Web Users" + "Web Sessions" sheets are HIDDEN
 *
 *  Password recovery:
 *   - Every user has an Email
 *   - "Forgot password?" -> 6-digit code on email (15 min) -> set new password
 *   - An Admin can reset any user's password (inside the app)
 *   - Owner fallback: run the function `ownerResetPassword` from this editor
 * ============================================================================
 */

const WEB = {
  USERS_SHEET:   'Web Users',
  SESSION_SHEET: 'Web Sessions',
  SESSION_DAYS:  7,
  OTP_MINUTES:   15
};

// ----------------------------- Entry point ---------------------------------
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Project Command Center')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ----------------------------- Sheets (with migration) ---------------------
function ensureWebSheets_() {
  const ss = SpreadsheetApp.getActive();
  const UH = ['Username', 'Name', 'Email', 'Role', 'Salt', 'Hash', 'Active', 'Created'];
  let u = ss.getSheetByName(WEB.USERS_SHEET);
  if (!u) {
    u = ss.insertSheet(WEB.USERS_SHEET);
    u.getRange(1, 1, 1, UH.length).setValues([UH])
      .setFontWeight('bold').setBackground('#1f3864').setFontColor('#ffffff');
    u.hideColumns(5, 2); // Salt + Hash
    u.hideSheet();
  } else {
    // Add the 'Email' column to an older sheet if it is missing
    const hdr = u.getRange(1, 1, 1, Math.max(u.getLastColumn(), 1)).getValues()[0];
    if (hdr.indexOf('Email') === -1) {
      if (u.getLastRow() < 2) {
        u.clear();
        u.getRange(1, 1, 1, UH.length).setValues([UH])
          .setFontWeight('bold').setBackground('#1f3864').setFontColor('#ffffff');
        u.hideColumns(5, 2);
      } else {
        u.insertColumnAfter(2);
        u.getRange(1, 3).setValue('Email');
      }
    }
  }
  let s = ss.getSheetByName(WEB.SESSION_SHEET);
  if (!s) {
    s = ss.insertSheet(WEB.SESSION_SHEET);
    s.getRange(1, 1, 1, 4).setValues([['Token', 'Username', 'Expires', 'Created']])
      .setFontWeight('bold').setBackground('#1f3864').setFontColor('#ffffff');
    s.hideSheet();
  }
  return { users: u, sessions: s };
}
function web_userCols_(u) {
  const hdr = u.getRange(1, 1, 1, u.getLastColumn()).getValues()[0];
  const m = {}; hdr.forEach(function (h, i) { m[String(h).trim()] = i + 1; }); return m;
}

// ----------------------------- Crypto helpers ------------------------------
function web_newSalt_()  { return Utilities.getUuid(); }
function web_newToken_() { return Utilities.getUuid() + Utilities.getUuid().replace(/-/g, ''); }
function web_hash_(password, salt) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, salt + '::' + password, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xFF).toString(16)).slice(-2); }).join('');
}
function web_maskEmail_(e) {
  const p = String(e || '').split('@');
  if (p.length < 2) return '***';
  const n = p[0];
  return (n.length <= 2 ? n.charAt(0) + '*' : n.slice(0, 2) + '***') + '@' + p[1];
}

// ----------------------------- User helpers --------------------------------
function web_userCount_() { return Math.max(0, ensureWebSheets_().users.getLastRow() - 1); }

function web_findUser_(username) {
  const u = ensureWebSheets_().users;
  const cols = web_userCols_(u);
  const last = u.getLastRow();
  if (last < 2) return null;
  const data = u.getRange(2, 1, last - 1, u.getLastColumn()).getValues();
  const key = String(username || '').trim().toLowerCase();
  for (let i = 0; i < data.length; i++) {
    if (String(data[i][cols.Username - 1]).trim().toLowerCase() === key) {
      return {
        row: i + 2,
        username: data[i][cols.Username - 1], name: data[i][cols.Name - 1],
        email: cols.Email ? data[i][cols.Email - 1] : '', role: data[i][cols.Role - 1],
        salt: data[i][cols.Salt - 1], hash: data[i][cols.Hash - 1],
        active: data[i][cols.Active - 1], created: data[i][cols.Created - 1]
      };
    }
  }
  return null;
}

function web_addUser_(username, password, name, role, email) {
  username = String(username || '').trim();
  if (!username || !password)      throw new Error('Username and password are both required.');
  if (username.length < 3)         throw new Error('Username must be at least 3 characters.');
  if (String(password).length < 6) throw new Error('Password must be at least 6 characters.');
  if (web_findUser_(username))     throw new Error('This username already exists.');
  const u = ensureWebSheets_().users, cols = web_userCols_(u);
  const salt = web_newSalt_();
  const rowArr = new Array(u.getLastColumn()).fill('');
  rowArr[cols.Username - 1] = username;
  rowArr[cols.Name - 1]     = name || username;
  if (cols.Email) rowArr[cols.Email - 1] = String(email || '').trim();
  rowArr[cols.Role - 1]     = role || 'User';
  rowArr[cols.Salt - 1]     = salt;
  rowArr[cols.Hash - 1]     = web_hash_(password, salt);
  rowArr[cols.Active - 1]   = 'Yes';
  rowArr[cols.Created - 1]  = new Date();
  u.appendRow(rowArr);
  return { ok: true, username: username };
}

function web_setPassword_(user, newPassword) {
  const u = ensureWebSheets_().users, cols = web_userCols_(u);
  const salt = web_newSalt_();
  u.getRange(user.row, cols.Salt).setValue(salt);
  u.getRange(user.row, cols.Hash).setValue(web_hash_(newPassword, salt));
}

// ----------------------------- Auth (called from page) ---------------------
function webStatus() { return { hasUsers: web_userCount_() > 0 }; }

function webCreateFirstAdmin(username, password, name, email) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    if (web_userCount_() > 0) return { ok: false, error: 'An admin already exists. Please log in.' };
    web_addUser_(username, password, name || username, 'Admin', email);
  } catch (e) {
    return { ok: false, error: e.message };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
  return webLogin(username, password);
}

function webLogin(username, password) {
  const user = web_findUser_(username);
  if (!user || String(user.active).toLowerCase() !== 'yes')
    return { ok: false, error: 'Incorrect username or password.' };
  if (web_hash_(password, user.salt) !== user.hash)
    return { ok: false, error: 'Incorrect username or password.' };
  const token = web_newToken_();
  ensureWebSheets_().sessions.appendRow(
    [token, user.username, new Date(Date.now() + WEB.SESSION_DAYS * 86400000), new Date()]);
  return { ok: true, token: token, user: { username: user.username, name: user.name, role: user.role } };
}

function web_auth_(token) {
  if (!token) return null;
  const s = ensureWebSheets_().sessions;
  const last = s.getLastRow();
  if (last < 2) return null;
  const data = s.getRange(2, 1, last - 1, 3).getValues();
  const now = Date.now();
  for (let i = 0; i < data.length; i++) {
    if (data[i][0] === token) {
      if (new Date(data[i][2]).getTime() < now) return null;
      const user = web_findUser_(data[i][1]);
      if (!user || String(user.active).toLowerCase() !== 'yes') return null;
      return { username: user.username, name: user.name, role: user.role };
    }
  }
  return null;
}

function webCheckSession(token) { const u = web_auth_(token); return u ? { ok: true, user: u } : { ok: false }; }

function webLogout(token) {
  const s = ensureWebSheets_().sessions, last = s.getLastRow();
  if (last >= 2) {
    const data = s.getRange(2, 1, last - 1, 1).getValues();
    for (let i = 0; i < data.length; i++) if (data[i][0] === token) { s.deleteRow(i + 2); break; }
  }
  return { ok: true };
}

function webGetMe(token) {
  const auth = web_auth_(token);
  if (!auth) return { ok: false, error: 'Session expired.' };
  const user = web_findUser_(auth.username);
  return { ok: true, me: { username: user.username, name: user.name, role: user.role, email: user.email || '' } };
}

function webSetMyEmail(token, email) {
  const auth = web_auth_(token);
  if (!auth) return { ok: false, error: 'Session expired.' };
  const user = web_findUser_(auth.username);
  const u = ensureWebSheets_().users, cols = web_userCols_(u);
  if (!cols.Email) return { ok: false, error: 'Email column is missing.' };
  u.getRange(user.row, cols.Email).setValue(String(email || '').trim());
  return { ok: true };
}

// ----------------------------- Password recovery ---------------------------
function webRequestReset(username) {
  const user = web_findUser_(username);
  if (!user) return { ok: false, error: 'This username was not found.' };
  const email = String(user.email || '').trim();
  if (!email) return { ok: false, error: 'No email on this account. Please ask an admin to reset it.' };

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const rec = { otp: otp, exp: Date.now() + WEB.OTP_MINUTES * 60000 };
  PropertiesService.getScriptProperties().setProperty('pv_reset_' + user.username.toLowerCase(), JSON.stringify(rec));
  try {
    MailApp.sendEmail(email, 'Project Command Center — Password reset code',
      'Your password reset code is: ' + otp + '\n\n' +
      'It is valid for ' + WEB.OTP_MINUTES + ' minutes.\n' +
      'If you did not request this, please ignore this email.\n\n— Project Command Center');
  } catch (e) {
    return { ok: false, error: 'Could not send email: ' + e.message };
  }
  return { ok: true, hint: web_maskEmail_(email) };
}

function webResetPassword(username, otp, newPassword) {
  const user = web_findUser_(username);
  if (!user) return { ok: false, error: 'Username not found.' };
  const props = PropertiesService.getScriptProperties();
  const raw = props.getProperty('pv_reset_' + user.username.toLowerCase());
  if (!raw) return { ok: false, error: 'No reset code found. Please request a new code.' };
  const rec = JSON.parse(raw);
  if (Date.now() > rec.exp)               return { ok: false, error: 'Code expired. Please request a new code.' };
  if (String(otp).trim() !== rec.otp)     return { ok: false, error: 'Incorrect code.' };
  if (String(newPassword || '').length < 6) return { ok: false, error: 'New password must be at least 6 characters.' };
  web_setPassword_(user, newPassword);
  props.deleteProperty('pv_reset_' + user.username.toLowerCase());
  return { ok: true };
}

// ----------------------------- Config / Projects ---------------------------
function webGetConfig(token) {
  if (!web_auth_(token)) return { ok: false, error: 'Session expired. Please log in again.' };
  return { ok: true, categories: CATEGORIES, ownerships: OWNERSHIPS, statuses: STATUSES };
}

function webGetProjects(token) {
  if (!web_auth_(token)) return { ok: false, error: 'Session expired. Please log in again.' };
  const sh = SpreadsheetApp.getActive().getSheetByName(CONFIG.SHEET_NAME);
  const cm = colMap_(), out = [], last = sh.getLastRow();
  if (last >= 2) {
    sh.getRange(2, 1, last - 1, COLUMNS.length).getValues().forEach(function (r) {
      if (!r[cm.projectId - 1]) return;
      out.push({
        id: r[cm.projectId - 1], name: r[cm.projectName - 1], category: r[cm.category - 1],
        status: r[cm.status - 1], client: r[cm.clientName - 1], website: r[cm.websiteUrl - 1],
        health: r[cm.healthStatus - 1], healthNotes: r[cm.healthNotes - 1],
        domainExpiry: fmtDate_(r[cm.domainExpiry - 1]), hostingExpiry: fmtDate_(r[cm.hostingExpiry - 1]),
        folder: r[cm.driveFolder - 1]
      });
    });
  }
  out.reverse();
  return { ok: true, projects: out };
}

function webCreateProject(token, data) {
  const auth = web_auth_(token);
  if (!auth) return { ok: false, error: 'Session expired. Please log in again.' };
  data = data || {};
  if (!String(data.projectName || '').trim()) return { ok: false, error: 'Project Name is required.' };

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const sh = SpreadsheetApp.getActive().getSheetByName(CONFIG.SHEET_NAME), cm = colMap_();
    const byKey = {};
    COLUMNS.forEach(function (c) {
      if (c.form && (c.key in data)) byKey[c.key] = (c.type === 'date') ? parseDate_(data[c.key]) : data[c.key];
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
    return { ok: true, id: projectId, folder: folder.getUrl() };
  } catch (e) {
    return { ok: false, error: e.message };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

// ----------------------------- Admin: manage users -------------------------
function webListUsers(token) {
  const auth = web_auth_(token);
  if (!auth) return { ok: false, error: 'Session expired.' };
  if (auth.role !== 'Admin') return { ok: false, error: 'Only an admin can view users.' };
  const u = ensureWebSheets_().users, cols = web_userCols_(u), last = u.getLastRow(), out = [];
  if (last >= 2) {
    u.getRange(2, 1, last - 1, u.getLastColumn()).getValues().forEach(function (r) {
      out.push({
        username: r[cols.Username - 1], name: r[cols.Name - 1],
        email: cols.Email ? r[cols.Email - 1] : '', role: r[cols.Role - 1], active: r[cols.Active - 1]
      });
    });
  }
  return { ok: true, users: out };
}

function webAddUser(token, username, password, name, role, email) {
  const auth = web_auth_(token);
  if (!auth) return { ok: false, error: 'Session expired.' };
  if (auth.role !== 'Admin') return { ok: false, error: 'Only an admin can add users.' };
  try { web_addUser_(username, password, name, role === 'Admin' ? 'Admin' : 'User', email); return { ok: true }; }
  catch (e) { return { ok: false, error: e.message }; }
}

function webSetUserActive(token, username, active) {
  const auth = web_auth_(token);
  if (!auth || auth.role !== 'Admin') return { ok: false, error: 'Admin only.' };
  if (String(username).toLowerCase() === auth.username.toLowerCase())
    return { ok: false, error: "You can't disable yourself." };
  const user = web_findUser_(username);
  if (!user) return { ok: false, error: 'User not found.' };
  const u = ensureWebSheets_().users, cols = web_userCols_(u);
  u.getRange(user.row, cols.Active).setValue(active ? 'Yes' : 'No');
  return { ok: true };
}

function webAdminResetPassword(token, username, newPassword) {
  const auth = web_auth_(token);
  if (!auth || auth.role !== 'Admin') return { ok: false, error: 'Admin only.' };
  if (String(newPassword || '').length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
  const user = web_findUser_(username);
  if (!user) return { ok: false, error: 'User not found.' };
  web_setPassword_(user, newPassword);
  return { ok: true };
}

function webChangeMyPassword(token, oldPassword, newPassword) {
  const auth = web_auth_(token);
  if (!auth) return { ok: false, error: 'Session expired.' };
  const user = web_findUser_(auth.username);
  if (!user || web_hash_(oldPassword, user.salt) !== user.hash)
    return { ok: false, error: 'Current password is incorrect.' };
  if (String(newPassword || '').length < 6) return { ok: false, error: 'New password must be at least 6 characters.' };
  web_setPassword_(user, newPassword);
  return { ok: true };
}

// ----------------------------- Owner fallback (run from editor) ------------
// If everyone is locked out: run this function from the Apps Script editor.
function ownerResetPassword() {
  const ui = SpreadsheetApp.getUi();
  const r1 = ui.prompt('Password Reset', 'Username to reset:', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  const user = web_findUser_(r1.getResponseText().trim());
  if (!user) { ui.alert('User not found.'); return; }
  const r2 = ui.prompt('Password Reset', 'New password (at least 6 characters):', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  if (r2.getResponseText().length < 6) { ui.alert('Password must be at least 6 characters.'); return; }
  web_setPassword_(user, r2.getResponseText());
  ui.alert('Password for "' + user.username + '" has been reset.');
}
