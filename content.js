(() => {
  "use strict";

  const STORAGE_KEY = "vndevil-ioffice-theme";

  const THEMES = {
    PRO: "vndevil-pro",
    DARK_PRO: "vndevil-dark-pro",
    TAILWIND_PRO: "vndevil-tailwind-pro",
    TAILWIND_DARK: "vndevil-tailwind-dark-pro",
    DEFAULT: "default-vnpt"
  };

  const THEME_OPTIONS = [
    { label: "CNTH-LIGHT", value: THEMES.PRO },
    { label: "CNTH-DARK", value: THEMES.DARK_PRO },
    { label: "CNTH-TAILWIND-LIGHT", value: THEMES.TAILWIND_PRO },
    { label: "CNTH-TAILWIND-DARK", value: THEMES.TAILWIND_DARK },
    { label: "VNPT Default", value: THEMES.DEFAULT }
  ];

  const ROOT_COMMON_CLASS = "ioffice-vndevil-skin";
  const ROOT_LIGHT_CLASS = "ioffice-modern-skin";
  const ROOT_DARK_CLASS = "ioffice-dark-skin";
  const ROOT_TAILWIND_CLASS = "ioffice-tailwind-skin";
  const ROOT_TAILWIND_DARK_CLASS = "ioffice-tailwind-dark-skin";
  const BODY_COMMON_CLASS = "ioffice-vndevil-skin-body";
  const BODY_LIGHT_CLASS = "ioffice-modern-skin-body";
  const BODY_DARK_CLASS = "ioffice-dark-skin-body";
  const BODY_TAILWIND_CLASS = "ioffice-tailwind-skin-body";
  const BODY_TAILWIND_DARK_CLASS = "ioffice-tailwind-dark-skin-body";
  const SWITCHER_ID = "vndevil-theme-switcher";
  const SELECT_ID = "vndevil-theme-select";
  const HEADER_INFO_ID = "vndevil-header-info";
  const HEADER_META_ID = "vndevil-header-meta";
  const HEADER_CLOCK_ID = "vndevil-header-clock";
  const MINIFIED_MENU_OPEN_CLASS = "vndevil-menu-open";
  const MINIFIED_MENU_HOVER_BOUND = "vndevilMinifiedHoverBound";

  // Every element the extension creates has an id starting with this prefix,
  // so mutations coming from our own UI can be recognised and ignored.
  const OWN_ID_SELECTOR = '[id^="vndevil-"]';

  const GRID_TABLE_SELECTOR = "table.tree-unit-emp, table#dt_basic_test";
  const GRID_MARKER_CLASS = "vndevil-task-grid";

  const isKnownTheme = (theme) => THEME_OPTIONS.some((option) => option.value === theme);

  const getSavedTheme = () => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY);
      return isKnownTheme(savedTheme) ? savedTheme : THEMES.PRO;
    } catch (error) {
      return THEMES.PRO;
    }
  };

  const saveTheme = (theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      // The theme can still be applied for the current page when storage is blocked.
    }
  };

  let currentTheme = getSavedTheme();
  let refreshQueued = false;
  let clockTimer = null;

  /* ---------------------------------------------------------------- *
   * Guarded DOM writes: never touch the DOM unless the value actually
   * changes. No-op writes produce no mutation records, which keeps the
   * MutationObserver quiet and prevents refresh feedback loops.
   * ---------------------------------------------------------------- */

  const setClass = (element, className, shouldHaveClass) => {
    if (!element) {
      return;
    }

    if (shouldHaveClass && !element.classList.contains(className)) {
      element.classList.add(className);
    } else if (!shouldHaveClass && element.classList.contains(className)) {
      element.classList.remove(className);
    }
  };

  const setText = (element, text) => {
    if (element && element.textContent !== text) {
      element.textContent = text;
    }
  };

  const syncSelectValue = () => {
    const select = document.getElementById(SELECT_ID);
    if (select && select.value !== currentTheme) {
      select.value = currentTheme;
    }
  };

  const applyTheme = (theme = currentTheme) => {
    currentTheme = isKnownTheme(theme) ? theme : THEMES.PRO;

    const root = document.documentElement;
    const useCustomTheme = currentTheme !== THEMES.DEFAULT;
    const useDarkTheme = currentTheme === THEMES.DARK_PRO;
    const useLightTheme = currentTheme === THEMES.PRO;
    const useTailwindTheme = currentTheme === THEMES.TAILWIND_PRO;
    const useTailwindDarkTheme = currentTheme === THEMES.TAILWIND_DARK;

    setClass(root, ROOT_COMMON_CLASS, useCustomTheme);
    setClass(root, ROOT_LIGHT_CLASS, useLightTheme);
    setClass(root, ROOT_DARK_CLASS, useDarkTheme);
    setClass(root, ROOT_TAILWIND_CLASS, useTailwindTheme);
    setClass(root, ROOT_TAILWIND_DARK_CLASS, useTailwindDarkTheme);

    if (document.body) {
      setClass(document.body, BODY_COMMON_CLASS, useCustomTheme);
      setClass(document.body, BODY_LIGHT_CLASS, useLightTheme);
      setClass(document.body, BODY_DARK_CLASS, useDarkTheme);
      setClass(document.body, BODY_TAILWIND_CLASS, useTailwindTheme);
      setClass(document.body, BODY_TAILWIND_DARK_CLASS, useTailwindDarkTheme);
    }

    syncSelectValue();
  };

  /* ------------------------------ Header UI ------------------------------ */

  const buildOption = ({ label, value }) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  };

  const getThemeLabel = () =>
    THEME_OPTIONS.find((option) => option.value === currentTheme)?.label || "VNPT Default";

  const formatClock = (date) => {
    const pad = (value) => String(value).padStart(2, "0");
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  const updateHeaderInfo = () => {
    setText(document.getElementById(HEADER_META_ID), `CNTH Themes | ${getThemeLabel()}`);
    setText(document.getElementById(HEADER_CLOCK_ID), formatClock(new Date()));
  };

  const stopClock = () => {
    if (clockTimer) {
      window.clearInterval(clockTimer);
      clockTimer = null;
    }
  };

  const startClock = () => {
    if (clockTimer || document.hidden || !document.getElementById(HEADER_CLOCK_ID)) {
      return;
    }

    updateHeaderInfo();
    clockTimer = window.setInterval(updateHeaderInfo, 1000);
  };

  // The clock is pure decoration: pause it entirely while the tab is hidden
  // so background iOffice tabs cost nothing on low-end machines.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopClock();
    } else {
      startClock();
    }
  });

  const installHeaderInfo = () => {
    const header = document.getElementById("header-top");
    if (!header) {
      return;
    }

    if (currentTheme === THEMES.DEFAULT) {
      document.getElementById(HEADER_INFO_ID)?.remove();
      stopClock();
      return;
    }

    const host = header.querySelector(".head-right") || header.querySelector(".pull-right") || header;
    let wrapper = document.getElementById(HEADER_INFO_ID);

    if (!wrapper) {
      wrapper = document.createElement("div");
      wrapper.id = HEADER_INFO_ID;

      const meta = document.createElement("div");
      meta.id = HEADER_META_ID;

      const clock = document.createElement("div");
      clock.id = HEADER_CLOCK_ID;

      wrapper.append(meta, clock);

      const anchor = document.getElementById(SWITCHER_ID);
      if (anchor) {
        host.insertBefore(wrapper, anchor);
      } else {
        host.insertBefore(wrapper, host.firstChild);
      }
    }

    updateHeaderInfo();
    startClock();
  };

  const installThemeSwitcher = () => {
    const header = document.getElementById("header-top");
    if (!header || document.getElementById(SWITCHER_ID)) {
      syncSelectValue();
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.id = SWITCHER_ID;

    const label = document.createElement("label");
    label.htmlFor = SELECT_ID;
    label.textContent = "Theme";

    const select = document.createElement("select");
    select.id = SELECT_ID;
    select.setAttribute("aria-label", "Choose iOffice theme");
    THEME_OPTIONS.forEach((option) => select.appendChild(buildOption(option)));
    select.value = currentTheme;
    select.addEventListener("change", () => {
      applyTheme(select.value);
      saveTheme(currentTheme);
      updateHeaderInfo();
      installHeaderInfo();
    });

    wrapper.append(label, select);

    const host = header.querySelector(".head-right") || header.querySelector(".pull-right") || header;
    host.insertBefore(wrapper, host.firstChild);
  };

  /* --------------------------- Page enhancements ------------------------- */

  const fixFilterLayout = () => {
    document.querySelectorAll(".well .filter.pull-left").forEach((filter) => {
      filter.classList.remove("pull-left");
    });
  };

  // Row states (unread/done/overdue), column styling and pills are handled
  // entirely by CSS (nth-child / [is_read] / :has()). JS only tags matching
  // tables once, so large grids cost nothing to keep enhanced.
  const enhanceTaskGrids = () => {
    document.querySelectorAll(GRID_TABLE_SELECTOR).forEach((table) => {
      setClass(table, GRID_MARKER_CLASS, true);
    });
  };

  const installMinifiedMenuHover = () => {
    const nav = document.querySelector("#left-panel.custom nav");
    if (!nav || nav.dataset[MINIFIED_MENU_HOVER_BOUND] === "1") {
      return;
    }

    nav.dataset[MINIFIED_MENU_HOVER_BOUND] = "1";
    const closeTimers = new WeakMap();

    const getMenuItem = (target) =>
      target instanceof Element ? target.closest("#left-panel.custom nav > ul > li") : null;

    const openItem = (item) => {
      const timer = closeTimers.get(item);
      if (timer) {
        clearTimeout(timer);
      }

      item.parentElement.querySelectorAll(`.${MINIFIED_MENU_OPEN_CLASS}`).forEach((openMenu) => {
        if (openMenu !== item) {
          openMenu.classList.remove(MINIFIED_MENU_OPEN_CLASS);
        }
      });
      setClass(item, MINIFIED_MENU_OPEN_CLASS, true);
    };

    const scheduleCloseItem = (item) => {
      const timer = setTimeout(() => {
        if (!item.matches(":hover")) {
          item.classList.remove(MINIFIED_MENU_OPEN_CLASS);
        }
      }, 350);
      closeTimers.set(item, timer);
    };

    nav.addEventListener("mouseover", (event) => {
      const item = getMenuItem(event.target);
      if (item && nav.contains(item)) {
        openItem(item);
      }
    });

    nav.addEventListener("mouseout", (event) => {
      const item = getMenuItem(event.target);
      if (!item) {
        return;
      }

      const nextTarget = event.relatedTarget;
      if (nextTarget && item.contains(nextTarget)) {
        return;
      }

      scheduleCloseItem(item);
    });
  };

  /* ------------------------------- Refresh ------------------------------- */

  const refresh = () => {
    applyTheme(currentTheme);
    installThemeSwitcher();
    installHeaderInfo();
    installMinifiedMenuHover();
    fixFilterLayout();
    enhanceTaskGrids();
  };

  // Coalesce refreshes and run them when the browser is idle. Enhancements
  // are cosmetic, so trading a little latency for zero jank is the right
  // call on weak hardware (dataTables redraws fire hundreds of mutations).
  const scheduleRefresh = () => {
    if (refreshQueued) {
      return;
    }

    refreshQueued = true;
    const run = () => {
      refreshQueued = false;
      refresh();
    };

    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(run, { timeout: 300 });
    } else {
      window.setTimeout(run, 120);
    }
  };

  const isOwnMutation = (record) => {
    const node = record.target;
    const element = node instanceof Element ? node : node.parentElement;
    return Boolean(element && element.closest(OWN_ID_SELECTOR));
  };

  // Ignore mutation batches produced by the extension itself (e.g. the
  // one-second clock tick). Large batches are always from the host page,
  // so skip the per-record scan for them.
  const shouldReactTo = (records) => {
    if (records.length > 25) {
      return true;
    }
    return records.some((record) => !isOwnMutation(record));
  };

  refresh();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh, { once: true });
  }

  // Structure observer: childList only. Our own enhancements only change
  // class attributes, so they can never re-trigger this observer.
  new MutationObserver((records) => {
    if (shouldReactTo(records)) {
      scheduleRefresh();
    }
  }).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  // Theme-class guard: watches only <html>/<body> class attributes so the
  // skin survives the host app rewriting className. applyTheme() uses
  // guarded writes, so this settles immediately instead of looping.
  const classGuard = new MutationObserver(() => applyTheme());
  const guardThemeClasses = () => {
    classGuard.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    if (document.body) {
      classGuard.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }
  };

  if (document.body) {
    guardThemeClasses();
  } else {
    document.addEventListener("DOMContentLoaded", guardThemeClasses, { once: true });
  }
})();
