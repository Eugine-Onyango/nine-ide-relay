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

// IDE #3 (Cursor): Password Generator & Strength Checker
document.addEventListener("DOMContentLoaded", () => {
  const output = document.getElementById("password-output");
  const lengthInput = document.getElementById("password-length");
  const lengthValue = document.getElementById("password-length-value");
  const generateButton = document.getElementById("password-generate");
  const copyButton = document.getElementById("password-copy");
  const error = document.getElementById("password-error");
  const strength = document.getElementById("password-strength");
  const strengthLabel = document.getElementById("password-strength-label");
  const strengthDetail = document.getElementById("password-strength-detail");
  const setInputs = {
    upper: document.getElementById("password-upper"),
    lower: document.getElementById("password-lower"),
    numbers: document.getElementById("password-numbers"),
    symbols: document.getElementById("password-symbols"),
  };

  if (!output || !lengthInput || !generateButton || !strength) return;

  const charsets = {
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lower: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()-_=+[]{}:,.?",
  };

  const strengthCopy = {
    0: ["None", "Enter or generate a password."],
    1: ["Weak", "Too short or too easy to guess."],
    2: ["Fair", "Add length and another character type."],
    3: ["Good", "A solid mix. Extra length makes it stronger."],
    4: ["Strong", "Long and varied enough for most accounts."],
  };

  const randomIndex = (size) => {
    const values = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / size) * size;
    let value = 0;
    do {
      crypto.getRandomValues(values);
      value = values[0];
    } while (value >= limit);
    return value % size;
  };

  const selectedCharsets = () =>
    Object.entries(setInputs)
      .filter(([, input]) => input?.checked)
      .map(([name]) => charsets[name]);

  const generatePassword = () => {
    const pools = selectedCharsets();
    if (pools.length === 0) {
      error.hidden = false;
      return;
    }

    error.hidden = true;
    const length = Number(lengthInput.value);
    const chars = [];

    pools.forEach((pool) => {
      chars.push(pool[randomIndex(pool.length)]);
    });

    const alphabet = pools.join("");
    while (chars.length < length) {
      chars.push(alphabet[randomIndex(alphabet.length)]);
    }

    for (let index = chars.length - 1; index > 0; index -= 1) {
      const swap = randomIndex(index + 1);
      [chars[index], chars[swap]] = [chars[swap], chars[index]];
    }

    output.value = chars.join("");
    updateStrength();
  };

  const assessStrength = (password) => {
    if (!password) return 0;

    let points = 0;
    if (password.length >= 8) points += 1;
    if (password.length >= 12) points += 1;
    if (password.length >= 16) points += 1;
    if (/[a-z]/.test(password)) points += 1;
    if (/[A-Z]/.test(password)) points += 1;
    if (/\d/.test(password)) points += 1;
    if (/[^A-Za-z0-9]/.test(password)) points += 1;
    if (/(.)\1{3,}/.test(password)) points -= 1;

    const common = ["password", "qwerty", "letmein", "123456", "111111", "abc123"];
    if (common.some((word) => password.toLowerCase().includes(word))) {
      points = Math.min(points, 1);
    }

    if (password.length < 8) return 1;
    if (points <= 3) return 1;
    if (points <= 5) return 2;
    if (points <= 6) return 3;
    return 4;
  };

  const updateStrength = () => {
    const level = assessStrength(output.value);
    const [label, detail] = strengthCopy[level];
    strength.dataset.level = String(level);
    strengthLabel.textContent = `Strength: ${label}`;
    strengthDetail.textContent = detail;
  };

  lengthInput.addEventListener("input", () => {
    lengthValue.textContent = lengthInput.value;
  });

  output.addEventListener("input", updateStrength);
  generateButton.addEventListener("click", generatePassword);

  copyButton?.addEventListener("click", async () => {
    if (!output.value) return;
    const original = copyButton.textContent;

    try {
      await navigator.clipboard.writeText(output.value);
      copyButton.textContent = "Copied";
    } catch (copyError) {
      output.focus();
      output.select();
      copyButton.textContent = "Select";
      console.warn("Password could not be copied to the clipboard.", copyError);
    }

    window.setTimeout(() => {
      copyButton.textContent = original;
    }, 1200);
  });

  generatePassword();
});

