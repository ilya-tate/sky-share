import { api, type ClientId } from "./api.js";

const MAX_DEVICES = 8;

const devicesContainer = document.getElementById("devices");
if (!devicesContainer) throw new Error("Devices container not found");
const pagesElement = document.getElementById("pages");
if (!pagesElement) throw new Error("Pages element not found");

let devices: ClientId[] = [];
let maxPage = 0;

// clientId
const getClientId = (): ClientId =>
  document.getElementById("user-id")?.textContent ?? "";

interface Puff {
  side: "top" | "bottom";
  left: number; // % of the cloud's width
  size: number; // % of the cloud's width
}

// Turns a device ID into a number to seed the random numbers with
const hashId = (id: string): number => {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 2 ** 32;
  return hash;
};

// Random numbers from 0 to 1 that come out the same every time for the same seed
// (a linear congruential generator)
const seededRandom = (seed: number): (() => number) => () => {
  seed = (seed * 1664525 + 1013904223) % 2 ** 32;
  return seed / 2 ** 32;
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

// A cloud's puffs, worked out from its device ID so a device always has the same
// shape: usually 3 on top (sometimes 2), and 1 on the bottom
const cloudPuffs = (deviceId: ClientId): Puff[] => {
  const random = seededRandom(hashId(deviceId));
  const between = (min: number, max: number): number =>
    min + random() * (max - min);

  // Puff i of count goes in the i-th of count equal slots across the cloud,
  // nudged a little, so the puffs on a side spread out instead of bunching up
  const puffInSlot = (
    side: Puff["side"],
    i: number,
    count: number,
    size: number,
  ): Puff => {
    const center = 5 + (90 * (i + 0.5)) / count + between(-5, 5);
    return { side, left: clamp(center - size / 2, 5, 95 - size), size };
  };

  // The biggest puff on top is in the middle
  const topCount = random() < 0.75 ? 3 : 2;
  const top = Array.from({ length: topCount }, (_, i): Puff => {
    let size: number;
    if (topCount === 2) {
      size = between(47, 50); // bigger, so two puffs still meet in the middle
    } else if (i === 1) {
      size = between(46, 50);
    } else {
      size = between(35, 42);
    }
    return puffInSlot("top", i, topCount, size);
  });

  // One wide, shallow puff underneath (it's an oval, see style.css), so the
  // bottom stays fairly flat like a real cloud's
  const bottom = puffInSlot("bottom", 0, 1, between(60, 80));

  return [...top, bottom];
};

// A clickable node for one device, labelled with its ID
const createDeviceNode = (deviceId: ClientId): HTMLDivElement => {
  const deviceNode = document.createElement("div");
  deviceNode.className = "device-node";

  for (const puff of cloudPuffs(deviceId)) {
    const puffElement = document.createElement("span");
    puffElement.className = `puff puff-${puff.side}`;
    puffElement.style.left = `${puff.left}%`;
    puffElement.style.width = `${puff.size}%`;
    deviceNode.appendChild(puffElement);
  }

  const label = document.createElement("p");
  label.textContent = deviceId;
  deviceNode.appendChild(label);

  // Pick a file to send to the clicked device
  deviceNode.addEventListener("click", () =>
    api.trySendFile(getClientId(), deviceId),
  );

  return deviceNode;
};

let curPage = 0;
const cyclePage = (step: number): void => {
  maxPage = Math.max(0, Math.ceil(devices.length / MAX_DEVICES) - 1);
  curPage = Math.min(curPage, maxPage); // the list may have shrunk
  // Do nothing if first or last page
  if (curPage === 0 && step === -1) return;
  if (curPage === maxPage && step === 1) return;
  curPage += step;

  pagesElement.textContent = `${curPage + 1} / ${maxPage + 1}`;

  // Swap in the nodes for this page's devices
  const firstDevice = curPage * MAX_DEVICES;
  const lastDevice = firstDevice + MAX_DEVICES;
  devicesContainer.replaceChildren(
    ...devices.slice(firstDevice, lastDevice).map(createDeviceNode),
  );
};

export const init = async (): Promise<void> => {
  devices = (await api.getUserIds()).filter((id) => id !== getClientId());

  // Assign buttons to change page
  document.querySelectorAll<HTMLButtonElement>(".arrow-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      cyclePage(Number(btn.dataset.step));
    });
  });

  // Desktop shows 2 rows, so each row holds half a page
  devicesContainer.style.setProperty(
    "--columns",
    String(Math.ceil(MAX_DEVICES / 2)),
  );

  // Start on first page
  cyclePage(0);
};

export const updateList = (deviceIds: ClientId[]): void => {
  devices = deviceIds.filter((id) => id !== getClientId()); // don't list ourselves
  cyclePage(0);
};
