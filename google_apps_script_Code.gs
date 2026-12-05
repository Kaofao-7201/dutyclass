/**
 * ============================================================================
 * Smart Duty Monitor & Classroom Duty Quest RPG — Google Sheets + Drive Backend v2
 * พร้อมฐานข้อมูลผู้ใช้ (Users) + ตรวจล็อกอินฝั่ง Server (SHA-256)
 * โครงงานเพาะพันธุ์ปัญญา (ม.2/3)
 * ============================================================================
 * วิธีอัปเดตโค้ดเดิมโดยใช้ Web App URL เดิม:
 * 1. เปิด Google Sheets -> ส่วนขยาย (Extensions) -> Apps Script
 * 2. แทนที่โค้ดเดิมทั้งหมดด้วยไฟล์นี้ -> กดบันทึก (Ctrl+S)
 * 3. กด ทำให้ใช้งานได้ (Deploy) -> จัดการการทำให้ใช้งานได้ (Manage deployments)
 * 4. กดไอคอนดินสอ (Edit) -> ตรง "เวอร์ชัน (Version)" เลือก "เวอร์ชันใหม่ (New version)"
 * 5. กด ทำให้ใช้งานได้ (Deploy) -> ใช้ URL เดิมได้ทันที!
 * ============================================================================
 */

const SHEET_USERS = 'Users';
const SHEET_SCORES = 'Scores';
const SHEET_HISTORY = 'History';
const SHEET_STATE = 'State';
const DRIVE_FOLDER_NAME = 'SmartDuty_Photos';
const CHUNK_SIZE = 40000;
const HASH_SALT = 'SmartDutyM23_RPG_v2_Salt';

/**
 * รายชื่อตั้งต้นสำหรับสร้างชีต Users อัตโนมัติครั้งแรก
 * (หลังจากสร้างชีต Users แล้ว คุณครูสามารถเพิ่ม/ลบ/แก้ชื่อในชีต Users ได้โดยตรง)
 */
