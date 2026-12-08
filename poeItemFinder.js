// ==UserScript==
// @name         PoE item finder
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:40:15.780Z
// @description  try to take over the world!
// @author       You
// @match        https://www.pathofexile.com/trade/search/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=pathofexile.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/poeItemFinder.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/poeItemFinder.js
// ==/UserScript==

"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // src/lib/keybind.ts
  function compileModifiers(combo) {
    const parts = typeof combo === "string" ? combo.split("+") : combo;
    let mask = 0;
    for (const raw of parts) {
      const part = raw.trim().toLowerCase();
      if (!part) continue;
      const bit = MOD_NAMES[part];
      if (bit === void 0) {
        throw new Error(`keybind: unknown modifier "${raw}" in "${parts.join("+")}"`);
      }
      mask |= bit;
    }
    return mask;
  }
  function eventModifiers(event) {
    return (event.ctrlKey ? 1 /* Ctrl */ : 0) | (event.shiftKey ? 2 /* Shift */ : 0) | (event.metaKey ? 4 /* Meta */ : 0) | (event.altKey ? 8 /* Alt */ : 0);
  }
  function initBindings() {
    const result = {};
    for (let i = 0; i < 16; i++) {
      result[i] = {};
    }
    return result;
  }
  function compile(combo) {
    if (combo === "+") return {
      mod: 0,
      key: "+"
    };
    const parts = combo.split("+").map((p) => p.trim().toLowerCase());
    const last = parts[parts.length - 1];
    return {
      // The key itself may be a modifier too (e.g. keyhold("ctrl+shift")), so it counts as well
      mod: compileModifiers(parts.slice(0, -1)) | (MOD_NAMES[last] || 0),
      key: last
    };
  }
  function eventToStroke(event) {
    return {
      mod: eventModifiers(event),
      key: event.key.toLowerCase()
    };
  }
  function match(event, combo) {
    const stroke = typeof combo === "string" ? compile(combo) : combo;
    const eventStroke = eventToStroke(event);
    return eventStroke.key === stroke.key && eventStroke.mod === stroke.mod;
  }
  function keyhold(combo, hold, release) {
    const compiled = compile(combo);
    let state = false;
    document.addEventListener("keydown", (event) => {
      if (!state && match(event, compiled)) {
        state = true;
        hold(event);
      }
    });
    document.addEventListener("keyup", (event) => {
      if (state && match(event, compiled)) {
        state = false;
        release(event);
      }
    });
  }
  var MOD_NAMES, bindings;
  var init_keybind = __esm({
    "src/lib/keybind.ts"() {
      "use strict";
      MOD_NAMES = {
        ctrl: 1 /* Ctrl */,
        shift: 2 /* Shift */,
        meta: 4 /* Meta */,
        alt: 8 /* Alt */
      };
      bindings = initBindings();
    }
  });

  // src/lib/radialMenu.ts
  function onPointerMove(e) {
    lastPointerPos = { x: e.clientX, y: e.clientY };
  }
  function radialMenu(inputOptions, config = {}) {
    const options = inputOptions.map((i) => {
      var _a;
      if (typeof i === "string") {
        return { id: i, label: i, icon: "" };
      }
      return {
        id: i.id,
        label: (_a = i.label) != null ? _a : i.id,
        icon: i.icon || ""
      };
    });
    const normalizedConfig = {
      ...DEFAULT_CONFIG,
      ...config
    };
    let radiusOffset = normalizedConfig.menuRadius / 2;
    let center = { x: 0, y: 0 };
    const overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.zIndex = "2147483647";
    overlay.style.display = "none";
    overlay.style.background = "transparent";
    document.body.appendChild(overlay);
    const menu = document.createElement("div");
    menu.style.position = "absolute";
    menu.style.width = `${normalizedConfig.menuRadius}px`;
    menu.style.height = `${normalizedConfig.menuRadius}px`;
    menu.style.transform = "translate(-50%, -50%)";
    menu.style.filter = "drop-shadow(0 12px 40px rgba(0,0,0,0.35))";
    overlay.appendChild(menu);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", `${normalizedConfig.menuRadius}px`);
    svg.setAttribute("height", `${normalizedConfig.menuRadius}px`);
    svg.setAttribute("viewBox", `0 0 ${normalizedConfig.menuRadius} ${normalizedConfig.menuRadius}`);
    svg.style.display = "block";
    const anglePerSlice = 2 * Math.PI / options.length;
    const background = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    background.setAttribute("cx", radiusOffset.toString());
    background.setAttribute("cy", radiusOffset.toString());
    background.setAttribute("r", radiusOffset.toString());
    background.setAttribute("fill", normalizedConfig.background);
    background.setAttribute("stroke", normalizedConfig.stroke);
    background.setAttribute("stroke-width", "2");
    svg.appendChild(background);
    menu.appendChild(svg);
    let isOpen = false;
    let hoveredIndex = -1;
    const optionAngles = [];
    const slicePaths = [];
    const labelTexts = [];
    for (let i = 0; i < options.length; i++) {
      const opt = options[i];
      const angle = START_ANGLE + i * anglePerSlice;
      optionAngles.push(angle);
      const startAngle = angle - anglePerSlice / 2;
      const endAngle = angle + anglePerSlice / 2;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", createSlicePath(radiusOffset, startAngle, endAngle));
      path.setAttribute("fill", normalizedConfig.unhoverColor);
      path.setAttribute("stroke", normalizedConfig.stroke);
      path.setAttribute("stroke-width", "1");
      path.style.transition = "fill 0.15s ease";
      slicePaths.push(path);
      svg.appendChild(path);
      const labelRadius = (radiusOffset + DEADZONE_RADIUS) / 2;
      const labelX = radiusOffset + Math.cos(angle) * labelRadius;
      const labelY = radiusOffset + Math.sin(angle) * labelRadius;
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", labelX.toString());
      text.setAttribute("y", labelY.toString());
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "middle");
      text.setAttribute("fill", normalizedConfig.textColor);
      text.setAttribute("font-size", "12");
      text.setAttribute("font-family", "system-ui, -apple-system, Segoe UI, Roboto, sans-serif");
      text.setAttribute("pointer-events", "none");
      text.textContent = opt.label;
      labelTexts.push(text);
      svg.appendChild(text);
    }
    const deadzone = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    deadzone.setAttribute("cx", radiusOffset.toString());
    deadzone.setAttribute("cy", radiusOffset.toString());
    deadzone.setAttribute("r", DEADZONE_RADIUS.toString());
    deadzone.setAttribute("fill", normalizedConfig.background);
    deadzone.setAttribute("stroke", normalizedConfig.stroke);
    deadzone.setAttribute("stroke-width", "1");
    svg.appendChild(deadzone);
    function updateHoverState(index) {
      if (hoveredIndex === index) return;
      hoveredIndex = index;
      for (let i = 0; i < slicePaths.length; i++) {
        if (i === index) {
          slicePaths[i].setAttribute("fill", normalizedConfig.hoverColor);
        } else {
          slicePaths[i].setAttribute("fill", normalizedConfig.unhoverColor);
        }
      }
    }
    function clearHoverState() {
      hoveredIndex = -1;
      for (const path of slicePaths) {
        path.setAttribute("fill", normalizedConfig.unhoverColor);
      }
    }
    function getClosestOptionIndex(clientX, clientY) {
      const dx = clientX - center.x;
      const dy = clientY - center.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < DEADZONE_RADIUS) {
        return -1;
      }
      const clickAngle = Math.atan2(dy, dx);
      let closestIndex = 0;
      let minDiff = Infinity;
      for (let i = 0; i < optionAngles.length; i++) {
        let diff = Math.abs(clickAngle - optionAngles[i]);
        if (diff > Math.PI) {
          diff = 2 * Math.PI - diff;
        }
        if (diff < minDiff) {
          minDiff = diff;
          closestIndex = i;
        }
      }
      return closestIndex;
    }
    const onClickHandlers = {};
    let anyClickHandler = () => {
    };
    let closeHandler = () => {
    };
    function onClick(id, handler) {
      onClickHandlers[id] = handler;
    }
    function onAnyClick(handler) {
      anyClickHandler = handler;
    }
    function onClose(handler) {
      closeHandler = handler;
    }
    function onMenuClick(e) {
      e.preventDefault();
      e.stopPropagation();
      const closestIndex = getClosestOptionIndex(e.clientX, e.clientY);
      if (closestIndex === -1) return;
      const selectedOption = options[closestIndex];
      if (selectedOption) {
        selectOption(selectedOption.id);
      }
    }
    function selectOption(id) {
      var _a;
      (_a = onClickHandlers[id]) == null ? void 0 : _a.call(onClickHandlers, id);
      anyClickHandler(id);
      close();
    }
    function onMenuMouseMove(e) {
      const closestIndex = getClosestOptionIndex(e.clientX, e.clientY);
      if (closestIndex === -1) {
        clearHoverState();
      } else {
        updateHoverState(closestIndex);
      }
    }
    function onMenuMouseLeave() {
      clearHoverState();
    }
    menu.addEventListener("click", onMenuClick);
    menu.addEventListener("mousemove", onMenuMouseMove);
    menu.addEventListener("mouseleave", onMenuMouseLeave);
    function open(pos) {
      isOpen = true;
      overlay.style.display = "block";
      menu.style.left = `${pos.x}px`;
      menu.style.top = `${pos.y}px`;
      center = { ...pos };
      clearHoverState();
    }
    function openAtPointer() {
      open(lastPointerPos);
    }
    function close() {
      if (!isOpen) return;
      isOpen = false;
      overlay.style.display = "none";
      closeHandler();
    }
    function onKeyDown(e) {
      if (!isOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    }
    function onOverlayPointerDown(e) {
      if (!isOpen) return;
      if (e.target === overlay) {
        close();
      }
    }
    if (!isPointerEventBound) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      isPointerEventBound = true;
    }
    window.addEventListener("keydown", onKeyDown, true);
    overlay.addEventListener("pointerdown", onOverlayPointerDown);
    function destroy() {
      close();
      window.removeEventListener("keydown", onKeyDown, true);
      overlay.removeEventListener("pointerdown", onOverlayPointerDown);
      menu.removeEventListener("click", onMenuClick);
      menu.removeEventListener("mousemove", onMenuMouseMove);
      menu.removeEventListener("mouseleave", onMenuMouseLeave);
      overlay.remove();
    }
    function holdKey(combo) {
      console.log("radial hold key bound", combo);
      keyhold(combo, () => {
        openAtPointer();
      }, () => {
        const closestIndex = getClosestOptionIndex(lastPointerPos.x, lastPointerPos.y);
        if (closestIndex > -1) {
          selectOption(options[closestIndex].id);
        }
        close();
      });
    }
    return { open, openAtPointer, close, destroy, onClick, onAnyClick, onClose, holdKey };
  }
  function createSlicePath(radiusOffset, startAngle, endAngle) {
    const x1 = radiusOffset + Math.cos(startAngle) * DEADZONE_RADIUS;
    const y1 = radiusOffset + Math.sin(startAngle) * DEADZONE_RADIUS;
    const x2 = radiusOffset + Math.cos(startAngle) * radiusOffset;
    const y2 = radiusOffset + Math.sin(startAngle) * radiusOffset;
    const x3 = radiusOffset + Math.cos(endAngle) * radiusOffset;
    const y3 = radiusOffset + Math.sin(endAngle) * radiusOffset;
    const x4 = radiusOffset + Math.cos(endAngle) * DEADZONE_RADIUS;
    const y4 = radiusOffset + Math.sin(endAngle) * DEADZONE_RADIUS;
    return [
      `M ${x1} ${y1}`,
      `L ${x2} ${y2}`,
      `A ${radiusOffset} ${radiusOffset} 0 0 1 ${x3} ${y3}`,
      `L ${x4} ${y4}`,
      `A ${DEADZONE_RADIUS} ${DEADZONE_RADIUS} 0 0 0 ${x1} ${y1}`,
      "Z"
    ].join(" ");
  }
  var lastPointerPos, isPointerEventBound, DEADZONE_RADIUS, START_ANGLE, DARK_THEME, DEFAULT_CONFIG;
  var init_radialMenu = __esm({
    "src/lib/radialMenu.ts"() {
      "use strict";
      init_keybind();
      lastPointerPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      isPointerEventBound = false;
      DEADZONE_RADIUS = 22;
      START_ANGLE = -Math.PI / 2;
      DARK_THEME = {
        hoverColor: "rgba(255, 255, 255, 0.22)",
        unhoverColor: "rgba(255, 255, 255, 0.08)",
        background: "rgba(20, 20, 20, 0.95)",
        stroke: "rgba(255, 255, 255, 0.3)",
        textColor: "rgba(255, 255, 255, 1)"
      };
      DEFAULT_CONFIG = {
        menuRadius: 180,
        ...DARK_THEME
      };
    }
  });

  // src/lib/logger.ts
  var Logger;
  var init_logger = __esm({
    "src/lib/logger.ts"() {
      "use strict";
      Logger = class {
        constructor(prefix) {
          this.prefix = prefix;
          this.log("initialized");
        }
        log(...args) {
          console.log(`[${this.prefix}]`, ...args);
        }
      };
    }
  });

  // src/lib/qq.ts
  function qq(s, parent = document) {
    return parent.querySelectorAll(s);
  }
  function qq1(s, parent = document) {
    return parent.querySelector(s);
  }
  var init_qq = __esm({
    "src/lib/qq.ts"() {
      "use strict";
      window.qq = qq;
      window.qq1 = qq1;
    }
  });

  // src/entry/poeItemFinder.ts
  var require_poeItemFinder = __commonJS({
    "src/entry/poeItemFinder.ts"() {
      init_radialMenu();
      init_logger();
      init_qq();
      var options = [
        "Find item"
      ];
      var radial = radialMenu(options, {
        menuRadius: 400
      });
      var logger = new Logger("item-finder");
      (function() {
        "use strict";
        radial.holdKey("ctrl+shift+X");
        radial.onClick("Find item", () => {
          const statFilters = Array.from(qq(".multiselect.filter-select.filter-select-mutate li"));
          const regexes = statFilters.map((li) => li.textContent).map(pseudoToRegex).filter(Boolean);
          console.log("regexes", regexes);
          getItem(regexes);
        });
      })();
      async function getItem(regexes) {
        const item = example;
        const lines = item.trim().split("\n").filter(Boolean);
        const i = validateItem(lines);
        const rawMatched = ((i == null ? void 0 : i.rawAll) || "").split("\n").map((raw) => ({
          raw,
          rule: findRule(raw, regexes)
        }));
        console.log("rawMatched", rawMatched);
        return i;
      }
      function findRule(raw, regexes) {
        return regexes.find((rule) => raw.match(rule));
      }
      function validateItem(itemLines) {
        let record = {};
        const raw = [];
        try {
          let ii = 0;
          for (let si = 0; si < SECTION_DEFINITIONS.length; si++) {
            const section = SECTION_DEFINITIONS[si];
            for (; ii < itemLines.length; ii++) {
              const line = itemLines[ii];
              if (line === "--------") {
                if (section.includeRawAll && raw.length) {
                  record.rawAll = raw.join("\n");
                  raw.length = 0;
                }
                ii++;
                break;
              }
              if (section.includeRawAll) {
                raw.push(line);
              } else {
                const [def, val] = line.split(":");
                if (def in section) {
                  const key = section[def];
                  record[key] = val.trim();
                }
              }
            }
            if (section.includeRawAll && raw.length) {
              record.rawAll = raw.join("\n");
              raw.length = 0;
            }
          }
        } catch (e) {
          console.error("Failed to parse item:", e);
          return null;
        }
        return record;
      }
      var SECTION_DEFINITIONS = [
        //Item def
        {
          "Item Class": "itemClass",
          "Rarity": `rarity`
        },
        //Defenses
        {
          "Armour": "armor",
          "Energy Shield": "eShield",
          "Evasion": "evasion"
        },
        //Requirements
        {},
        //Sockets and links?
        {
          "Sockets": "sockets"
        },
        //Item shit like level
        {},
        //Prefix suffix stuff
        {
          includeRawAll: true
        }
      ];
      function pseudoToRegex(stat) {
        if (!/^pseudo\b/i.test(stat)) {
          return null;
        }
        let pattern = stat.trim();
        pattern = pattern.replace(/^pseudo\s+/i, "");
        pattern = pattern.replace(/\btotal\b/gi, "");
        pattern = pattern.replace(/\s+/g, " ").trim();
        pattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        pattern = pattern.replace(
          /\\\+#%/g,
          "[+-]?\\\\d+%"
        );
        pattern = pattern.replace(
          /\\\+#/g,
          "[+-]?\\\\d+"
        );
        pattern = pattern.replace(
          /#/g,
          "\\\\d+(?:\\\\.\\\\d+)?"
        );
        pattern = `(?:Adds\\s+)?${pattern}`;
        return new RegExp(`^${pattern}$`, "i");
      }
      var example = `
Item Class: Body Armours
Rarity: Rare
Hypnotic Shelter
Loricated Ringmail
--------
Armour: 536 (augmented)
Energy Shield: 131 (augmented)
--------
Requirements:
Level: 58
Str: 84
Int: 84 (unmet)
--------
Sockets: R 
--------
Item Level: 68
--------
+189 to Armour
+60 to maximum Energy Shield
+97 to maximum Life
Regenerate 19.7 Life per second
+30% to Fire Resistance
+29% to Cold Resistance
`;
    }
  });
  require_poeItemFinder();
})();
