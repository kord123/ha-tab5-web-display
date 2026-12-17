// Tab5 Web Display: On-screen virtual keyboard injected into headless Chromium.
// Supports Shadow DOM (Home Assistant Lit / Material Web components), built-in layouts
// (en, uk, de, fr, es, pl + sym), user-defined custom layouts via window.__TAB5_VKB_CONFIG__,
// and keeps focus on the active input so frameworks receive native InputEvent updates.
(() => {
  if (window.__TAB5_VKB_INSTALLED__) return;
  window.__TAB5_VKB_INSTALLED__ = true;

  const HOST_ID = "tab5-vkb-host";
  const NON_TEXT_INPUTS = new Set([
    "button", "checkbox", "color", "file", "hidden", "image",
    "radio", "range", "reset", "submit"
  ]);
  const SPECIAL_KEYS = new Set([
    "SHIFT", "BACKSPACE", "SPACE", "ENTER", "HIDE", "LANG", "123", "ABC"
  ]);

  const DEFAULT_BOTTOM_ROW = ["123", "LANG", "SPACE", ".", "ENTER", "HIDE"];

  const BUILTIN_LAYOUTS = {
    en: {
      label: "EN",
      space: "Space",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    uk: {
      label: "UA",
      space: "Пробіл",
      lower: [
        ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х", "ї"],
        ["ф", "і", "в", "а", "п", "р", "о", "л", "д", "ж", "є"],
        ["SHIFT", "я", "ч", "с", "м", "и", "т", "ь", "б", "ю", "ґ", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    de: {
      label: "DE",
      space: "Leer",
      lower: [
        ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
        ["SHIFT", "y", "x", "c", "v", "b", "n", "m", "ß", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    fr: {
      label: "FR",
      space: "Espace",
      lower: [
        ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p", "à"],
        ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m", "ù"],
        ["SHIFT", "w", "x", "c", "v", "b", "n", "é", "è", "ç", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    es: {
      label: "ES",
      space: "Espacio",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "á", "é", "í", "ó", "ú", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    it: {
      label: "IT",
      space: "Spazio",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "è"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ò", "à"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "é", "ì", "ù", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    pt: {
      label: "PT",
      space: "Espaço",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "ã"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ç", "õ"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "á", "é", "ó", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    nl: {
      label: "NL",
      space: "Spatie",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ë"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "é", "ï", "ö", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    pl: {
      label: "PL",
      space: "Spacja",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "ó"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ł", "ą", "ę"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "ć", "ń", "ś", "ź", "ż", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    cs: {
      label: "CS",
      space: "Mezera",
      lower: [
        ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ú", "ů"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ě", "š", "č"],
        ["SHIFT", "y", "x", "c", "v", "b", "n", "m", "ř", "ž", "á", "í", "é", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    sk: {
      label: "SK",
      space: "Medzera",
      lower: [
        ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ú", "ô"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ľ", "š", "č"],
        ["SHIFT", "y", "x", "c", "v", "b", "n", "m", "ť", "ž", "á", "í", "é", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    ro: {
      label: "RO",
      space: "Spațiu",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "ă", "î"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ș", "ț"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "â", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    hu: {
      label: "HU",
      space: "Szóköz",
      lower: [
        ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ő", "ú"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "é", "á", "ű"],
        ["SHIFT", "y", "x", "c", "v", "b", "n", "m", "ö", "ü", "ó", "í", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    tr: {
      label: "TR",
      space: "Boşluk",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "ı", "o", "p", "ğ", "ü"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ş", "i"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "ö", "ç", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    sv: {
      label: "SV",
      space: "Mellanslag",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    no: {
      label: "NO",
      space: "Mellomrom",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ø", "æ"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    da: {
      label: "DA",
      space: "Mellemrum",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "æ", "ø"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    fi: {
      label: "FI",
      space: "Välilyönti",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    el: {
      label: "EL",
      space: "Διάστημα",
      lower: [
        ["ς", "ε", "ρ", "τ", "υ", "θ", "ι", "ο", "π"],
        ["α", "σ", "δ", "φ", "γ", "η", "ξ", "κ", "λ"],
        ["SHIFT", "ζ", "χ", "ψ", "ω", "β", "ν", "μ", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    bg: {
      label: "BG",
      space: "Интервал",
      lower: [
        ["я", "в", "е", "р", "т", "ъ", "у", "и", "о", "п", "ш", "щ"],
        ["а", "с", "д", "ф", "г", "х", "й", "к", "л", "ч", "ю"],
        ["SHIFT", "з", "ь", "ц", "ж", "б", "н", "м", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    hr: {
      label: "HR",
      space: "Razmak",
      lower: [
        ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "š", "đ"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "č", "ć"],
        ["SHIFT", "y", "x", "c", "v", "b", "n", "m", "ž", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    sr: {
      label: "SR",
      space: "Размак",
      lower: [
        ["љ", "њ", "е", "р", "т", "з", "у", "и", "о", "п", "ш", "ђ"],
        ["а", "с", "д", "ф", "г", "х", "ј", "к", "л", "ч", "ћ"],
        ["SHIFT", "ж", "џ", "ц", "в", "б", "н", "м", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    lt: {
      label: "LT",
      space: "Tarpas",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "ą", "ę"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ė", "į", "ų"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "č", "š", "ū", "ž", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    lv: {
      label: "LV",
      space: "Atstarpe",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "ā", "ē"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ī", "ū", "č"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "ģ", "ķ", "ļ", "ņ", "š", "ž", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    et: {
      label: "ET",
      space: "Tühik",
      lower: [
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "ü", "õ"],
        ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
        ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    he: {
      label: "HE",
      space: "רווח",
      lower: [
        ["ק", "ר", "א", "ט", "ו", "ן", "ם", "פ"],
        ["ש", "ד", "ג", "כ", "ע", "י", "ח", "ל", "ך", "ף"],
        ["SHIFT", "ז", "ס", "ב", "ה", "נ", "מ", "צ", "ת", "ץ", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    ar: {
      label: "AR",
      space: "مسافة",
      lower: [
        ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "د"],
        ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط"],
        ["SHIFT", "ئ", "ء", "ؤ", "ر", "لا", "ى", "ة", "و", "ز", "ظ", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    ru: {
      label: "RU",
      space: "Пробел",
      lower: [
        ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х", "ъ"],
        ["ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э"],
        ["SHIFT", "я", "ч", "с", "м", "и", "т", "ь", "б", "ю", "ё", "BACKSPACE"],
        DEFAULT_BOTTOM_ROW
      ]
    },
    sym: {
      label: "123",
      space: "Space",
      lower: [
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
        ["@", "#", "$", "%", "&", "-", "_", "+", "(", ")"],
        ["/", ":", ";", "'", "\"", "!", "?", "*", "=", "BACKSPACE"],
        ["ABC", "LANG", "SPACE", ".", ",", "ENTER", "HIDE"]
      ],
      upper: [
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
        ["~", "`", "|", "\\", "^", "[", "]", "{", "}", "<"],
        [">", "€", "£", "₴", "°", "§", "!", "?", "=", "BACKSPACE"],
        ["ABC", "LANG", "SPACE", ".", ",", "ENTER", "HIDE"]
      ]
    }
  };

  function autoUpperRows(rows) {
    return rows.map((row) =>
      row.map((k) => (SPECIAL_KEYS.has(k) ? k : k.toUpperCase()))
    );
  }

  function normalizeLayout(id, def) {
    if (!def || !Array.isArray(def.lower) || !def.lower.length) return null;
    const lower = def.lower.map((r) => (Array.isArray(r) ? r.map(String) : [])).filter((r) => r.length);
    if (!lower.length) return null;
    // If user only supplied letter rows without a bottom control row, append the standard bottom row
    const lastRow = lower[lower.length - 1];
    const hasControlRow = lastRow.includes("SPACE") || lastRow.includes("HIDE") || lastRow.includes("ENTER");
    if (!hasControlRow) {
      lower.push(DEFAULT_BOTTOM_ROW);
    }
    let upper;
    if (Array.isArray(def.upper) && def.upper.length) {
      upper = def.upper.map((r) => (Array.isArray(r) ? r.map(String) : [])).filter((r) => r.length);
      const uLast = upper[upper.length - 1];
      if (!(uLast.includes("SPACE") || uLast.includes("HIDE") || uLast.includes("ENTER"))) {
        upper.push(DEFAULT_BOTTOM_ROW);
      }
    } else {
      upper = autoUpperRows(lower);
    }
    return {
      label: String(def.label || id.toUpperCase()).slice(0, 4),
      space: String(def.space || "Space"),
      lower,
      upper
    };
  }

  // Merge built-in layouts with user-defined custom layouts from window.__TAB5_VKB_CONFIG__
  const cfg = (typeof window.__TAB5_VKB_CONFIG__ === "object" && window.__TAB5_VKB_CONFIG__) || {};
  const LAYOUTS = {};
  for (const [id, def] of Object.entries(BUILTIN_LAYOUTS)) {
    const norm = normalizeLayout(id, def);
    if (norm) LAYOUTS[id] = norm;
  }
  const customIds = [];
  if (cfg.customLayouts && typeof cfg.customLayouts === "object") {
    for (const [rawId, def] of Object.entries(cfg.customLayouts)) {
      const id = String(rawId).trim().toLowerCase();
      if (!id) continue;
      const norm = normalizeLayout(id, def);
      if (norm) {
        LAYOUTS[id] = norm;
        if (id !== "sym") customIds.push(id);
      }
    }
  }

  let enabledLayouts = [];
  if (Array.isArray(cfg.enabledLayouts) && cfg.enabledLayouts.length) {
    for (const rawId of cfg.enabledLayouts) {
      const id = String(rawId).trim().toLowerCase();
      if (id && id !== "sym" && LAYOUTS[id] && !enabledLayouts.includes(id)) {
        enabledLayouts.push(id);
      }
    }
  }
  // Automatically include any user-defined custom layouts even if keyboard_layouts uses the HA dropdown enum
  for (const id of customIds) {
    if (!enabledLayouts.includes(id)) enabledLayouts.push(id);
  }
  if (!enabledLayouts.length) {
    enabledLayouts = ["en", "uk"].filter((id) => LAYOUTS[id]);
  }
  if (!enabledLayouts.length) {
    enabledLayouts = ["en"];
  }

  let activeEl = null;
  let visible = false;
  let langIndex = 0;
  let mode = "alpha"; // "alpha" | "sym"
  let shifted = false;
  let host = null;
  let shadow = null;
  let kbdEl = null;
  let toggleEl = null;

  function currentLang() {
    return enabledLayouts[langIndex % enabledLayouts.length];
  }

  function nextLang() {
    return enabledLayouts[(langIndex + 1) % enabledLayouts.length];
  }

  function isEditable(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.disabled || el.readOnly) return false;
    const tag = el.tagName;
    if (tag === "TEXTAREA") return true;
    if (tag === "INPUT") {
      const type = (el.type || "text").toLowerCase();
      return !NON_TEXT_INPUTS.has(type);
    }
    return !!el.isContentEditable;
  }

  function getDeepActiveElement(root = document) {
    let el = root.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) {
      el = el.shadowRoot.activeElement;
    }
    return el;
  }

  function isInsideHost(path) {
    for (const node of path) {
      if (node === host || (node && node.id === HOST_ID)) return true;
    }
    return false;
  }

  function setNativeValue(el, value) {
    const proto = el.tagName === "TEXTAREA"
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && desc.set) {
      desc.set.call(el, value);
    } else {
      el.value = value;
    }
  }

  function fireKey(el, type, key, code, keyCode) {
    el.dispatchEvent(new KeyboardEvent(type, {
      key,
      code,
      keyCode,
      which: keyCode,
      bubbles: true,
      composed: true,
      cancelable: true
    }));
  }

  function insertText(text) {
    const el = isEditable(activeEl) ? activeEl : getDeepActiveElement();
    if (!isEditable(el)) return;
    activeEl = el;

    if (el.isContentEditable) {
      el.focus();
      document.execCommand("insertText", false, text);
      return;
    }

    const val = el.value ?? "";
    let start = val.length;
    let end = val.length;
    try {
      if (typeof el.selectionStart === "number") {
        start = el.selectionStart;
        end = el.selectionEnd;
      }
    } catch (_) {
      // Some input types (email, number) throw on selectionStart
    }

    const next = val.slice(0, start) + text + val.slice(end);
    setNativeValue(el, next);
    try {
      if (typeof el.setSelectionRange === "function") {
        const pos = start + text.length;
        el.setSelectionRange(pos, pos);
      }
    } catch (_) {}

    el.dispatchEvent(new InputEvent("input", {
      bubbles: true,
      composed: true,
      inputType: "insertText",
      data: text
    }));
  }

  function doBackspace() {
    const el = isEditable(activeEl) ? activeEl : getDeepActiveElement();
    if (!isEditable(el)) return;
    activeEl = el;

    fireKey(el, "keydown", "Backspace", "Backspace", 8);

    if (el.isContentEditable) {
      el.focus();
      document.execCommand("delete", false);
      fireKey(el, "keyup", "Backspace", "Backspace", 8);
      return;
    }

    const val = el.value ?? "";
    if (!val.length) {
      fireKey(el, "keyup", "Backspace", "Backspace", 8);
      return;
    }

    let start = val.length;
    let end = val.length;
    try {
      if (typeof el.selectionStart === "number") {
        start = el.selectionStart;
        end = el.selectionEnd;
      }
    } catch (_) {}

    let next, pos;
    if (start !== end) {
      next = val.slice(0, start) + val.slice(end);
      pos = start;
    } else if (start > 0) {
      next = val.slice(0, start - 1) + val.slice(end);
      pos = start - 1;
    } else {
      fireKey(el, "keyup", "Backspace", "Backspace", 8);
      return;
    }

    setNativeValue(el, next);
    try {
      if (typeof el.setSelectionRange === "function") {
        el.setSelectionRange(pos, pos);
      }
    } catch (_) {}

    el.dispatchEvent(new InputEvent("input", {
      bubbles: true,
      composed: true,
      inputType: "deleteContentBackward",
      data: null
    }));
    fireKey(el, "keyup", "Backspace", "Backspace", 8);
  }

  function doEnter() {
    const el = isEditable(activeEl) ? activeEl : getDeepActiveElement();
    if (!isEditable(el)) {
      hide();
      return;
    }
    activeEl = el;

    if (el.tagName === "TEXTAREA" || el.isContentEditable) {
      insertText("\n");
      return;
    }

    el.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    fireKey(el, "keydown", "Enter", "Enter", 13);
    fireKey(el, "keypress", "Enter", "Enter", 13);
    fireKey(el, "keyup", "Enter", "Enter", 13);

    const form = el.form || el.closest?.("form");
    if (form && typeof form.requestSubmit === "function") {
      try { form.requestSubmit(); } catch (_) {}
    }
  }

  function keyLabel(k) {
    switch (k) {
      case "SHIFT": return "⇧";
      case "BACKSPACE": return "⌫";
      case "SPACE": return LAYOUTS[currentLang()]?.space || "Space";
      case "ENTER": return "↵";
      case "HIDE": return "✕";
      case "LANG": return LAYOUTS[nextLang()]?.label || nextLang().toUpperCase();
      default: return k;
    }
  }

  function keyClass(k) {
    const cls = ["key"];
    if (k === "SPACE") cls.push("wide-space");
    else if (k === "SHIFT" || k === "BACKSPACE" || k === "ENTER") cls.push("wide-fn", "fn");
    else if (k === "123" || k === "ABC" || k === "LANG" || k === "HIDE") cls.push("fn");
    if (k === "SHIFT" && shifted) cls.push("active");
    if (k === "ENTER") cls.push("primary");
    return cls.join(" ");
  }

  function handleKey(k) {
    if (k === "SHIFT") {
      shifted = !shifted;
      renderKeys();
      return;
    }
    if (k === "123") {
      mode = "sym";
      shifted = false;
      renderKeys();
      return;
    }
    if (k === "ABC") {
      mode = "alpha";
      shifted = false;
      renderKeys();
      return;
    }
    if (k === "LANG") {
      langIndex = (langIndex + 1) % enabledLayouts.length;
      mode = "alpha";
      shifted = false;
      renderKeys();
      return;
    }
    if (k === "BACKSPACE") {
      doBackspace();
      return;
    }
    if (k === "SPACE") {
      insertText(" ");
      return;
    }
    if (k === "ENTER") {
      doEnter();
      return;
    }
    if (k === "HIDE") {
      hide();
      return;
    }

    insertText(k);
    if (shifted && mode === "alpha") {
      shifted = false;
      renderKeys();
    }
  }

  function renderKeys() {
    if (!kbdEl) return;
    const layoutObj = mode === "sym" ? LAYOUTS.sym : LAYOUTS[currentLang()];
    const rows = shifted ? layoutObj.upper : layoutObj.lower;

    kbdEl.innerHTML = "";
    for (const row of rows) {
      const rowEl = document.createElement("div");
      rowEl.className = "row";
      for (const k of row) {
        if (k === "LANG" && enabledLayouts.length <= 1) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = keyClass(k);
        btn.textContent = keyLabel(k);
        btn.setAttribute("tabindex", "-1");
        const onPress = (e) => {
          e.preventDefault();
          e.stopPropagation();
          handleKey(k);
        };
        btn.addEventListener("pointerdown", onPress);
        btn.addEventListener("mousedown", (e) => e.preventDefault());
        rowEl.appendChild(btn);
      }
      kbdEl.appendChild(rowEl);
    }
  }

  function show(targetEl) {
    ensureMounted();
    if (targetEl && isEditable(targetEl)) {
      activeEl = targetEl;
    }
    visible = true;
    kbdEl.classList.add("open");
    toggleEl.classList.add("hidden");
    renderKeys();

    if (activeEl && typeof activeEl.scrollIntoView === "function") {
      setTimeout(() => {
        try {
          const rect = activeEl.getBoundingClientRect();
          if (rect.bottom > window.innerHeight - 290) {
            activeEl.scrollIntoView({ block: "center", behavior: "smooth" });
          }
        } catch (_) {}
      }, 60);
    }
  }

  function hide() {
    visible = false;
    if (kbdEl) kbdEl.classList.remove("open");
    if (toggleEl) toggleEl.classList.remove("hidden");
  }

  function ensureMounted() {
    if (host && host.isConnected) return;
    host = document.createElement("div");
    host.id = HOST_ID;
    host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647;";

    shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
        .toggle {
          position: fixed;
          right: clamp(6px, 1.5vw, 14px);
          bottom: clamp(6px, 1.5vh, 14px);
          width: clamp(30px, 7vh, 48px);
          height: clamp(30px, 7vh, 48px);
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.22);
          background: rgba(20, 24, 32, 0.72);
          color: #f3f6fa;
          font-size: clamp(14px, 3.4vh, 22px);
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: auto;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(0,0,0,0.35);
          touch-action: manipulation;
        }
        .toggle.hidden { display: none; }
        .kbd {
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          padding: clamp(4px, 1.2vh, 10px) clamp(4px, 1vw, 12px) clamp(6px, 1.6vh, 14px);
          background: rgba(18, 22, 30, 0.96);
          border-top: 1px solid rgba(255,255,255,0.14);
          box-shadow: 0 -8px 28px rgba(0,0,0,0.45);
          display: none;
          flex-direction: column;
          gap: clamp(3px, 1vh, 8px);
          pointer-events: auto;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "DejaVu Sans", sans-serif;
          touch-action: manipulation;
        }
        .kbd.open { display: flex; }
        .row {
          display: flex;
          justify-content: center;
          gap: clamp(3px, 0.6vw, 6px);
          width: 100%;
        }
        .key {
          flex: 1 1 0;
          min-width: 0;
          height: clamp(28px, 8.2vh, 54px);
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: clamp(5px, 1.2vh, 10px);
          background: #2b3242;
          color: #f5f7fb;
          font-size: clamp(12px, 3.2vh, 22px);
          font-weight: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0 2px;
          touch-action: manipulation;
        }
        .key:active {
          background: #48546e;
          transform: scale(0.97);
        }
        .key.fn {
          background: #1f2533;
          color: #cfd8ea;
          font-size: clamp(10px, 2.6vh, 18px);
          flex: 1.25 1 0;
        }
        .key.wide-fn {
          flex: 1.6 1 0;
        }
        .key.wide-space {
          flex: 4.5 1 0;
          font-size: clamp(10px, 2.5vh, 17px);
          color: #cfd8ea;
        }
        .key.active {
          background: #3b82f6;
          color: #ffffff;
          border-color: #60a5fa;
        }
        .key.primary {
          background: #2563eb;
          color: #ffffff;
          border-color: #3b82f6;
        }
      </style>
      <button class="toggle" type="button" aria-label="Show keyboard">⌨</button>
      <div class="kbd" role="group" aria-label="Virtual keyboard"></div>
    `;

    toggleEl = shadow.querySelector(".toggle");
    kbdEl = shadow.querySelector(".kbd");

    toggleEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const deep = getDeepActiveElement();
      show(isEditable(deep) ? deep : activeEl);
    });

    (document.documentElement || document.body).appendChild(host);
  }

  function findEditableInPath(path) {
    for (const node of path) {
      if (isEditable(node)) return node;
    }
    return null;
  }

  window.addEventListener("focusin", (e) => {
    const path = typeof e.composedPath === "function" ? e.composedPath() : [e.target];
    if (isInsideHost(path)) return;
    const editable = findEditableInPath(path) || (isEditable(getDeepActiveElement()) ? getDeepActiveElement() : null);
    if (editable) {
      show(editable);
    }
  }, true);

  window.addEventListener("pointerdown", (e) => {
    const path = typeof e.composedPath === "function" ? e.composedPath() : [e.target];
    if (isInsideHost(path)) return;
    const editable = findEditableInPath(path);
    if (editable) {
      show(editable);
    } else if (visible) {
      hide();
    }
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureMounted, { once: true });
  } else {
    ensureMounted();
  }
})();
