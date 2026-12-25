/**
 * Decides when a recognised letter should be accepted.
 *
 * A letter is accepted once, after being held steady. To type the same letter
 * twice (LL in HELLO), the signer relaxes their hands briefly between the two.
 *
 * Only frames where the letter is missing count as a break. The time between
 * two frames does not, because slow computers may manage just a few per second.
 */

export const HOLD_MS = 800; // hold this long to accept a letter
export const RELEASE_MS = 300; // relax this long to allow the same letter again
export const FLICKER_MS = 250; // ignore dropouts shorter than this

export const initialHold = {
  letter: null, // letter being held now
  startedAt: 0,
  missingSince: null, // time of the first frame without the letter, or null
  accepted: false, // already accepted during this hold
};

const toProgress = (heldFor) => Math.min(99, Math.round((heldFor / HOLD_MS) * 100));

/**
 * @param {object} hold - state returned by the previous call
 * @param {string|null} letter - letter seen in this frame, or null
 * @param {number} now - time in milliseconds
 * @returns {{ hold: object, progress: number, acceptedLetter: string|null }}
 */
export const updateHold = (hold, letter, now) => {
  const missingSince = hold.missingSince ?? now;
  const missingFor = now - missingSince;

  if (!letter) {
    const stillHolding = hold.letter && !hold.accepted && missingFor <= FLICKER_MS;
    return {
      hold: { ...hold, missingSince },
      progress: stillHolding ? toProgress(now - hold.startedAt) : 0,
      acceptedLetter: null,
    };
  }

  // An accepted letter needs a real release; an unfinished hold only survives a flicker
  const allowedBreak = hold.accepted ? RELEASE_MS : FLICKER_MS;
  if (letter !== hold.letter || missingFor > allowedBreak) {
    return {
      hold: { letter, startedAt: now, missingSince: null, accepted: false },
      progress: 0,
      acceptedLetter: null,
    };
  }

  const heldFor = now - hold.startedAt;
  const acceptNow = !hold.accepted && heldFor >= HOLD_MS;

  return {
    hold: { ...hold, missingSince: null, accepted: hold.accepted || acceptNow },
    progress: hold.accepted || acceptNow ? 100 : toProgress(heldFor),
    acceptedLetter: acceptNow ? letter : null,
  };
};
