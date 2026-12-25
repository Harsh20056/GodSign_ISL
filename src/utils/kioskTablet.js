import { DEPARTMENTS } from '../data/departments.js';

const STORAGE_KEY = 'godsign_kiosk_tablet';
const TABLET_ID = new RegExp(`^(demo|counter)-(${Object.keys(DEPARTMENTS).join('|')})$`);

// Someone who opens the kiosk from the home page gets the demo police counter
const DEFAULT_TABLET = 'demo-police';

export const getKioskLink = (tabletId) => `/kiosk-idle?tablet=${tabletId}`;

/**
 * Which counter this kiosk stands at. A tablet is set up once by opening the link shown
 * on that department's dashboard. It is remembered per tab, so one computer can show several.
 */
export const getKioskTablet = (search = window.location.search, storage = window.sessionStorage) => {
  const fromLink = new URLSearchParams(search).get('tablet');
  if (TABLET_ID.test(fromLink ?? '')) storage.setItem(STORAGE_KEY, fromLink);

  const saved = storage.getItem(STORAGE_KEY) ?? '';
  const tabletId = TABLET_ID.test(saved) ? saved : DEFAULT_TABLET;
  return { tabletId, department: DEPARTMENTS[tabletId.split('-')[1]] };
};
