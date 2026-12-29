/**
 * ============================================================================
 * GOOGLE APPS SCRIPT — FREE GOOGLE DRIVE + GOOGLE SHEETS MEMORY WALL BACKEND
 * ============================================================================
 * Setup Instructions (2 Minutes, 100% Free):
 * 1. Create a new Google Sheet (https://sheets.new) and rename the tab to "Memories".
 * 2. In Row 1, add these headers:
 *    Timestamp | ID | Author | MemoryWith | Caption | FileId | ImageUrl | Approved | Shared
 * 3. Go to Extensions -> Apps Script, delete any starter code, and paste this
 *    entire file. Save the project.
 * 4. Click Deploy -> New deployment -> Select type: "Web app".
 *    - Description: "Wedding Memory Wall"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 *    (Click "Authorize access" -> Advanced -> Go to project -> Allow Drive & Sheets.)
 * 5. Copy the generated Web App URL (https://script.google.com/macros/s/.../exec)
 *    and paste it into config.js -> memoryWall.uploadWebhookUrl
 *
 * MODERATION: each new entry gets an unticked checkbox in column H ("Approved").
 * It appears on the public wall only after you tick that box. Rows that existed
 * before this feature have an empty cell there and stay visible; type FALSE to hide one.
 *
 * PHOTO PRIVACY: a photo stays private in Drive until its entry is approved. The next
 * visit to the wall then shares it by link; unticking the box makes it private again.
 * The script keeps track of this in column I ("Shared") — please do not edit that column.
 * Keep the Drive folder itself on "Restricted", or every photo inside it stays viewable.
 *
 * DOWNLOAD RECORDS: each invitation card a guest downloads adds a row to a "Downloads"
 * tab, which this script creates. Nothing on the public site shows that tab. For Excel:
 * open the tab, then File -> Download -> Microsoft Excel (.xlsx).
 *
 * UPDATING AN EXISTING DEPLOYMENT (keeps the same URL): paste this file over the old
 * code, save, then Deploy -> Manage deployments -> pencil icon -> Version: "New version"
 * -> Deploy.
 *
 * Uploaded photos are saved automatically inside a Google Drive folder named
 * "Sushant-Deepika-Wedding-Memories" (or set DRIVE_FOLDER_ID below).
 */

var DRIVE_FOLDER_NAME = "Sushant-Deepika-Wedding-Memories";
var DRIVE_FOLDER_ID = "1ulO5U_CmOK-8lRzmvNGFuKWso-n2UxVJ";
var APPROVED_COL = 8; // Column H
var SHARED_COL = 9; // Column I, managed by this script
var MAX_IMAGE_BYTES = 6 * 1024 * 1024; // the site sends about 1-2 MB per photo
var MAX_ENTRIES = 1000; // stops a flood of junk from filling the Drive; raise if needed
var MAX_DOWNLOADS = 5000; // rows kept in the "Downloads" tab
var MAX_SHARING_CHANGES = 20; // per visit, so the wall never takes too long to load

function getOrCreateFolder_() {
  if (DRIVE_FOLDER_ID) {
    var cleanId = DRIVE_FOLDER_ID.replace(/^.*\/folders\//, "").split(/[?#]/)[0].trim();
    return DriveApp.getFolderById(cleanId);
  }
  var folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

function getMemoriesSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Memories") || ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Timestamp", "ID", "Author", "MemoryWith", "Caption", "FileId", "ImageUrl", "Approved", "Shared"]);
  } else {
    if (!sheet.getRange(1, APPROVED_COL).getValue()) sheet.getRange(1, APPROVED_COL).setValue("Approved");
    if (!sheet.getRange(1, SHARED_COL).getValue()) sheet.getRange(1, SHARED_COL).setValue("Shared");
  }
  return sheet;
}

function json_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function hasEntry_(sheet, id) {
  return Boolean(id) &&
    sheet.getRange("B:B").createTextFinder(id).matchEntireCell(true).findNext() !== null;
}

// Checks the real file contents, not just the type the sender claims.
function looksLikeImage_(bytes, mimeType) {
  var at = function (i) { return bytes[i] & 0xff; };
  return mimeType === "image/png"
    ? at(0) === 0x89 && at(1) === 0x50 && at(2) === 0x4e && at(3) === 0x47
    : at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff;
}

