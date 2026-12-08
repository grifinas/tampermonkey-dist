// ==UserScript==
// @name         YT tree sitter
// @namespace    http://tampermonkey.net/
// @description  try to take over the world!
// @author       You
// @match        https://www.youtube.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// @version      2026-12-08T16:58:53.020Z
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/ytTreeSitter.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/ytTreeSitter.js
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
  function lookup(event) {
    const stroke = eventToStroke(event);
    return bindings[stroke.mod][stroke.key] || null;
  }
  function keybind(combo, callback) {
    const compiled = compile(combo);
    if (bindings[compiled.mod][compiled.key]) {
      throw new Error(`Keybind ${combo} already exists`);
    }
    bindings[compiled.mod][compiled.key] = callback;
    if (!listener) {
      listener = (event) => {
        const callback2 = lookup(event);
        if (callback2) {
          callback2(event);
        }
      };
      document.addEventListener("keypress", listener);
      console.log("listener bound", bindings);
    }
  }
  var MOD_NAMES, bindings, listener;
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
      listener = null;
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

  // src/lib/treeSitter.ts
  function createTreeSitter(tree, options = {}) {
    let active = false;
    let current = null;
    let highlight = null;
    let label = null;
    let hints = [];
    const generatedKeybinds = options.generatedKeybinds || "asdfghjklqwertyuiopzxcvbnm1234567890";
    const logger = new Logger(options.loggerPrefix || "tree-sitter");
    function isVisible(element) {
      const rect = element.getBoundingClientRect();
      const result = rect.width > 0 && rect.height > 0;
      return result;
    }
    function getSiblings(cursor) {
      if (!cursor.parent) {
        logger.log("getSiblings return: no parent", { cursor });
        return [];
      }
      const { children = [] } = cursor.parent.node;
      const result = [];
      for (const child of children) {
        if (!child.dynamic) {
          const element = qq1(child.selector, cursor.parent.element);
          if (element && isVisible(element)) {
            result.push({ ...child, element });
          }
          continue;
        }
        qq(child.selector, cursor.parent.element).forEach((el) => {
          if (isVisible(el)) {
            result.push({
              ...child,
              element: el
            });
          }
        });
      }
      return result;
    }
    function getChildren(cursor) {
      const children = cursor.node.children || [];
      const result = [];
      for (const child of children) {
        if (!child.dynamic) {
          const element = qq1(child.selector, cursor.element);
          if (element && isVisible(element)) {
            result.push({
              node: child,
              element,
              parent: cursor,
              index: result.length
            });
          }
          continue;
        }
        qq(child.selector, cursor.element).forEach((el) => {
          if (isVisible(el)) {
            result.push({
              node: child,
              element: el,
              parent: cursor,
              index: result.length
            });
          }
        });
      }
      return result;
    }
    function setCurrent(cursor) {
      if (!cursor) {
        logger.log("setCurrent return: no cursor");
        return;
      }
      current = cursor;
      logger.log("setCurrent", {
        node: current.node,
        element: current.element,
        parent: current.parent,
        index: current.index
      });
      current.element.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest"
      });
      renderHighlight();
    }
    function ensureOverlay() {
      if (highlight && label) {
        logger.log("ensureOverlay return: overlay already exists");
        return;
      }
      highlight = document.createElement("div");
      label = document.createElement("div");
      Object.assign(highlight.style, {
        position: "fixed",
        zIndex: "2147483647",
        pointerEvents: "none",
        border: "3px solid #3ea6ff",
        borderRadius: "10px",
        boxShadow: "0 0 0 4px rgba(62, 166, 255, 0.28)",
        transition: "left 120ms, top 120ms, width 120ms, height 120ms"
      });
      Object.assign(label.style, {
        position: "fixed",
        zIndex: "2147483647",
        pointerEvents: "none",
        background: "#3ea6ff",
        color: "#000",
        font: "600 12px/1.3 sans-serif",
        padding: "4px 7px",
        borderRadius: "999px"
      });
      document.body.append(highlight, label);
    }
    function renderHighlight() {
      if (!current || !highlight || !label) {
        logger.log("renderHighlight return: missing state", {
          current,
          highlight,
          label
        });
        return;
      }
      const rect = current.element.getBoundingClientRect();
      Object.assign(highlight.style, {
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        display: "block"
      });
      Object.assign(label.style, {
        left: `${rect.left}px`,
        top: `${Math.max(0, rect.top - 26)}px`,
        display: "block"
      });
      label.textContent = current.node.label;
    }
    function hideOverlay() {
      highlight == null ? void 0 : highlight.remove();
      label == null ? void 0 : label.remove();
      highlight = null;
      label = null;
      clearHints();
    }
    function clearHints() {
      for (const hint of hints) {
        hint.highlight.remove();
        hint.label.remove();
      }
      hints = [];
    }
    function getHintKey(cursor, used) {
      var _a;
      const explicit = (_a = cursor.node.keybind) == null ? void 0 : _a.toLowerCase();
      if (explicit && !used.has(explicit)) {
        used.add(explicit);
        return explicit;
      }
      for (const key of generatedKeybinds) {
        if (!used.has(key)) {
          used.add(key);
          return key;
        }
      }
      return null;
    }
    function getHintLabelPosition(cursor) {
      const rect = cursor.element.getBoundingClientRect();
      if (cursor.node.hintDirection === "right") {
        return {
          left: rect.right + 6,
          top: rect.top + Math.max(0, (rect.height - 20) / 2)
        };
      }
      return {
        left: rect.left,
        top: Math.max(0, rect.top - 24)
      };
    }
    function renderHints(cursors) {
      clearHints();
      const used = /* @__PURE__ */ new Set();
      for (const cursor of cursors) {
        const key = getHintKey(cursor, used);
        if (!key) {
          logger.log("renderHints skipped: no available key", { cursor });
          continue;
        }
        const rect = cursor.element.getBoundingClientRect();
        const labelPosition = getHintLabelPosition(cursor);
        const hintHighlight = document.createElement("div");
        const hintLabel = document.createElement("div");
        Object.assign(hintHighlight.style, {
          position: "fixed",
          zIndex: "2147483646",
          pointerEvents: "none",
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          border: "2px solid #facc15",
          borderRadius: "10px",
          boxShadow: "0 0 0 3px rgba(250, 204, 21, 0.22)"
        });
        Object.assign(hintLabel.style, {
          position: "fixed",
          zIndex: "2147483647",
          pointerEvents: "none",
          left: `${labelPosition.left}px`,
          top: `${labelPosition.top}px`,
          background: "#facc15",
          color: "#000",
          font: "700 12px/1.3 sans-serif",
          padding: "3px 7px",
          borderRadius: "999px"
        });
        hintLabel.textContent = `${key}: ${cursor.node.label}`;
        document.body.append(hintHighlight, hintLabel);
        hints.push({
          key,
          cursor,
          highlight: hintHighlight,
          label: hintLabel
        });
      }
      logger.log("renderHints", {
        current,
        hints: hints.map((hint) => ({
          key: hint.key,
          node: hint.cursor.node,
          element: hint.cursor.element
        }))
      });
    }
    function updateHintPositions() {
      for (const hint of hints) {
        const rect = hint.cursor.element.getBoundingClientRect();
        const labelPosition = getHintLabelPosition(hint.cursor);
        Object.assign(hint.highlight.style, {
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`
        });
        Object.assign(hint.label.style, {
          left: `${labelPosition.left}px`,
          top: `${labelPosition.top}px`
        });
      }
    }
    function renderAllOverlays() {
      renderHighlight();
      updateHintPositions();
    }
    function renderCurrentLevelHints() {
      if (!current) {
        logger.log("renderCurrentLevelHints return: no current");
        return;
      }
      const children = getChildren(current);
      if (children.length) {
        renderHints(children);
        return;
      }
      if (current.parent) {
        renderHints(
          getSiblings(current).map((node, index) => ({
            node,
            element: node.element,
            parent: (current == null ? void 0 : current.parent) || null,
            index
          }))
        );
        return;
      }
      logger.log("renderCurrentLevelHints return: no children or siblings", {
        current
      });
    }
    function activateHint(key) {
      var _a;
      const hint = hints.find((item) => item.key === key.toLowerCase());
      if (!hint) {
        logger.log("activateHint return: no hint for key", {
          key,
          hints: hints.map((item) => item.key)
        });
        return;
      }
      setCurrent(hint.cursor);
      if ((_a = hint.cursor.node.children) == null ? void 0 : _a.length) {
        renderCurrentLevelHints();
        return;
      }
      selectCurrent();
    }
    function moveSibling(offset) {
      if (!current) {
        logger.log("moveSibling return: no current", { offset });
        return;
      }
      const siblings = getSiblings(current);
      if (!siblings.length) {
        logger.log("moveSibling return: no siblings", {
          current,
          offset
        });
        return;
      }
      const currentIndex = Math.max(
        0,
        siblings.findIndex((sibling) => sibling.element === (current == null ? void 0 : current.element))
      );
      const nextIndex = (currentIndex + offset + siblings.length) % siblings.length;
      const nextNode = siblings[nextIndex];
      logger.log("moveSibling", {
        offset,
        node: current.node,
        parent: current.parent,
        siblingsCount: siblings.length,
        siblings,
        currentElement: current.element,
        currentIndex,
        nextIndex,
        nextNode
      });
      setCurrent({
        node: nextNode,
        parent: current.parent,
        element: nextNode.element,
        index: nextIndex
      });
    }
    function moveDown(event) {
      if (!current) {
        logger.log("moveDown return: no current");
        return;
      }
      const firstChild = getChildren(current)[0];
      if (!firstChild) {
        logger.log("moveDown child skipped: no child element", {
          current
        });
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      setCurrent(firstChild);
    }
    function moveUp(event) {
      if (current == null ? void 0 : current.parent) {
        event.preventDefault();
        event.stopPropagation();
        setCurrent(current.parent);
        return;
      }
      logger.log("moveUp return: no parent", { current });
    }
    function selectCurrent() {
      if (!current) {
        logger.log("selectCurrent return: no current");
        return;
      }
      const clickable = current.element.matches("a, button, input, tp-yt-paper-item") ? current.element : current.element.querySelector("a, button, input, tp-yt-paper-item");
      (clickable || current.element).click();
      stop();
    }
    function start() {
      ensureOverlay();
      active = true;
      const element = qq1(tree.selector);
      if (!element) {
        logger.log("start return: root element not found", { tree });
        stop();
        return;
      }
      const root = {
        node: tree,
        element,
        parent: null,
        index: 0
      };
      setCurrent(root);
      renderCurrentLevelHints();
    }
    function stop() {
      active = false;
      current = null;
      hideOverlay();
    }
    function toggle() {
      if (active) {
        stop();
      } else {
        start();
      }
    }
    window.addEventListener("resize", renderAllOverlays);
    window.addEventListener("scroll", renderAllOverlays, true);
    window.addEventListener(
      "keydown",
      (event) => {
        if (!active) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft" || event.key === "ArrowUp" || event.key === "ArrowDown" || event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
        }
        if (event.key === "ArrowRight") {
          moveSibling(1);
          renderCurrentLevelHints();
        } else if (event.key === "ArrowLeft") {
          moveSibling(-1);
          renderCurrentLevelHints();
        } else if (event.key === "ArrowUp") {
          moveUp(event);
          renderCurrentLevelHints();
        } else if (event.key === "ArrowDown") {
          moveDown(event);
          renderCurrentLevelHints();
        } else if (event.key === "Escape") {
          stop();
        } else if (event.key.length === 1) {
          event.preventDefault();
          event.stopPropagation();
          activateHint(event.key);
        }
      },
      true
    );
    return {
      start,
      stop,
      toggle,
      selectCurrent,
      isActive: () => active
    };
  }
  var init_treeSitter = __esm({
    "src/lib/treeSitter.ts"() {
      "use strict";
      init_logger();
      init_qq();
    }
  });

  // src/entry/ytTreeSitter.ts
  var require_ytTreeSitter = __commonJS({
    "src/entry/ytTreeSitter.ts"() {
      init_keybind();
      init_treeSitter();
      var TREE = {
        selector: "body",
        label: "YouTube",
        dynamic: false,
        children: [
          {
            selector: "#logo",
            label: "Logo",
            dynamic: false
          },
          {
            selector: ".ytSearchboxComponentInput.yt-searchbox-input",
            label: "Search",
            dynamic: false
          },
          {
            selector: "#chips-wrapper",
            label: "Categories",
            dynamic: false,
            children: [
              {
                selector: "yt-chip-cloud-chip-renderer .ytChipShapeButtonReset",
                label: "Chip",
                dynamic: true
              }
            ]
          },
          {
            selector: "#contentContainer",
            label: "Side panel",
            dynamic: false,
            children: [
              {
                selector: "tp-yt-paper-item, ytd-guide-collapsible-entry-renderer",
                label: "Side panel item",
                hintDirection: "right",
                dynamic: true
              }
            ]
          },
          {
            selector: "#primary #contents",
            label: "Videos",
            keybind: "v",
            dynamic: false,
            children: [
              {
                selector: "ytd-rich-item-renderer",
                label: "Video",
                dynamic: true
              }
            ]
          },
          {
            selector: "#related #contents",
            label: "Related Videos",
            keybind: "v",
            dynamic: false,
            children: [
              {
                selector: "yt-lockup-view-model",
                label: "Video",
                dynamic: true
              }
            ]
          },
          {
            selector: "ytd-two-column-search-results-renderer",
            label: "Search Results",
            dynamic: false,
            children: [
              {
                selector: "#contents > *",
                label: "Video",
                dynamic: true
              }
            ]
          }
        ]
      };
      (function() {
        "use strict";
        const treeSitter = createTreeSitter(TREE, {
          loggerPrefix: "yt-tree-sitter",
          generatedKeybinds: "asdfghjklqwertyuiopzxcvbnm1234567890"
        });
        keybind("shift+:", (event) => {
          event.preventDefault();
          event.stopPropagation();
          treeSitter.toggle();
        });
        keybind("escape", () => {
          treeSitter.stop();
        });
      })();
    }
  });
  require_ytTreeSitter();
})();
