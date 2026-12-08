// ==UserScript==
// @name         IMG resize/focus
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:58:53.020Z
// @description  try to take over the world!
// @author       You
// @match        https://rule34.xxx/*
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/imgResize.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/imgResize.js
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

  // src/entry/imgResize.ts
  var require_imgResize = __commonJS({
    "src/entry/imgResize.ts"() {
      init_keybind();
      (function() {
        "use strict";
        keybind("f", () => {
          scale(1);
        });
        keybind("h", () => {
          scale(1.5);
        });
        keybind("z", () => {
          scale(2);
        });
      })();
      function scale(scale2) {
        const img = document.querySelector("#post-view #image");
        if (!img) return;
        const ratio = img.height / img.width;
        img.height = window.innerHeight * scale2;
        img.width = window.innerHeight / ratio * scale2;
        img.scrollTo();
      }
    }
  });
  require_imgResize();
})();
