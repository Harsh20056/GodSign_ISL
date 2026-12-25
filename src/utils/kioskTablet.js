import { DEPARTMENTS } from '../data/departments.js';

const STORAGE_KEY = 'godsign_kiosk_tablet';
const CODE_KEY = 'godsign_kiosk_code';
const TABLET_ID = new RegExp(`^(demo|counter)-(${Object.keys(DEPARTMENTS).join('|')})$`);

// Someone who opens the kiosk from the home page gets the demo police counter
const DEFAULT_TABLET = 'demo-police';

/** Real tablets also need the code our server gives to staff. Demo tablets have none. */
export const getKioskLink = (tabletId, code) => `/kiosk-idle?tablet=${tabletId}${code ? `&code=${code}` : ''}`;

/**
 * Which counter this kiosk stands at. A tablet is set up once by opening the link shown
 * on that department's dashboard. It is remembered per tab, so one computer can show several.
 */
export const getKioskTablet = (search = window.location.search, storage = window.sessionStorage) => {
  const link = new URLSearchParams(search);
  const fromLink = link.get('tablet') ?? '';
  if (TABLET_ID.test(fromLink)) {
    storage.setItem(STORAGE_KEY, fromLink);
    storage.setItem(CODE_KEY, link.get('code') ?? '');
  }

  const saved = storage.getItem(STORAGE_KEY) ?? '';
  const tabletId = TABLET_ID.test(saved) ? saved : DEFAULT_TABLET;
  return { tabletId, code: storage.getItem(CODE_KEY) ?? '', department: DEPARTMENTS[tabletId.split('-')[1]] };
};
