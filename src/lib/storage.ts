import {
  SAMPLE_IMAGE_MAP,
  createSampleClaims,
  createSampleItems,
} from '../data/sampleData';
import type { ClaimRecord, LostFoundItem, UserPreferences } from '../types';

const ITEMS_KEY = 'foundit_items_v1';
const CLAIMS_KEY = 'foundit_claims_v1';
const PREFS_KEY = 'foundit_prefs_v1';

export const DEFAULT_PREFS: UserPreferences = {
  theme: 'light',
  hideReturned: false,
  defaultName: 'You',
  defaultDepartment: 'CSE',
};

export function loadItems(): LostFoundItem[] {
  if (typeof window === 'undefined') return createSampleItems();
  try {
    const raw = window.localStorage.getItem(ITEMS_KEY);
    if (raw === null) {
      const sample = createSampleItems();
      saveItems(sample);
      return sample;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    let migrated = false;
    const normalized = parsed.map((item: LostFoundItem) => {
      if (item?.photoDataUrl && SAMPLE_IMAGE_MAP[item.photoDataUrl]) {
        migrated = true;
        return { ...item, photoDataUrl: SAMPLE_IMAGE_MAP[item.photoDataUrl] };
      }
      return item;
    });
    if (migrated) saveItems(normalized);
    return normalized;
  } catch {
    return createSampleItems();
  }
}

export function saveItems(items: LostFoundItem[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      error: isQuota
        ? 'Browser storage is full. Try removing an image or clearing old posts.'
        : 'Could not save to local storage.',
    };
  }
}

export function loadClaims(): ClaimRecord[] {
  try {
    const raw = localStorage.getItem(CLAIMS_KEY);
    if (raw === null) {
      const sample = createSampleClaims();
      saveClaims(sample);
      return sample;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return createSampleClaims();
  }
}

export function saveClaims(claims: ClaimRecord[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(CLAIMS_KEY, JSON.stringify(claims));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not save claim data to local storage.' };
  }
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      hideReturned: Boolean(parsed.hideReturned),
      defaultName:
        typeof parsed.defaultName === 'string' && parsed.defaultName.trim()
          ? parsed.defaultName
          : 'You',
      defaultDepartment:
        typeof parsed.defaultDepartment === 'string' && parsed.defaultDepartment.trim()
          ? parsed.defaultDepartment
          : 'CSE',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Non-fatal preference write failure
  }
}

export function resetToSampleData(): {
  items: LostFoundItem[];
  claims: ClaimRecord[];
} {
  const items = createSampleItems();
  const claims = createSampleClaims();
  saveItems(items);
  saveClaims(claims);
  return { items, claims };
}

export function clearAllData(): void {
  saveItems([]);
  saveClaims([]);
}
