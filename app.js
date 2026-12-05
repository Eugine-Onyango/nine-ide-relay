// 9-IDE Relay — Main Application Script
// Each IDE adds its feature module cleanly below.

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const icon = toggle?.querySelector(".theme-toggle-icon");
  const label = toggle?.querySelector(".theme-toggle-label");
  const storageKey = "nine-ide-relay-theme";

  const getInitialTheme = () => {
    try {
      const savedTheme = localStorage.getItem(storageKey);
      if (savedTheme === "light" || savedTheme === "dark") {
        return savedTheme;
      }
    } catch (error) {
      console.warn("Theme preference could not be read from localStorage.", error);
    }

    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  };

  const applyTheme = (theme) => {
    const isLight = theme === "light";
    root.setAttribute("data-theme", theme);

    if (toggle) {
      toggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} mode`);
      toggle.setAttribute("title", `Switch to ${isLight ? "dark" : "light"} mode`);
    }
    if (icon) {
      icon.textContent = isLight ? "🌙" : "☀️";
    }
    if (label) {
      label.textContent = isLight ? "Dark" : "Light";
    }
  };

  let currentTheme = getInitialTheme();
  applyTheme(currentTheme);

  toggle?.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(currentTheme);

    try {
      localStorage.setItem(storageKey, currentTheme);
    } catch (error) {
      console.warn("Theme preference could not be saved to localStorage.", error);
    }
  });
});
