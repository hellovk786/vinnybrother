/**
 * Vinny Brother — Google Apps Script Web App Receiver
 * Connects your static website forms (index.html & contact.html) directly
 * to your Google Sheet ("Website Leads" tab).
 *
 * SETUP (1-Minute Steps):
 * 1. Open your Google Sheet -> Extensions -> Apps Script
 * 2. Delete any default code and paste this entire file, then click Save
 * 3. Click Deploy -> New deployment -> Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Click Deploy, authorize when prompted, copy the Web App URL (.../exec)
 * 5. Paste that URL into GOOGLE_SHEET_WEBHOOK_URL inside assets/js/app.js
 */

const SPREADSHEET_ID = '1RIxR7bEyHYX2JA5SOLLYP5c4GzvnvVIUn_jlj6Y4t2U';
const LEADS_SHEET_NAME = 'Website Leads';
const HEADERS = [
  'Ref ID',
  'Submitted At (IST)',
  'Name',
  'Mobile Number',
  'Email ID',
  'Address',
  'Message / Services',
  'Source Page',
  'Status',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(LEADS_SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(LEADS_SHEET_NAME);
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }

    const payload = parsePayload_(e);
    const nowIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');

    const row = [
      payload.refId || ('VB-' + Math.random().toString(36).slice(2, 7).toUpperCase()),
      nowIst,
      payload.name || '',
      payload.phone || '',
      payload.email || '',
      payload.address || '',
      payload.message || payload.goal || '',
      payload.sourcePage || '',
      'New Lead',
    ];

    sheet.appendRow(row);

    return jsonResponse_({
      ok: true,
      refId: row[0],
      sheet: LEADS_SHEET_NAME,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'Vinny Brother Lead Receiver',
    targetSheet: LEADS_SHEET_NAME,
  });
}

function parsePayload_(e) {
  if (e && e.parameter && Object.keys(e.parameter).length > 0) {
    return e.parameter;
  }
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (_) {
      return {};
    }
  }
  return {};
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
