// ==UserScript==
// @name         Highlight Selected Text
// @namespace    https://tampermonkey.net/
// @version      2026-12-08T16:58:53.020Z
// @description  Highlight selected text with a red background using a keybind
// @match        *://*/*
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/highlighter.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/highlighter.js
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

  // src/html/floatingPanel.ts
  function createFloatingPanel(top, right, content = "") {
    const scriptPanel = document.createElement("div");
    scriptPanel.className = "script-panel";
    scriptPanel.innerHTML = content;
    scriptPanel.style.position = "fixed";
    scriptPanel.style.top = `${top}px`;
    scriptPanel.style.right = `${right}px`;
    scriptPanel.style.zIndex = `100000`;
    document.body.appendChild(scriptPanel);
    return scriptPanel;
  }
  var init_floatingPanel = __esm({
    "src/html/floatingPanel.ts"() {
      "use strict";
    }
  });

  // src/html/button.ts
  function createButton(parent, text, options = {}) {
    var _a, _b;
    const {
      variant = "primary",
      size = "medium"
    } = options;
    const button = document.createElement("button");
    button.innerHTML = text;
    const baseStyles = `
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s ease;
    outline: none;
  `;
    const sizeStyles = {
      small: "padding: 6px 12px; font-size: 12px;",
      medium: "padding: 8px 16px; font-size: 14px;",
      large: "padding: 12px 24px; font-size: 16px;"
    };
    const variantStyles = {
      primary: `
      background-color: #2196f3;
      color: white;
      &:hover { background-color: #1976d2; }
      &:active { background-color: #0d47a1; }
    `,
      secondary: `
      background-color: #e0e0e0;
      color: #424242;
      &:hover { background-color: #bdbdbd; }
      &:active { background-color: #9e9e9e; }
    `,
      danger: `
      background-color: #f44336;
      color: white;
      &:hover { background-color: #d32f2f; }
      &:active { background-color: #b71c1c; }
    `
    };
    button.style.cssText = `
    ${baseStyles}
    ${sizeStyles[size]}
    ${variantStyles[variant].replace(/&:hover/g, "").replace(/&:active/g, "")}
  `;
    const hoverStyle = ((_a = variantStyles[variant].match(/&:hover\s*{([^}]*)}/)) == null ? void 0 : _a[1]) || "";
    const activeStyle = ((_b = variantStyles[variant].match(/&:active\s*{([^}]*)}/)) == null ? void 0 : _b[1]) || "";
    button.addEventListener("mouseenter", () => {
      button.style.cssText += hoverStyle;
    });
    button.addEventListener("mouseleave", () => {
      button.style.cssText = `
      ${baseStyles}
      ${sizeStyles[size]}
      ${variantStyles[variant].replace(/&:hover/g, "").replace(/&:active/g, "")}
    `;
    });
    button.addEventListener("mousedown", () => {
      button.style.cssText += activeStyle;
    });
    button.addEventListener("mouseup", () => {
      button.style.cssText = `
      ${baseStyles}
      ${sizeStyles[size]}
      ${variantStyles[variant].replace(/&:hover/g, "").replace(/&:active/g, "")}
    `;
    });
    parent.appendChild(button);
    return button;
  }
  var init_button = __esm({
    "src/html/button.ts"() {
      "use strict";
    }
  });

  // src/html/input.ts
  var init_input = __esm({
    "src/html/input.ts"() {
      "use strict";
    }
  });

  // src/html/info.ts
  function createInfo(parent, text) {
    const info = document.createElement("div");
    info.textContent = text;
    parent.appendChild(info);
    return info;
  }
  var init_info = __esm({
    "src/html/info.ts"() {
      "use strict";
    }
  });

  // src/html/toast.ts
  var init_toast = __esm({
    "src/html/toast.ts"() {
      "use strict";
    }
  });

  // src/html/index.ts
  var init_html = __esm({
    "src/html/index.ts"() {
      "use strict";
      init_floatingPanel();
      init_button();
      init_input();
      init_info();
      init_toast();
    }
  });

  // src/lib/xpath.ts
  function getNodeByXPath(xpath) {
    try {
      const result = document.evaluate(
        xpath,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
      );
      return result.singleNodeValue;
    } catch (error) {
      console.warn("Could not get node by xpath", xpath, error);
      return null;
    }
  }
  function getXPath(node) {
    if (node === document) return "/";
    const parts = [];
    let current = node;
    while (current && current !== document) {
      const parentNode = current.parentNode;
      if (!parentNode) break;
      const parent = parentNode;
      const currentChild = current;
      if (current.nodeType === Node.TEXT_NODE) {
        const textSiblings = Array.from(parent.childNodes).filter(
          (n) => n.nodeType === Node.TEXT_NODE
        );
        const index = textSiblings.indexOf(currentChild) + 1;
        parts.unshift(`text()[${index}]`);
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        const el = current;
        const tag = el.localName;
        const sameTagSiblings = Array.from(parent.childNodes).filter(
          (n) => n.nodeType === Node.ELEMENT_NODE && n.localName === tag
        );
        const index = sameTagSiblings.indexOf(el) + 1;
        parts.unshift(`${tag}[${index}]`);
      } else {
        parts.unshift(`node()[1]`);
      }
      current = parentNode;
    }
    return "/" + parts.join("/");
  }
  var init_xpath = __esm({
    "src/lib/xpath.ts"() {
      "use strict";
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

  // src/lib/math.ts
  function range(min, max, value) {
    return Math.min(max, Math.max(min, value));
  }
  var init_math = __esm({
    "src/lib/math.ts"() {
      "use strict";
    }
  });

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

  // src/entry/highlighter.ts
  var require_highlighter = __commonJS({
    "src/entry/highlighter.ts"() {
      init_html();
      init_xpath();
      init_qq();
      init_math();
      init_radialMenu();
      var STORAGE_KEY = `tm_highlight_ranges:${location.href.split("#")[0]}`;
      var savedRanges = loadSerializedRanges();
      var elements = compose();
      var options = [
        "Toggle highlight panel",
        "Highlight yellow",
        "Highlight red",
        "Undo highlighting",
        "Clear all highlights"
      ];
      var radial = radialMenu(options, {
        menuRadius: 400
      });
      updatePanelRanges();
      (function() {
        "use strict";
        reloadRanges();
        radial.holdKey("ctrl+shift+X");
        radial.onClick("Clear all highlights", () => {
          savedRanges.length = 0;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRanges));
          reloadRanges();
        });
        radial.onClick("Toggle highlight panel", () => {
          elements.panel.hidden = !elements.panel.hidden;
        });
        radial.onClick("Highlight yellow", () => highlight("yellow"));
        radial.onClick("Highlight red", () => highlight("red"));
        radial.onClick("Undo highlighting", () => {
          var _a;
          const selection = window.getSelection();
          if (!selection || selection.rangeCount === 0) {
            return;
          }
          const range2 = selection.getRangeAt(0);
          const spans = getHighlightSpansIntersectingRange(range2);
          console.log("unhighlighting", range2, spans);
          if (spans.length === 0) {
            return;
          }
          const idsToRemove = /* @__PURE__ */ new Set();
          for (const span of spans) {
            const id = span.dataset.tmHighlightId;
            if (id) {
              idsToRemove.add(id);
            }
            unwrapHighlightSpan(span);
          }
          if (idsToRemove.size > 0) {
            for (let i = savedRanges.length - 1; i >= 0; i--) {
              const id = (_a = savedRanges[i]) == null ? void 0 : _a.id;
              if (id && idsToRemove.has(id)) {
                savedRanges.splice(i, 1);
              }
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRanges));
          }
          reloadRanges();
          selection.removeAllRanges();
        });
      })();
      function highlight(color) {
        console.log("highlighting", color);
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) {
          console.log("no selection");
          return;
        }
        const range2 = selection.getRangeAt(0);
        console.log("range", range2);
        if (range2.collapsed) {
          return;
        }
        saveRange(range2.cloneRange(), color);
        reloadRanges();
        selection.removeAllRanges();
      }
      function createNewHighlight(range2) {
        const span = document.createElement("span");
        span.dataset.tmHighlightId = range2.id;
        span.dataset.tmHighlightColor = range2.color;
        span.style.backgroundColor = range2.color;
        span.style.color = range2.color === "red" ? "white" : "";
        span.style.padding = "0 2px";
        const dRange = deserializeRange(range2);
        if (!dRange) return;
        if (!range2.text) {
          range2.text = dRange.toString().slice(0, 50);
        }
        try {
          dRange.surroundContents(span);
        } catch (e) {
          const contents = dRange.extractContents();
          span.appendChild(contents);
          dRange.insertNode(span);
        }
      }
      function saveRange(range2, color) {
        const serialized = serializeRange(range2, color);
        savedRanges.push(serialized);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRanges));
      }
      function reloadRanges() {
        clearExistingHighlights();
        savedRanges.map(createNewHighlight);
        updatePanelRanges();
      }
      function loadSerializedRanges() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        try {
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed)) return [];
          return parsed.filter(isSerializedRange);
        } catch (e) {
          return [];
        }
      }
      function isSerializedRange(value) {
        if (!value || typeof value !== "object") return false;
        const v = value;
        return typeof v.startXPath === "string" && typeof v.startOffset === "number" && typeof v.endXPath === "string" && typeof v.endOffset === "number" && typeof v.id === "string" && typeof v.color === "string";
      }
      function createHighlightId() {
        if (typeof crypto !== "undefined" && "randomUUID" in crypto && typeof crypto.randomUUID === "function") {
          return crypto.randomUUID();
        }
        return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
      }
      function clearExistingHighlights() {
        const spans = Array.from(document.querySelectorAll("span[data-tm-highlight-id]"));
        for (const span of spans) {
          unwrapHighlightSpan(span);
        }
      }
      function unwrapHighlightSpan(span) {
        const parent = span.parentNode;
        if (!parent) return;
        while (span.firstChild) {
          parent.insertBefore(span.firstChild, span);
        }
        parent.removeChild(span);
        if (parent instanceof Element) {
          parent.normalize();
        }
      }
      function getHighlightSpansIntersectingRange(range2) {
        const container = range2.commonAncestorContainer.nodeType === Node.ELEMENT_NODE ? range2.commonAncestorContainer : range2.commonAncestorContainer.parentElement;
        if (!container) return [];
        const spans = Array.from(container.querySelectorAll("span[data-tm-highlight-id]"));
        return spans.filter((span) => rangeIntersectsNode(range2, span));
      }
      function rangeIntersectsNode(range2, node) {
        try {
          const nodeRange = document.createRange();
          nodeRange.selectNodeContents(node);
          return range2.compareBoundaryPoints(Range.END_TO_START, nodeRange) < 0 && range2.compareBoundaryPoints(Range.START_TO_END, nodeRange) > 0;
        } catch (e) {
          return false;
        }
      }
      function serializeRange(range2, color = "yellow") {
        return {
          id: createHighlightId(),
          color,
          startXPath: getXPath(range2.startContainer),
          startOffset: range2.startOffset,
          endXPath: getXPath(range2.endContainer),
          endOffset: range2.endOffset,
          text: range2.toString().slice(0, 50)
        };
      }
      function deserializeRange(serialized) {
        const startNode = getNodeByXPath(serialized.startXPath);
        const endNode = getNodeByXPath(serialized.endXPath);
        if (!startNode || !endNode) {
          console.warn("Could not find nodes for xpath", serialized, startNode, endNode);
          return null;
        }
        try {
          const range2 = document.createRange();
          range2.setStart(startNode, serialized.startOffset);
          range2.setEnd(endNode, serialized.endOffset);
          return range2;
        } catch (error) {
          console.warn("Could not create range from serialized data", serialized, error);
          return null;
        }
      }
      function compose() {
        const panel = createFloatingPanel(50, 10);
        panel.style.backgroundColor = "grey";
        panel.style.padding = "10px";
        panel.hidden = true;
        const ranges = document.createElement("div");
        panel.appendChild(ranges);
        const prev = createButton(panel, "Prev");
        const next = createButton(panel, "Next");
        let index = 0;
        prev.onclick = () => {
          index = range(0, savedRanges.length - 1, index - 1);
          const highlightId = savedRanges[index].id;
          const span = qq1(`[data-tm-highlight-id="${highlightId}"]`);
          if (span) {
            span.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        };
        next.onclick = () => {
          index = range(0, savedRanges.length - 1, index + 1);
          const highlightId = savedRanges[index].id;
          const span = qq1(`[data-tm-highlight-id="${highlightId}"]`);
          if (span) {
            span.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        };
        return {
          panel,
          prev,
          next,
          ranges
        };
      }
      function updatePanelRanges() {
        elements.ranges.innerHTML = "";
        savedRanges.forEach((range2) => {
          const text = createInfo(elements.ranges, range2.text || range2.id);
          text.onclick = () => {
            const span = qq1(`[data-tm-highlight-id="${range2.id}"]`);
            if (span) {
              span.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          };
        });
      }
    }
  });
  require_highlighter();
})();
