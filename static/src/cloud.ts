// Each device is drawn as a cloud: a rounded base with round puffs on top.
// The puffs are picked from the device's id, so a device keeps its shape
// every time the list is redrawn.

// The cloud's box, in the 15:8 of .device-node in style.css
const WIDTH = 150;
const HEIGHT = 80;

// FNV-1a: turns the id into a 32-bit seed
const hash = (text: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};

// mulberry32: a small seeded random number generator, giving numbers in [0, 1)
const seededRandom =
  (seed: number) =>
  (): number => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

const percent = (value: number, of: number): string =>
  `${(value / of) * 100}%`;

export const drawCloud = (element: HTMLElement, id: string): void => {
  const random = seededRandom(hash(id));
  const between = (min: number, max: number): number =>
    min + random() * (max - min);

  // The base, a pill along the bottom (drawn by .device-node::before)
  const baseHeight = between(38, 46);
  const baseTop = HEIGHT - baseHeight;
  element.style.setProperty("--base", percent(baseHeight, HEIGHT));

  // The puffs, spread along the base between its rounded ends
  const count = 3 + Math.floor(random() * 3); // 3 to 5
  const peak = 1 + Math.floor(random() * (count - 2)); // the biggest, never at an end
  const peakRadius = between(24, 30);
  const spacing = (WIDTH - baseHeight) / count;

  for (let i = 0; i < count; i++) {
    // Smaller the further from the peak, but always big enough to overlap the next one
    const radius =
      i === peak
        ? peakRadius
        : Math.max(
            peakRadius * (1 - 0.22 * Math.abs(i - peak)) * between(0.85, 1.05),
            spacing * 0.62,
          );
    const centre = baseHeight / 2 + spacing * (i + between(0.4, 0.6));
    // The peak reaches the top; the others rise part of the way out of the base
    const top =
      i === peak
        ? between(0, 4)
        : Math.max(0, baseTop - radius * between(0.9, 1.4));
    const left = Math.min(Math.max(centre - radius, 0), WIDTH - 2 * radius);

    const puff = document.createElement("span");
    puff.className = "puff";
    puff.style.left = percent(left, WIDTH);
    puff.style.top = percent(top, HEIGHT);
    puff.style.width = percent(2 * radius, WIDTH); // height follows: .puff is square
    element.appendChild(puff);
  }
};