const DEFAULT_USERS_SEED = [
  { role: 'teacher', username: 'teacher',  no: 0, prefix: 'คุณครู', fname: 'ตุลา',    lname: '(ผู้ดูแลระบบ)', gender: 'M', defaultPass: '1234' },
  { role: 'teacher', username: 'teacher2', no: 0, prefix: 'คุณครู', fname: 'ฐิติรัตน์', lname: '(ผู้ดูแลระบบ)', gender: 'F', defaultPass: '1234' },
  { role: 'student', username: '7200', no: 1,  prefix: 'ด.ช.', fname: 'กันตพัศ',    lname: 'บุญพิทักษ์ทรัพย์', gender: 'M', defaultPass: '7200' },
  { role: 'student', username: '7201', no: 2,  prefix: 'ด.ช.', fname: 'คุณากร',     lname: 'เย็นคงคา',         gender: 'M', defaultPass: '7201' },
  { role: 'student', username: '7203', no: 3,  prefix: 'ด.ญ.', fname: 'จินตภัทร',   lname: 'ทินกร ณ อยุธยา',   gender: 'F', defaultPass: '7203' },
  { role: 'student', username: '7207', no: 4,  prefix: 'ด.ช.', fname: 'ชยาคมน์',    lname: 'งอนรถ ณ อยุธยา',   gender: 'M', defaultPass: '7207' },
  { role: 'student', username: '7210', no: 5,  prefix: 'ด.ญ.', fname: 'ชัญญารัชต์',  lname: 'เชาวนกระแสสินธุ์',  gender: 'F', defaultPass: '7210' },
  { role: 'student', username: '7226', no: 6,  prefix: 'ด.ช.', fname: 'ทิพากร',     lname: 'กรกมลพฤกษ์',       gender: 'M', defaultPass: '7226' },
  { role: 'student', username: '7232', no: 7,  prefix: 'ด.ญ.', fname: 'นภัสกนันท์',  lname: 'ยิ่งศิริชนนท์',      gender: 'F', defaultPass: '7232' },
  { role: 'student', username: '7244', no: 8,  prefix: 'ด.ช.', fname: 'พลาย',       lname: 'อุบลเดชประชารักษ์', gender: 'M', defaultPass: '7244' },
  { role: 'student', username: '7246', no: 9,  prefix: 'ด.ช.', fname: 'พาสิทธิ',    lname: 'สิทธินามสุวรรณ',    gender: 'M', defaultPass: '7246' },
  { role: 'student', username: '7249', no: 10, prefix: 'ด.ช.', fname: 'พิภู',       lname: 'มั่งมั่งมี',          gender: 'M', defaultPass: '7249' },
  { role: 'student', username: '7252', no: 11, prefix: 'ด.ช.', fname: 'ภควัฒน์',    lname: 'หุตามกูร',          gender: 'M', defaultPass: '7252' },
  { role: 'student', username: '7274', no: 12, prefix: 'ด.ช.', fname: 'สขภณ',      lname: 'มิ่งภัทรพล',        gender: 'M', defaultPass: '7274' },
  { role: 'student', username: '7277', no: 13, prefix: 'ด.ช.', fname: 'สหจักษ์',    lname: 'ชนะเกตุ',           gender: 'M', defaultPass: '7277' },
  { role: 'student', username: '7283', no: 14, prefix: 'ด.ช.', fname: 'อรรณพ์',     lname: 'ธัญญะโพธิ์',        gender: 'M', defaultPass: '7283' },
  { role: 'student', username: '7529', no: 15, prefix: 'ด.ช.', fname: 'จรณบูรณ์',   lname: 'อัมพุนันท์',         gender: 'M', defaultPass: '7529' },
  { role: 'student', username: '7531', no: 16, prefix: 'ด.ช.', fname: 'สิระ',       lname: 'สิริสิงห',           gender: 'M', defaultPass: '7531' },
  { role: 'student', username: '7532', no: 17, prefix: 'ด.ช.', fname: 'อชิระ',      lname: 'เจริญครองสกุล',     gender: 'M', defaultPass: '7532' },
  { role: 'student', username: '7590', no: 18, prefix: 'ด.ญ.', fname: 'ปรีย์นนท์',   lname: 'อัมพาดระการ',       gender: 'F', defaultPass: '7590' },
  { role: 'student', username: '7684', no: 19, prefix: 'ด.ญ.', fname: 'อภิรดา',     lname: 'พูลสวัสดิ์',         gender: 'F', defaultPass: '7684' },
  { role: 'student', username: '7714', no: 20, prefix: 'ด.ช.', fname: 'กรธัช',      lname: 'นิธิประภา',         gender: 'M', defaultPass: '7714' },
  { role: 'student', username: '7721', no: 21, prefix: 'ด.ช.', fname: 'บุญสมิทธิ์',  lname: 'อิทธิกุลเสฎฐ์',      gender: 'M', defaultPass: '7721' },
  { role: 'student', username: '7733', no: 22, prefix: 'ด.ญ.', fname: 'กมลชนก',    lname: 'ดำเนินงาม',         gender: 'F', defaultPass: '7733' },
  { role: 'student', username: '7737', no: 23, prefix: 'ด.ญ.', fname: 'พจนธารา',   lname: 'จรูญพงศ์',          gender: 'F', defaultPass: '7737' },
  { role: 'student', username: '7739', no: 24, prefix: 'ด.ญ.', fname: 'ศุภรดา',     lname: 'จางค์ประดิษฐา',     gender: 'F', defaultPass: '7739' },
  { role: 'student', username: '7740', no: 25, prefix: 'ด.ญ.', fname: 'สิรามล',     lname: 'กอเจริญ',           gender: 'F', defaultPass: '7740' },
  { role: 'student', username: '7819', no: 26, prefix: 'ด.ญ.', fname: 'อนนพัชร',    lname: 'วิชยาภัยบุนนาค',    gender: 'F', defaultPass: '7819' },
  { role: 'student', username: '8112', no: 27, prefix: 'ด.ญ.', fname: 'สุภิญญาดา',  lname: 'พะละศิลา',          gender: 'F', defaultPass: '8112' },
  { role: 'student', username: '8394', no: 28, prefix: 'ด.ญ.', fname: 'กัญญ์ภูรี',   lname: 'เตชะวุฒิพันธุ์',     gender: 'F', defaultPass: '8394' }
];

