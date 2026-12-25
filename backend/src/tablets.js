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
