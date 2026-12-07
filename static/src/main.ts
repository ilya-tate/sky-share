import {
  init as initDeviceList,
  updateList as updateDeviceListUi,
} from "./devices.js";
import { init as initPopup } from "./popup.js";
import { init as initTheme } from "./theme.js";
import { api } from "./api.js";

const REFRESH_INTERVAL_MS = 1000;

let myDeviceId: string | null = null;

const assignId = async (): Promise<void> => {
  const myDeviceIdElement = document.getElementById("user-id");
  if (!myDeviceIdElement) throw new Error("User ID element not found");

  myDeviceId = await api.registerUser();
  myDeviceIdElement.textContent = myDeviceId;
};

const refreshLoop = (): void => {
  setInterval(async () => {
    // Reassign invalid IDs
    if (myDeviceId === null || (await api.sendPing(myDeviceId)) !== "ALIVE") {
      await assignId();
    }
    const userIds: string[] = await api.getUserIds();
    updateDeviceListUi(userIds);
  }, REFRESH_INTERVAL_MS);
};

document.addEventListener("DOMContentLoaded", async () => {
  const searchForm = document.getElementById("search");
  if (!(searchForm instanceof HTMLFormElement)) {
    throw new Error("Search form not found");
  }
  const searchInput = searchForm.elements.namedItem("id");
  if (!(searchInput instanceof HTMLInputElement)) {
    throw new Error("Search input not found");
  }

  initPopup();
  initTheme();
  await assignId();
  await initDeviceList();
  refreshLoop();

  searchForm.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault(); // Stop page from reloading
    if (myDeviceId === null) return;

    const searchQuery = searchInput.value.trim();
    api.trySendFile(myDeviceId, searchQuery);
  });
});