// IDE #4 (Windsurf): Pomodoro Focus Timer
document.addEventListener("DOMContentLoaded", () => {
  const timeEl = document.getElementById("pomodoro-time");
  const statusEl = document.getElementById("pomodoro-status");
  const progressFill = document.getElementById("pomodoro-progress-fill");
  const startButton = document.getElementById("pomodoro-start");
  const pauseButton = document.getElementById("pomodoro-pause");
  const resetButton = document.getElementById("pomodoro-reset");

  if (!timeEl || !statusEl || !progressFill || !startButton || !pauseButton || !resetButton) return;

  const duration = 25 * 60 * 1000;
  let remaining = duration;
  let endsAt = 0;
  let timerId = null;

  const formatTime = (milliseconds) => {
    const totalSeconds = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const render = (status) => {
    timeEl.textContent = formatTime(remaining);
    statusEl.textContent = status;
    progressFill.style.width = `${((duration - remaining) / duration) * 100}%`;
    startButton.disabled = timerId !== null;
    pauseButton.disabled = timerId === null;
  };

  const tick = () => {
    remaining = Math.min(duration, Math.max(0, endsAt - Date.now()));

    if (remaining <= 0) {
      clearInterval(timerId);
      timerId = null;
      endsAt = 0;
      render("Complete — take a break");
      return;
    }

    render("Focusing");
  };

  const start = () => {
    if (timerId !== null) return;
    if (remaining <= 0) remaining = duration;

    endsAt = Date.now() + remaining;
    timerId = window.setInterval(tick, 250);
    tick();
  };

  const pause = () => {
    if (timerId === null) return;

    clearInterval(timerId);
    timerId = null;
    remaining = Math.min(duration, Math.max(0, endsAt - Date.now()));
    endsAt = 0;
    render(remaining === duration ? "Ready" : "Paused");
  };

  const reset = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }

    remaining = duration;
    endsAt = 0;
    render("Ready");
  };

  startButton.addEventListener("click", start);
  pauseButton.addEventListener("click", pause);
  resetButton.addEventListener("click", reset);

  render("Ready");
});

// Step 5: Quick Notes Card (auto-saved in localStorage)
document.addEventListener("DOMContentLoaded", () => {
  const textarea = document.getElementById("notes-textarea");
  const meta = document.getElementById("notes-meta");
  const clearBtn = document.getElementById("notes-clear");
  if (!textarea || !meta || !clearBtn) return;

  const STORAGE_KEY = "nine-ide-relay-quick-notes";
  let saveTimer = null;

  const updateMeta = (status) => {
    const len = textarea.value.length;
    meta.textContent = `${len} ${len === 1 ? "char" : "chars"} · ${status}`;
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) textarea.value = saved;
  } catch {
    // Ignore storage access errors
  }
  updateMeta("Saved");

  textarea.addEventListener("input", () => {
    updateMeta("Saving...");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, textarea.value);
        updateMeta("Saved");
      } catch {
        updateMeta("Save failed");
      }
    }, 250);
  });

  clearBtn.addEventListener("click", () => {
    textarea.value = "";
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    updateMeta("Cleared");
    textarea.focus();
  });
});

// Step 6: SHA-256 Hash Generator Card (Web Crypto API)
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("hash-input");
  const output = document.getElementById("hash-output");
  const copyButton = document.getElementById("hash-copy");
  const meta = document.getElementById("hash-meta");
  if (!input || !output || !copyButton || !meta) return;

  const subtle = window.crypto?.subtle;
  if (!subtle) {
    output.textContent = "Unavailable";
    meta.textContent = "Web Crypto API is unavailable here. Use https:// or localhost.";
    input.disabled = true;
    copyButton.disabled = true;
    return;
  }

  const encoder = new TextEncoder();
  const EMPTY = "—";
  let latestRequest = 0;

  const toHex = (buffer) =>
    Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

  const hashText = async (text) => {
    const requestId = ++latestRequest;
    try {
      const digest = await subtle.digest("SHA-256", encoder.encode(text));
      if (requestId !== latestRequest) return; // A newer input arrived first
      const hex = toHex(digest);
      output.textContent = hex;
      meta.textContent = `${hex.length * 4}-bit hash · ${text.length} ${text.length === 1 ? "char" : "chars"} hashed`;
    } catch (error) {
      if (requestId !== latestRequest) return;
      output.textContent = "Error";
      meta.textContent = "Hashing failed. Please try again.";
      console.warn("SHA-256 hashing failed.", error);
    }
  };

  const update = () => {
    if (!input.value) {
      latestRequest += 1;
      output.textContent = EMPTY;
      meta.textContent = "Enter text to generate a hash.";
      return;
    }
    hashText(input.value);
  };

  input.addEventListener("input", update);

  copyButton.addEventListener("click", async () => {
    const value = output.textContent;
    if (!value || value === EMPTY || value === "Error" || value === "Unavailable") return;
    const original = copyButton.textContent;

    try {
      await navigator.clipboard.writeText(value);
      copyButton.textContent = "Copied";
    } catch (copyError) {
      copyButton.textContent = "Failed";
      console.warn("Hash could not be copied to the clipboard.", copyError);
    }

    window.setTimeout(() => {
      copyButton.textContent = original;
    }, 1200);
  });

  update();
});

