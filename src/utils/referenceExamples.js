const toThousandths = (hand) => hand.flatMap((p) => [p.x, p.y, p.z].map((v) => Math.round(v * 1000)));

/** Shrink examples for storage: each hand becomes a flat list of whole numbers. */
export const writeExamples = (examples) =>
  examples.map(({ letter, hands }) => ({ letter, hands: hands.map(toThousandths) }));

/**
 * Stored examples keep each hand as a flat list [x, y, z, x, y, z, …] in
 * thousandths. This turns them back into points.
 */
export const readExamples = (examples) =>
  examples.map(({ letter, hands }) => ({
    letter,
    hands: hands.map((values) =>
      Array.from({ length: values.length / 3 }, (_, i) => ({
        x: values[i * 3] / 1000,
        y: values[i * 3 + 1] / 1000,
        z: values[i * 3 + 2] / 1000,
      }))
    ),
  }));
