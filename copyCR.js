// ==UserScript==
// @name         Copy CR
// @namespace    http://tampermonkey.net/
// @version      2026-07-12T15:53:21.276Z
// @description  try to take over the world!
// @author       You
// @match        https://code.amazon.com/reviews/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=amazon.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/copyCR.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/copyCR.js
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
  function initBindings() {
    const result = {};
    for (let i = 0; i < 8; i++) {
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
    const shift = parts.findIndex((p) => p === "shift") > -1 ? 2 /* Shift */ : 0;
    const ctrl = parts.findIndex((p) => p === "ctrl") > -1 ? 1 /* Ctrl */ : 0;
    const meta = parts.findIndex((p) => p === "meta") > -1 ? 4 /* Meta */ : 0;
    const last = parts[parts.length - 1];
    return {
      mod: meta + shift + ctrl,
      key: last.toLowerCase()
    };
  }
  function eventToStroke(event) {
    return {
      mod: (event.metaKey ? 4 /* Meta */ : 0) + (event.shiftKey ? 2 /* Shift */ : 0) + (event.ctrlKey ? 1 /* Ctrl */ : 0),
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
  var bindings, listener;
  var init_keybind = __esm({
    "src/lib/keybind.ts"() {
      "use strict";
      bindings = initBindings();
      listener = null;
    }
  });

  // src/entry/copyCR.ts
  var require_copyCR = __commonJS({
    "src/entry/copyCR.ts"() {
      init_keybind();
      (function() {
        "use strict";
        keybind("Shift+L", () => {
          var _a;
          const [_https, _empty, _base, _reviews, CR] = window.location.href.split("/");
          const title = (_a = document.querySelector(".summary-header")) == null ? void 0 : _a.textContent;
          const crUrl = `https://code.amazon.com/reviews/${CR}`;
          const data = `${title} ${crUrl}`;
          console.log("Writing to clipboard", data);
          navigator.clipboard.writeText(data).then(() => {
            console.log("Copied to clipboard");
          });
        });
      })();
    }
  });
  require_copyCR();
})();