// Trims guest text and stops Sheets from running it as a formula.
function cleanText_(value, maxLength) {
  var text = String(value || "").trim().slice(0, maxLength);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

var GUEST_TYPES = { male: "Male (Shree)", married: "Married woman (Shrimati)", unmarried: "Unmarried woman (Sushree)", couple: "Couple" };
var INVITATIONS = ["Party", "Janti", "Chulainimto"];

// Records one downloaded invitation card. Only known values are stored, plus the typed name.
function recordDownload_(payload) {
  var name = cleanText_(payload.name, 60);
  if (!name || !GUEST_TYPES.hasOwnProperty(payload.guestType) || INVITATIONS.indexOf(payload.invitation) === -1) {
    return json_({ ok: false, error: "Invalid download record" });
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Downloads");
    if (!sheet) {
      sheet = ss.insertSheet("Downloads", ss.getSheets().length); // last, so "Memories" stays first
      sheet.appendRow(["Downloaded at", "Name typed", "Guest type", "Invitation", "Language"]);
      sheet.setFrozenRows(1);
      sheet.getRange("A2:A").setNumberFormat("yyyy-mm-dd hh:mm");
    }
    if (sheet.getLastRow() > MAX_DOWNLOADS) return json_({ ok: false, error: "Download list is full" });
    sheet.appendRow([new Date(), name, GUEST_TYPES[payload.guestType], payload.invitation, payload.language === "en" ? "English" : "Nepali"]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function doPost(e) {
  var file = null;
  try {
    var payload = JSON.parse((e.postData && e.postData.contents) || "{}");
    if (payload.kind === "download") return recordDownload_(payload);
    var dataUrl = String(payload.image || "");
    var caption = cleanText_(payload.caption, 1000);
    var entryId = cleanText_(payload.id, 40);
    var fileId = "";
    var imageUrl = "";

    if (!dataUrl && !caption) return json_({ ok: false, error: "Empty entry" });

    // A retry after a lost reply: this entry is already saved.
    var sheet = getMemoriesSheet_();
    if (hasEntry_(sheet, entryId)) return json_({ ok: true, pending: true, id: payload.id });
    if (sheet.getLastRow() > MAX_ENTRIES) return json_({ ok: false, error: "Memory wall is full" });

    if (dataUrl) {
      if (dataUrl.length > MAX_IMAGE_BYTES * 1.4) return json_({ ok: false, error: "Image too large" });
      var comma = dataUrl.indexOf(",");
      var type = dataUrl.slice(0, comma).match(/^data:(image\/(?:jpeg|png));base64$/);
      if (!type) return json_({ ok: false, error: "Invalid image payload" });

      var mimeType = type[1];
      var bytes = Utilities.base64Decode(dataUrl.slice(comma + 1));
      if (bytes.length > MAX_IMAGE_BYTES) return json_({ ok: false, error: "Image too large" });
      if (!looksLikeImage_(bytes, mimeType)) return json_({ ok: false, error: "Invalid image payload" });

      var ext = mimeType === "image/png" ? "png" : "jpg";
      var safeName = function (value) { return String(value).replace(/[^a-zA-Z0-9_-]/g, "_"); };
      var fileName = "Memory_" + safeName(payload.author || "Guest").slice(0, 24) +
        "_" + safeName(entryId || Date.now()) + "." + ext;

      // The photo stays private until its entry is approved (see doGet).
      file = getOrCreateFolder_().createFile(Utilities.newBlob(bytes, mimeType, fileName));
      fileId = file.getId();
      imageUrl = "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w1000";
    }

    // Lock so two guests posting together cannot mix up each other's rows.
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      // Check again: the first attempt may have finished while this photo was uploading.
      if (hasEntry_(sheet, entryId)) {
        if (file) file.setTrashed(true);
        return json_({ ok: true, pending: true, id: payload.id });
      }
      sheet.appendRow([
        new Date(),
        entryId || String(Date.now()),
        cleanText_(payload.author, 80) || "शुभचिन्तक",
        cleanText_(payload.memoryWith, 40) || "दुवैजनासँग",
        caption,
        fileId,
        imageUrl,
        false,
        fileId ? false : ""
      ]);
      file = null; // saved: a later error must not delete the photo
      sheet.getRange(sheet.getLastRow(), APPROVED_COL).insertCheckboxes();
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    return json_({ ok: true, pending: true, id: payload.id, fileId: fileId, imageUrl: imageUrl });
  } catch (err) {
    // Do not leave behind a photo that has no row in the sheet.
    if (file) {
      try { file.setTrashed(true); } catch (_) {}
    }
    return json_({ ok: false, error: err.toString() });
  }
}

// Makes a photo's Drive sharing match its approval, and records it in column I.
function setPhotoShared_(sheet, rowNumber, fileId, shared) {
  try {
    var file = DriveApp.getFileById(fileId);
    if (shared) {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } else {
      file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.EDIT);
    }
    sheet.getRange(rowNumber, SHARED_COL).setValue(shared);
  } catch (err) {
    // For example a photo deleted from Drive: the rest of the wall must still load.
    console.warn("Sharing not updated for row " + rowNumber + ": " + err);
  }
}

function doGet() {
  try {
    var sheet = getMemoriesSheet_();
    var rows = sheet.getDataRange().getValues();
    var memories = [];
    var sharingChanges = 0;

    // Skip header row; return newest first (both photos and blessing notes)
    for (var i = rows.length - 1; i >= 1; i--) {
      var r = rows[i];
      if (!r[4] && !r[6]) continue;
      var approved = r[APPROVED_COL - 1];
      var isOldRow = approved === "" || approved === undefined;
      var isVisible = approved === true || isOldRow;
      if (isVisible && memories.length >= 30) continue;

      if (r[5] && r[SHARED_COL - 1] !== isVisible && sharingChanges < MAX_SHARING_CHANGES) {
        setPhotoShared_(sheet, i + 1, r[5], isVisible);
        sharingChanges++;
      }
      if (!isVisible) continue;

      memories.push({
        createdAt: r[0],
        id: r[1],
        author: r[2],
        memoryWith: r[3],
        caption: r[4] || "",
        image: r[6] || ""
      });
    }

    return json_({ ok: true, memories: memories });
  } catch (err) {
    return json_({ ok: false, error: err.toString(), memories: [] });
  }
}