/**
 * แฮชรหัสผ่านด้วย SHA-256 + Salt (ฝั่ง Server)
 */
function hashPassword_(plain) {
  const raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    HASH_SALT + ':' + String(plain || ''),
    Utilities.Charset.UTF_8
  );
  const hex = raw.map(function (b) {
    const v = b < 0 ? b + 256 : b;
    return ('0' + v.toString(16)).slice(-2);
  }).join('');
  return 'sha256:' + hex;
}

/**
 * ตรวจสอบรหัสผ่าน (รองรับทั้งค่าที่แฮชแล้ว และกรณีคุณครูพิมพ์รหัส Plain Text เพื่อรีเซ็ตในชีต Users)
 */
function verifyPassword_(inputPlain, storedValue) {
  const input = String(inputPlain || '').trim();
  const stored = String(storedValue || '').trim();
  if (!input || !stored) return { valid: false, needsUpgrade: false };

  if (stored.indexOf('sha256:') === 0) {
    return { valid: hashPassword_(input) === stored, needsUpgrade: false };
  }
  // กรณีครูพิมพ์รหัสใหม่ตรงๆ ลงในชีต Users -> ตรวจผ่านแล้วอัปเกรดเป็น sha256 อัตโนมัติ
  return { valid: input === stored, needsUpgrade: input === stored };
}

/**
 * สร้างหรือดึงชีตทั้งหมดพร้อมจัดรูปแบบหัวตาราง
 */
function ensureSheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 0) Users Sheet (ฐานข้อมูลผู้ใช้งาน: ครู + นักเรียน 28 คน)
  let usersSheet = ss.getSheetByName(SHEET_USERS);
  if (!usersSheet) {
    usersSheet = ss.insertSheet(SHEET_USERS);
    const uHeaders = [
      'role', 'username', 'no', 'prefix', 'fname', 'lname', 'gender',
      'password', 'active', 'lastLogin'
    ];
    usersSheet.getRange(1, 1, 1, uHeaders.length).setValues([uHeaders]);
    styleHeaderRow_(usersSheet, uHeaders.length, '#065f46', '#ffffff');
    usersSheet.setFrozenRows(1);

    const seedRows = DEFAULT_USERS_SEED.map(function (u) {
      return [
        u.role,
        String(u.username),
        u.no,
        u.prefix,
        u.fname,
        u.lname,
        u.gender,
        hashPassword_(u.defaultPass),
        'TRUE',
        '-'
      ];
    });
    usersSheet.getRange(2, 1, seedRows.length, uHeaders.length).setValues(seedRows);
  }

  // 1) Scores Sheet (ตารางคะแนนนักเรียนสำหรับคุณครูเปิดดู/สรุปผล)
  let scoresSheet = ss.getSheetByName(SHEET_SCORES);
  if (!scoresSheet) {
    scoresSheet = ss.insertSheet(SHEET_SCORES);
    const headers = [
      'เลขที่', 'รหัสประจำตัว', 'คำนำหน้า', 'ชื่อ', 'นามสกุล',
      'เลเวล', 'ฉายา/ยศ', 'EXP', 'ทำเวรทั้งหมด', 'ส่งตรงเวลา',
      'Streak', 'ขาดเวร', 'อวตาร', 'อัปเดตล่าสุด'
    ];
    scoresSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    styleHeaderRow_(scoresSheet, headers.length, '#1e293b', '#fbbf24');
    scoresSheet.setFrozenRows(1);
  }

  // 2) History Sheet (บันทึกประวัติเวรและลิงก์รูปภาพใน Google Drive)
  let historySheet = ss.getSheetByName(SHEET_HISTORY);
  if (!historySheet) {
    historySheet = ss.insertSheet(SHEET_HISTORY);
    const headers = [
      'รหัสภารกิจ', 'รอบที่', 'เวลามอบหมาย',
      'ผู้พิทักษ์คนที่ 1', 'สถานะ 1', 'EXP 1', 'ลิงก์รูปถ่าย 1',
      'ผู้พิทักษ์คนที่ 2', 'สถานะ 2', 'EXP 2', 'ลิงก์รูปถ่าย 2'
    ];
    historySheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    styleHeaderRow_(historySheet, headers.length, '#0f172a', '#38bdf8');
    historySheet.setFrozenRows(1);
  }

  // 3) State Sheet (เก็บข้อมูล JSON กลางสำหรับซิงก์ระหว่างเครื่อง)
  let stateSheet = ss.getSheetByName(SHEET_STATE);
  if (!stateSheet) {
    stateSheet = ss.insertSheet(SHEET_STATE);
    stateSheet.getRange(1, 1, 1, 3).setValues([['key', 'value', 'updatedAt']]);
    styleHeaderRow_(stateSheet, 3, '#312e81', '#ffffff');
    stateSheet.setFrozenRows(1);
  }

  return { ss, usersSheet, scoresSheet, historySheet, stateSheet };
}