// Step 7: Reaction-Time Mini Game (best time persisted in localStorage)
document.addEventListener("DOMContentLoaded", () => {
  const pad = document.getElementById("reaction-pad");
  const timeEl = document.getElementById("reaction-time");
  const hintEl = document.getElementById("reaction-hint");
  const lastEl = document.getElementById("reaction-last");
  const bestEl = document.getElementById("reaction-best");
  const avgEl = document.getElementById("reaction-avg");
  const meta = document.getElementById("reaction-meta");
  const startButton = document.getElementById("reaction-start");
  const resetButton = document.getElementById("reaction-clear");

  if (!pad || !timeEl || !hintEl || !lastEl || !bestEl || !avgEl || !meta || !startButton || !resetButton) return;

  const BEST_KEY = "nine-ide-relay-reaction-best";
  const DASH = "—";

  let state = "idle"; // idle | waiting | ready | done | false
  let greenAt = 0;
  let waitId = null;
  let attempts = [];

  const readBest = () => {
    try {
      const stored = Number(localStorage.getItem(BEST_KEY));
      return Number.isInteger(stored) && stored > 0 ? stored : null;
    } catch {
      return null;
    }
  };

  let best = readBest();

  const formatMs = (ms) => `${ms} ms`;

  const renderStats = () => {
    const total = attempts.reduce((sum, ms) => sum + ms, 0);
    lastEl.textContent = attempts.length ? formatMs(attempts[attempts.length - 1]) : DASH;
    bestEl.textContent = best === null ? DASH : formatMs(best);
    avgEl.textContent = attempts.length ? formatMs(Math.round(total / attempts.length)) : DASH;

    if (!attempts.length) {
      meta.textContent = "No attempts yet — your best time is kept in this browser.";
    } else {
      meta.textContent = `${attempts.length} ${attempts.length === 1 ? "attempt" : "attempts"} this session.`;
    }
  };

  const setState = (next, hint) => {
    state = next;
    pad.dataset.state = next;
    hintEl.textContent = hint;
    startButton.disabled = next === "waiting" || next === "ready";
  };

  const clearWait = () => {
    if (waitId !== null) {
      clearTimeout(waitId);
      waitId = null;
    }
  };

  const arm = () => {
    clearWait();
    greenAt = 0;
    timeEl.textContent = DASH;
    setState("waiting", "Wait for green…");
    waitId = window.setTimeout(() => {
      waitId = null;
      greenAt = performance.now();
      setState("ready", "CLICK!");
    }, 1200 + Math.random() * 2300);
  };

  const falseStart = () => {
    clearWait();
    timeEl.textContent = DASH;
    setState("false", "Too soon! Click the pad to try again.");
    meta.textContent = "You clicked before it turned green.";
  };

  const record = () => {
    const ms = Math.max(1, Math.round(performance.now() - greenAt));
    attempts.push(ms);
    timeEl.textContent = formatMs(ms);

    let hint = "Got it — click to go again.";
    if (best === null || ms < best) {
      best = ms;
      try {
        localStorage.setItem(BEST_KEY, String(ms));
      } catch {
        // Best time will not persist, but the session result still counts
      }
      hint = "New best time!";
    } else if (ms < 250) {
      hint = "Lightning fast!";
    }

    setState("done", hint);
    renderStats();
  };

  const play = () => {
    if (state === "waiting") return falseStart();
    if (state === "ready") return record();
    arm();
  };

  const reset = () => {
    clearWait();
    attempts = [];
    best = null;
    greenAt = 0;
    timeEl.textContent = DASH;
    try {
      localStorage.removeItem(BEST_KEY);
    } catch {
      // Ignore storage access errors
    }
    setState("idle", "Press Start to play");
    renderStats();
  };

  pad.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    pad.focus(); // Keep keyboard play working after a mouse or touch click
    play();
  });

  pad.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) play();
  });

  startButton.addEventListener("click", arm);
  resetButton.addEventListener("click", reset);

  if (best !== null) {
    hintEl.textContent = `Press Start to play · Best ${formatMs(best)}`;
  }
  renderStats();
});

// IDE #8 (Kiro): Live World Clock — Nairobi (EAT, UTC+3), UTC, London (Europe/London)
document.addEventListener("DOMContentLoaded", () => {
  const nbiEl = document.getElementById("clock-nbi");
  const utcEl = document.getElementById("clock-utc");
  const lonEl = document.getElementById("clock-lon");

  if (!nbiEl || !utcEl || !lonEl) return;

  const pad2 = (n) => String(n).padStart(2, "0");

  const formatZoned = (date, timeZone) => {
    // Intl.DateTimeFormat gives us the wall-clock time in the target zone.
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(date);

    const get = (type) => parts.find((p) => p.type === type)?.value ?? "00";
    return `${get("hour")}:${get("minute")}:${get("second")}`;
  };

  const tick = () => {
    const now = new Date();
    nbiEl.textContent = formatZoned(now, "Africa/Nairobi");
    utcEl.textContent = `${pad2(now.getUTCHours())}:${pad2(now.getUTCMinutes())}:${pad2(now.getUTCSeconds())}`;
    lonEl.textContent = formatZoned(now, "Europe/London");
  };

  tick();
  window.setInterval(tick, 1000);
});
