// Dark is the default. The bolt (shown in the dark theme) and the sun (shown in
// the light theme) both flip between them, and the choice is saved in the browser
// so it survives a refresh. style.css picks the colors, and which button shows,
// from <html>'s data-theme.

const STORAGE_KEY = "theme";

let isDark = true; // true is the dark theme, false the light theme

// localStorage can throw when the browser blocks site data,
// instead it defaults to dark if this were to happen
const readSavedTheme = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "light";
  } catch {
    return true;
  }
};

const saveTheme = (): void => {
  try {
    localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
  } catch {
    // Not saved, so the next refresh goes back to dark
  }
};

const loadTheme = (): void => {
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
};

export const init = (): void => {
  const bolt = document.getElementById("bolt");
  const sun = document.getElementById("sun");
  if (!bolt || !sun) throw new Error("Theme buttons not found");

  const flipTheme = (): void => {
    isDark = !isDark;
    loadTheme();
    saveTheme();
    // The clicked button hides, so focus moves to the one that replaces it
    (isDark ? bolt : sun).focus();
  };

  bolt.addEventListener("click", flipTheme);
  sun.addEventListener("click", flipTheme);

  isDark = readSavedTheme();
  loadTheme();
};
