// ==UserScript==
// @name         Keyboard next/prev
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:40:15.780Z
// @description  try to take over the world!
// @author       You
// @match        https://rule34.xxx/*
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/keyboardNextPriev.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/keyboardNextPriev.js
// ==/UserScript==

"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // src/entry/keyboardNextPriev.ts
  var require_keyboardNextPriev = __commonJS({
    "src/entry/keyboardNextPriev.ts"() {
      (function() {
        "use strict";
        document.addEventListener("keydown", (e) => {
          const links = document.querySelectorAll("#paginator a");
          if (!links) return;
          if (e.key === "ArrowRight") {
            const secondToLast = Array.from(links)[links.length - 2];
            secondToLast.click();
          } else if (e.key === "ArrowLeft") {
            const second = Array.from(links)[1];
            second.click();
          }
        });
      })();
    }
  });
  require_keyboardNextPriev();
})();