function styleHeaderRow_(sheet, numCols, bgHex, fgHex) {
  const range = sheet.getRange(1, 1, 1, numCols);
  range.setBackground(bgHex);
  range.setFontColor(fgHex);
  range.setFontWeight('bold');
  range.setHorizontalAlignment('center');
}

/**
 * อ่านรายชื่อผู้ใช้ทั้งหมดจากชีต Users (ภายใน Server)
 */
function readAllUsersInternal_(usersSheet) {
  const lastRow = usersSheet.getLastRow();
  if (lastRow < 2) return [];
  const rows = usersSheet.getRange(2, 1, lastRow - 1, 10).getValues();
  const list = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const role = String(r[0] || '').trim().toLowerCase();
    const username = String(r[1] || '').trim();
    if (!role || !username) continue;
    const activeVal = String(r[8] === '' ? 'TRUE' : r[8]).trim().toUpperCase();
    list.push({
      rowNumber: i + 2,
      role: role,
      username: username,
      id: username,
      no: Number(r[2] || 0),
      prefix: String(r[3] || '').trim(),
      fname: String(r[4] || '').trim(),
      lname: String(r[5] || '').trim(),
      gender: String(r[6] || 'M').trim().toUpperCase(),
      passwordStored: String(r[7] || '').trim(),
      active: activeVal !== 'FALSE' && activeVal !== '0' && activeVal !== 'NO',
      lastLogin: String(r[9] || '-')
    });
  }
  return list;
}

/**
 * ส่งรายชื่อผู้ใช้แบบปลอดภัยไปให้หน้าเว็บ (ตัดคอลัมน์รหัสผ่านออก 100%)
 */
function getPublicUsers_(usersSheet) {
  return readAllUsersInternal_(usersSheet)
    .filter(function (u) { return u.active; })
    .map(function (u) {
      return {
        role: u.role,
        username: u.username,
        id: u.username,
        no: u.no,
        prefix: u.prefix,
        fname: u.fname,
        lname: u.lname,
        gender: u.gender
      };
    });
}

/**
 * ตรวจสอบการเข้าสู่ระบบฝั่ง Server (ไม่ส่งรหัสผ่านลงหน้าเว็บ)
 */
