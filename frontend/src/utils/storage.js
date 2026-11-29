const HIST = 'greenbridge_history_v1';
const BOOK = 'greenbridge_bookmarks_v1';
const OFFERS = 'greenbridge_offers_v1';
const GOAL = 'greenbridge_goal_v1';
const SPEND = 'greenbridge_spend_v1';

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

export const loadInterestedOffers = () => read(OFFERS, []);

export function saveInterestedOffer(offerRecord) {
  const current = loadInterestedOffers().filter((o) => o.key !== offerRecord.key);
  const next = [offerRecord, ...current].slice(0, 20);
  write(OFFERS, next);
  return next;
}

export const loadGoal = () =>
  read(GOAL, {
    title: 'Solar Inverter & Battery Upgrade',
    country: 'Nigeria',
    targetUsd: 450,
    savedUsd: 135
  });

export function saveGoal(goal) {
  write(GOAL, goal);
  return goal;
}

export const loadEcoSpend = () =>
  read(SPEND, {
    country: 'Nigeria',
    fuelUsd: 95,
    electricityUsd: 55,
    foodUsd: 160,
    transportPackagingUsd: 65
  });

export function saveEcoSpend(spend) {
  write(SPEND, spend);
  return spend;
}
