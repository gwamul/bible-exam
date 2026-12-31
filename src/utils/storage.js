// 브라우저 localStorage 전용 저장소 (무로그인 Zero-Auth)
const KEYS = {
  WRONG_IDS: 'bible_exam_wrong_ids_v1',
  BOOKMARK_IDS: 'bible_exam_bookmark_ids_v1',
  SOLVED_IDS: 'bible_exam_solved_ids_v1',
  EXAM_HISTORY: 'bible_exam_history_v1',
  FONT_SIZE: 'bible_exam_font_size_v1',
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장 공간 부족 또는 시크릿 모드 예외 무시
  }
}

export function loadWrongIds() {
  const arr = safeRead(KEYS.WRONG_IDS, []);
  return Array.isArray(arr) ? arr : [];
}

export function saveWrongIds(ids) {
  safeWrite(KEYS.WRONG_IDS, Array.from(new Set(ids)));
}

export function loadBookmarkIds() {
  const arr = safeRead(KEYS.BOOKMARK_IDS, []);
  return Array.isArray(arr) ? arr : [];
}

export function saveBookmarkIds(ids) {
  safeWrite(KEYS.BOOKMARK_IDS, Array.from(new Set(ids)));
}

export function loadSolvedIds() {
  const arr = safeRead(KEYS.SOLVED_IDS, []);
  return Array.isArray(arr) ? arr : [];
}

export function saveSolvedIds(ids) {
  safeWrite(KEYS.SOLVED_IDS, Array.from(new Set(ids)));
}

export function loadExamHistory() {
  const arr = safeRead(KEYS.EXAM_HISTORY, []);
  return Array.isArray(arr) ? arr : [];
}

export function saveExamHistory(history) {
  // 최근 20회 기록만 유지
  safeWrite(KEYS.EXAM_HISTORY, history.slice(0, 20));
}

export function loadFontSize() {
  try {
    const v = window.localStorage.getItem(KEYS.FONT_SIZE);
    if (v === 'normal' || v === 'large' || v === 'xlarge') return v;
  } catch {
    // ignore
  }
  return 'normal';
}

export function saveFontSize(size) {
  try {
    window.localStorage.setItem(KEYS.FONT_SIZE, size);
  } catch {
    // ignore
  }
}
