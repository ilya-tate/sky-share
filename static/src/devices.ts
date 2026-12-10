import { api, type ClientId } from "./api.js";
import { drawCloud } from "./cloud.js";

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

// A clickable node for one device, labelled with its ID
const createDeviceNode = (deviceId: ClientId): HTMLDivElement => {
  const deviceNode = document.createElement("div");
  deviceNode.className = "device-node";

  drawCloud(deviceNode, deviceId);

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
