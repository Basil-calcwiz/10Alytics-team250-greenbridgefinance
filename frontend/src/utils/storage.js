const HIST = 'greenbridge_history_v1';
const BOOK = 'greenbridge_bookmarks_v1';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: ignore */
  }
}

export const loadHistory = () => read(HIST, []);

export function saveToHistory(entry) {
  const list = [entry, ...loadHistory().filter((e) => e.id !== entry.id)].slice(0, 30);
  write(HIST, list);
  return list;
}

export function removeFromHistory(id) {
  const list = loadHistory().filter((e) => e.id !== id);
  write(HIST, list);
  return list;
}

export const loadBookmarks = () => read(BOOK, []);

export function toggleBookmark(id) {
  const current = loadBookmarks();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  write(BOOK, next);
  return next;
}
