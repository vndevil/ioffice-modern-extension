(() => {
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
  let scheduled = false;
  let clockTimer = null;

  const syncSelectValue = () => {
    const select = document.getElementById(SELECT_ID);
    if (select && select.value !== currentTheme) {
      select.value = currentTheme;
    }
  };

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
    const meta = document.getElementById(HEADER_META_ID);
    const clock = document.getElementById(HEADER_CLOCK_ID);

    if (meta) {
      meta.textContent = `CNTH Themes | ${getThemeLabel()}`;
    }

    if (clock) {
      clock.textContent = formatClock(new Date());
    }
  };

  const installHeaderInfo = () => {
    const header = document.getElementById("header-top");
    if (!header) {
      return;
    }

    if (currentTheme === THEMES.DEFAULT) {
      document.getElementById(HEADER_INFO_ID)?.remove();
      if (clockTimer) {
        window.clearInterval(clockTimer);
        clockTimer = null;
      }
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

    if (!clockTimer) {
      clockTimer = window.setInterval(updateHeaderInfo, 1000);
    }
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
    });

    wrapper.append(label, select);

    const host = header.querySelector(".head-right") || header.querySelector(".pull-right") || header;
    host.insertBefore(wrapper, host.firstChild);
  };

  const fixFilterLayout = () => {
    document.querySelectorAll(".well .filter.pull-left").forEach((filter) => {
      filter.classList.remove("pull-left");
    });
  };

  const enhanceTaskGrids = () => {
    document.querySelectorAll("table.tree-unit-emp, table#dt_basic_test").forEach((table) => {
      table.classList.add("vndevil-task-grid");

      table.querySelectorAll("thead th").forEach((headerCell) => {
        const sortIcon = headerCell.querySelector(".fa");
        if (sortIcon) {
          sortIcon.classList.add("vndevil-sort-icon");
        }
      });

      table.querySelectorAll("tbody tr").forEach((row) => {
        const cells = Array.from(row.children);
        if (!cells.length) {
          return;
        }

        row.classList.toggle("vndevil-grid-unread", row.getAttribute("is_read") === "0" || row.style.fontWeight === "bold");

        const statusIcon = row.querySelector("#divStatus .fa");
        row.classList.toggle("vndevil-grid-done", Boolean(statusIcon?.classList.contains("text-green")));
        row.classList.toggle("vndevil-grid-overdue", Boolean(statusIcon?.classList.contains("text-red")));

        cells.forEach((cell, index) => {
          cell.style.removeProperty("color");
          cell.classList.remove(
            "vndevil-grid-flag",
            "vndevil-grid-leader",
            "vndevil-grid-date",
            "vndevil-grid-owner",
            "vndevil-grid-task",
            "vndevil-grid-role",
            "vndevil-grid-status",
            "vndevil-grid-review",
            "vndevil-grid-actions"
          );

          if (index === 0) {
            cell.classList.add("vndevil-grid-flag");
          } else if (index === 1) {
            cell.classList.add("vndevil-grid-leader");
          } else if (index === 2 || index === 3) {
            cell.classList.add("vndevil-grid-date");
          } else if (index === 4) {
            cell.classList.add("vndevil-grid-owner");
          } else if (index === 5) {
            cell.classList.add("vndevil-grid-task");
          } else if (index === 7) {
            cell.classList.add("vndevil-grid-role");
          } else if (index === 8) {
            cell.classList.add("vndevil-grid-status");
          } else if (index === 9) {
            cell.classList.add("vndevil-grid-review");
          } else if (index === 10) {
            cell.classList.add("vndevil-grid-actions");
          }
        });

        const role = row.querySelector("#divVaitro");
        if (role) {
          role.classList.add("vndevil-grid-role-pill");
        }

        const review = row.querySelector("#divLanhDaoDanhGia");
        if (review) {
          review.classList.add("vndevil-grid-review-text");
        }

        const statusWrap = row.querySelector("#divStatus");
        if (statusWrap) {
          statusWrap.classList.add("vndevil-grid-status-wrap");
        }

        const remindButton = row.querySelector(".btn-info.btn-xs.info");
        if (remindButton) {
          remindButton.classList.add("vndevil-grid-remind-btn");
        }
      });
    });
  };

  const installMinifiedMenuHover = () => {
    const nav = document.querySelector("#left-panel.custom nav");
    if (!nav || nav.dataset[MINIFIED_MENU_HOVER_BOUND] === "1") {
      return;
    }

    nav.dataset[MINIFIED_MENU_HOVER_BOUND] = "1";
    const closeTimers = new WeakMap();

    const getMenuItem = (target) => target.closest("#left-panel.custom nav > ul > li");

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
      item.classList.add(MINIFIED_MENU_OPEN_CLASS);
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

  const refresh = () => {
    applyTheme(currentTheme);
    installThemeSwitcher();
    installHeaderInfo();
    installMinifiedMenuHover();

    fixFilterLayout();
    enhanceTaskGrids();
  };

  const scheduleRefresh = () => {
    if (scheduled) {
      return;
    }

    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      refresh();
    });
  };

  refresh();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh, { once: true });
  }

  new MutationObserver(scheduleRefresh).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
    childList: true,
    subtree: true
  });
})();