function handleServerLogin_(usersSheet, payload) {
  const role = String(payload.role || '').trim().toLowerCase();
  const username = String(payload.username || '').trim();
  const password = String(payload.password || '').trim();
  if (!role || !password) {
    return { ok: false, error: 'กรุณากรอกข้อมูลให้ครบถ้วน' };
  }

  const users = readAllUsersInternal_(usersSheet).filter(function (u) {
    return u.active && u.role === role;
  });

  let matched = null;
  for (let i = 0; i < users.length; i++) {
    const u = users[i];
    // สำหรับนักเรียนต้องตรงทั้ง username (รหัสประจำตัว) และรหัสผ่าน
    // สำหรับคุณครู ถ้าไม่ได้ระบุ username จะตรวจกับบัญชีครูที่เปิดใช้งานทุกบัญชี
    if (role === 'student' && u.username !== username) continue;
    if (role === 'teacher' && username && u.username !== username) continue;

    const check = verifyPassword_(password, u.passwordStored);
    if (check.valid) {
      matched = u;
      if (check.needsUpgrade) {
        usersSheet.getRange(u.rowNumber, 8).setValue(hashPassword_(password));
      }
      break;
    }
  }

  if (!matched) {
    return {
      ok: false,
      error: role === 'teacher'
        ? 'รหัสผ่านคุณครูไม่ถูกต้อง'
        : 'รหัสผ่านนักเรียนไม่ถูกต้อง'
    };
  }

  const nowStr = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
  usersSheet.getRange(matched.rowNumber, 10).setValue(nowStr);

  return {
    ok: true,
    user: {
      role: matched.role,
      username: matched.username,
      id: matched.username,
      no: matched.no,
      prefix: matched.prefix,
      fname: matched.fname,
      lname: matched.lname,
      gender: matched.gender
    }
  };
}

/**
 * เปลี่ยนรหัสผ่านฝั่ง Server (รองรับทั้งคุณครูและนักเรียน)
 */
