// Dark is the default. The bolt (shown in the dark theme) and the sun (shown in
// the light theme) both flip between them. style.css picks the colors, and which
// button shows, from <html>'s data-theme.

let isDark = true; // true is the dark theme, false the light theme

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
    // The clicked button hides, so focus moves to the one that replaces it
    (isDark ? bolt : sun).focus();
  };

  bolt.addEventListener("click", flipTheme);
  sun.addEventListener("click", flipTheme);
  loadTheme();
};
