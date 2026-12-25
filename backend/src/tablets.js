import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * A kiosk tablet's id says whose it is: "counter-police" is the police counter's tablet,
 * and "demo-police" is the one used by the police demo login. Demo staff can therefore
 * never send anything to a real tablet, and ratings always land on the right side.
 */
const TABLET_ID = /^(demo|counter)-(police|health|revenue|transport|admin)$/;

/** Returns { isDemo, department }, or null when the id is not valid. */
export const parseTabletId = (tabletId) => {
  const match = typeof tabletId === 'string' && tabletId.match(TABLET_ID);
  return match ? { isDemo: match[1] === 'demo', department: match[2] } : null;
};

export const getTabletIdFor = (user) =>
  `${user.isDemo ? 'demo' : 'counter'}-${user.role === 'admin' ? 'admin' : user.department}`;

/**
 * Tablet ids are easy to guess, so a real tablet must also show a code that only this server
 * can make. Staff get it in their kiosk link. Changing KIOSK_LINK_SECRET cancels all old links.
 */
export const getKioskCode = (tabletId) =>
  createHmac('sha256', process.env.KIOSK_LINK_SECRET || process.env.SUPABASE_SECRET_KEY)
    .update(`kiosk:${tabletId}`)
    .digest('hex')
    .slice(0, 32);

/** Demo tablets are open to everyone. Real ones need their code. */
export const isTrustedTablet = (tabletId, code) => {
  const tablet = parseTabletId(tabletId);
  if (!tablet) return false;
  if (tablet.isDemo) return true;
  if (typeof code !== 'string') return false;

  const expected = Buffer.from(getKioskCode(tabletId));
  const received = Buffer.from(code);
  return received.length === expected.length && timingSafeEqual(received, expected);
};