function handleChangePassword_(usersSheet, payload) {
  const role = String(payload.role || '').trim().toLowerCase();
  const username = String(payload.username || '').trim();
  const currentPassword = String(payload.currentPassword || '').trim();
  const newPassword = String(payload.newPassword || '').trim();

  if (newPassword.length < 4) {
    return { ok: false, error: 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร' };
  }

  const users = readAllUsersInternal_(usersSheet).filter(function (u) {
    return u.active && u.role === role;
  });

  let target = null;
  for (let i = 0; i < users.length; i++) {
    const u = users[i];
    if (username && u.username !== username) continue;
    if (!username && role === 'student') continue;

    // ถ้าส่ง currentPassword มา ให้ตรวจสอบก่อนเปลี่ยน
    if (currentPassword) {
      const check = verifyPassword_(currentPassword, u.passwordStored);
      if (check.valid) {
        target = u;
        break;
      }
    } else if (role === 'teacher' && u.username === (username || 'teacher')) {
      target = u;
      break;
    }
  }

  if (!target) {
    return { ok: false, error: 'รหัสผ่านเดิมไม่ถูกต้อง หรือไม่พบบัญชีผู้ใช้' };
  }

  usersSheet.getRange(target.rowNumber, 8).setValue(hashPassword_(newPassword));
  return { ok: true, username: target.username };
}

/**
 * สร้างหรือค้นหาโฟลเดอร์เก็บรูปใน Google Drive
 */
function getOrCreatePhotoFolder_() {
  const folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

/**
 * อ่าน JSON State จากชีต State (รองรับข้อมูลหลาย chunk)
 */
function readStoredState_(stateSheet) {
  const lastRow = stateSheet.getLastRow();
  if (lastRow < 2) {
    return { hasData: false, updatedAt: 0, state: null };
  }
  const rows = stateSheet.getRange(2, 1, lastRow - 1, 3).getValues();
  let updatedAt = 0;
  const chunks = [];

  for (let i = 0; i < rows.length; i++) {
    const key = String(rows[i][0] || '');
    const val = String(rows[i][1] || '');
    const ts = Number(rows[i][2] || 0);
    if (key === 'meta_updatedAt') {
      updatedAt = Number(val) || ts || 0;
    } else if (key.indexOf('state_chunk_') === 0) {
      const idx = parseInt(key.replace('state_chunk_', ''), 10) || 0;
      chunks[idx] = val;
    }
  }

  if (chunks.length === 0) {
    return { hasData: false, updatedAt: 0, state: null };
  }

  try {
    const parsed = JSON.parse(chunks.join(''));
    delete parsed.teacherPin; // ไม่ส่งรหัสผ่านกลับไปฝั่งเบราว์เซอร์
    return { hasData: true, updatedAt: updatedAt, state: parsed };
  } catch (err) {
    return { hasData: false, updatedAt: 0, state: null, parseError: String(err) };
  }
}

/**
 * เขียน JSON State ลงชีต State
 */
function writeStoredState_(stateSheet, stateObj, updatedAt) {
  const jsonStr = JSON.stringify(stateObj);
  const rows = [['meta_updatedAt', String(updatedAt), updatedAt]];

  let chunkIdx = 0;
  for (let pos = 0; pos < jsonStr.length; pos += CHUNK_SIZE) {
    rows.push(['state_chunk_' + chunkIdx, jsonStr.slice(pos, pos + CHUNK_SIZE), updatedAt]);
    chunkIdx++;
  }

  const lastRow = stateSheet.getLastRow();
  if (lastRow > 1) {
    stateSheet.getRange(2, 1, lastRow - 1, 3).clearContent();
  }
  stateSheet.getRange(2, 1, rows.length, 3).setValues(rows);
}

/**
 * อัปเดตชีต Scores
 */
function syncScoresSheet_(scoresSheet, studentsSummary) {
  if (!Array.isArray(studentsSummary) || studentsSummary.length === 0) return;
  const nowStr = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');

  const rows = studentsSummary.map(function (st) {
    return [
      st.no || '',
      String(st.id || ''),
      st.prefix || '',
      st.fname || '',
      st.lname || '',
      'Lv.' + (st.level || 1),
      st.rankTitle || '',
      Number(st.exp || 0),
      Number(st.totalDuties || 0),
      Number(st.onTimeCount || 0),
      Number(st.streak || 0),
      Number(st.missedCount || 0),
      st.avatar || '',
      nowStr
    ];
  });

  const lastRow = scoresSheet.getLastRow();
  if (lastRow > 1) {
    scoresSheet.getRange(2, 1, lastRow - 1, 14).clearContent();
  }
  scoresSheet.getRange(2, 1, rows.length, 14).setValues(rows);
}

/**
 * อัปเดตชีต History
 */
function syncHistorySheet_(historySheet, historyList) {
  if (!Array.isArray(historyList)) return;

  const formatSlotStatus = function (s) {
    if (!s) return '-';
    if (s.canceled) return 'ยกเลิกแล้ว';
    if (s.submitted) return 'ส่งแล้ว (' + (s.submittedTimeStr || '-') + ')';
    return 'รอส่งภาพ';
  };

  const formatSlotName = function (s) {
    if (!s) return '-';
    const p = s.title || s.prefix || '';
    const fn = s.name || s.fname || '';
    const ln = s.surname || s.lname || '';
    return 'เลขที่ ' + s.no + ' ' + p + fn + ' ' + ln;
  };

  const formatPhotoLink = function (s) {
    if (!s || !s.photoData) return '-';
    if (String(s.photoData).indexOf('http') === 0) {
      return s.driveViewUrl || s.photoData;
    }
    return '(เก็บภาพแบบ Local Base64)';
  };

  const rows = historyList.slice(0, 200).map(function (rec) {
    return [
      rec.id || '',
      rec.cycle || 1,
      rec.assignedTimeStr || '',
      formatSlotName(rec.s1),
      formatSlotStatus(rec.s1),
      Number((rec.s1 && rec.s1.expAwarded) || 0),
      formatPhotoLink(rec.s1),
      formatSlotName(rec.s2),
      formatSlotStatus(rec.s2),
      Number((rec.s2 && rec.s2.expAwarded) || 0),
      formatPhotoLink(rec.s2)
    ];
  });

  const lastRow = historySheet.getLastRow();
  if (lastRow > 1) {
    historySheet.getRange(2, 1, lastRow - 1, 11).clearContent();
  }
  if (rows.length > 0) {
    historySheet.getRange(2, 1, rows.length, 11).setValues(rows);
  }
}

/**
 * อัปโหลดรูปภาพ Base64 ลง Google Drive
 */
function uploadPhotoToDrive_(base64DataUrl, fileName) {
  const folder = getOrCreatePhotoFolder_();
  let mimeType = 'image/jpeg';
  let pureBase64 = String(base64DataUrl || '');

  const match = pureBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    mimeType = match[1];
    pureBase64 = match[2];
  }

  const bytes = Utilities.base64Decode(pureBase64);
  const safeName = (fileName || ('duty_' + Date.now() + '.jpg')).replace(/[^a-zA-Z0-9._-]/g, '_');
  const blob = Utilities.newBlob(bytes, mimeType, safeName);
  const file = folder.createFile(blob);

  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  const fileId = file.getId();
  return {
    fileId: fileId,
    photoUrl: 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1000',
    driveViewUrl: 'https://drive.google.com/file/d/' + fileId + '/view'
  };
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * HTTP GET — ดึงข้อมูลล่าสุด + รายชื่อผู้ใช้ (ไม่มีรหัสผ่าน)
 */
function doGet(e) {
  try {
    const sheets = ensureSheets_();
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'getState';
    const stored = readStoredState_(sheets.stateSheet);
    const publicUsers = getPublicUsers_(sheets.usersSheet);

    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        version: 'v2-users-db',
        sheetName: sheets.ss.getName(),
        userCount: publicUsers.length,
        hasData: stored.hasData,
        updatedAt: stored.updatedAt
      });
    }

    return jsonResponse_({
      ok: true,
      version: 'v2-users-db',
      sheetName: sheets.ss.getName(),
      hasData: stored.hasData,
      updatedAt: stored.updatedAt,
      state: stored.state,
      users: publicUsers
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

/**
 * HTTP POST — login / changePassword / uploadPhoto / saveState / ping
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const bodyText = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const payload = JSON.parse(bodyText);
    const action = payload.action || 'saveState';
    const sheets = ensureSheets_();

    if (action === 'ping') {
      const stored = readStoredState_(sheets.stateSheet);
      return jsonResponse_({
        ok: true,
        version: 'v2-users-db',
        sheetName: sheets.ss.getName(),
        userCount: getPublicUsers_(sheets.usersSheet).length,
        hasData: stored.hasData,
        updatedAt: stored.updatedAt
      });
    }

    if (action === 'login') {
      return jsonResponse_(handleServerLogin_(sheets.usersSheet, payload));
    }

    if (action === 'changePassword') {
      return jsonResponse_(handleChangePassword_(sheets.usersSheet, payload));
    }

    if (action === 'uploadPhoto') {
      if (!payload.dataUrl) {
        return jsonResponse_({ ok: false, error: 'Missing dataUrl' });
      }
      const uploaded = uploadPhotoToDrive_(payload.dataUrl, payload.fileName);
      return jsonResponse_({
        ok: true,
        fileId: uploaded.fileId,
        photoUrl: uploaded.photoUrl,
        driveViewUrl: uploaded.driveViewUrl
      });
    }

    if (action === 'saveState') {
      const nowTs = Date.now();
      const incomingState = payload.state || {};
      const cleanedState = {
        cycle: incomingState.cycle || 1,
        assignedIds: incomingState.assignedIds || [],
        currentAssignment: incomingState.currentAssignment || null,
        history: Array.isArray(incomingState.history) ? incomingState.history.slice(0, 100) : [],
        profiles: incomingState.profiles || {}
      };

      writeStoredState_(sheets.stateSheet, cleanedState, nowTs);
      syncScoresSheet_(sheets.scoresSheet, payload.studentsSummary || []);
      syncHistorySheet_(sheets.historySheet, cleanedState.history);

      return jsonResponse_({
        ok: true,
        sheetName: sheets.ss.getName(),
        updatedAt: nowTs
      });
    }

    return jsonResponse_({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
