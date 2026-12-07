// Elements are looked up when used rather than at import time, so this module
// (and api.ts, which imports it) can be loaded outside a browser by the tests.
const getElement = (id: string): HTMLElement => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Popup element #${id} not found`);
  return element;
};

export const openPopup = (title: string, text: string): void => {
  getElement("popup-title").textContent = title;
  getElement("popup-text").textContent = text;
  getElement("popup").hidden = false;
};

export const closePopup = (): void => {
  getElement("popup").hidden = true;
};

export const init = (): void => {
  getElement("popup-close").addEventListener("click", closePopup);
};
