// ==UserScript==
// @name         ytSpeedup
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:58:53.020Z
// @description  try to take over the world!
// @author       You
// @match        https://www.youtube.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/ytSpeedup.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/ytSpeedup.js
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

  // src/html/toast.ts
  function createToast(message, params = {}) {
    const {
      duration = 3e3,
      position = "top-right",
      type = "info"
    } = params;
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.style.cssText = `
      position: fixed;
      ${position.includes("top") ? "top" : "bottom"}: 20px;
      ${position.includes("right") ? "right" : "left"}: 20px;
      max-width: 300px;
      z-index: 9999;
    `;
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.style.cssText = `
    padding: 12px 24px;
    margin: 8px;
    background-color: ${type === "success" ? "#4caf50" : type === "error" ? "#f44336" : "#2196f3"};
    color: white;
    border-radius: 4px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    opacity: 0;
    transition: opacity 0.3s ease-in-out;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => {
      toast.style.opacity = "1";
    });
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => {
        container.removeChild(toast);
        if (container.children.length === 0) {
          document.body.removeChild(container);
        }
      }, 300);
    }, duration);
  }
  var init_toast = __esm({
    "src/html/toast.ts"() {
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

  // src/entry/ytSpeedup.ts
  var require_ytSpeedup = __commonJS({
    "src/entry/ytSpeedup.ts"() {
      init_toast();
      init_keybind();
      init_logger();
      init_qq();
      var logger = new Logger("yt-speedup");
      (function() {
        "use strict";
        keybind("+", () => {
          qq("video").forEach((video) => {
            video.playbackRate += 0.25;
            createToast(String(video.playbackRate));
          });
        });
        keybind("-", () => {
          qq("video").forEach((video) => {
            video.playbackRate -= 0.25;
            createToast(String(video.playbackRate));
          });
        });
      })();
    }
  });
  require_ytSpeedup();
})();
