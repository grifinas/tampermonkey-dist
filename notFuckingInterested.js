// ==UserScript==
// @name         Not fucking interested
// @namespace    http://tampermonkey.net/
// @version      2026-07-12T15:53:21.276Z
// @description  try to take over the world!
// @author       You
// @match        https://www.youtube.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/notFuckingInterested.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/notFuckingInterested.js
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

  // src/entry/notFuckingInterested.ts
  var require_notFuckingInterested = __commonJS({
    "src/entry/notFuckingInterested.ts"() {
      init_qq();
      (function() {
        "use strict";
        hookOnContent();
      })();
      var observer = new MutationObserver(observeListLoad);
      var contentChangeId = 0;
      function hookOnContent(i = 0) {
        if (i > 25) {
          console.log("giving up");
          return;
        }
        const content = document.querySelector("#contents");
        if (content === null) {
          setTimeout(() => hookOnContent(i + 1), 500);
        } else {
          observer.observe(content, { childList: true, subtree: true });
          handleListLoad();
        }
      }
      function observeListLoad() {
        const thisChange = contentChangeId;
        contentChangeId++;
        setTimeout(() => {
          if (thisChange + 1 === contentChangeId) {
            handleListLoad();
          }
        }, 1e3);
      }
      function handleListLoad() {
        const buttons = qq('#contents button[aria-label="More actions"]');
        console.log("hooked onto", buttons.length);
        buttons.forEach((button) => button.removeEventListener("click", onQuickDelete));
        buttons.forEach((button) => button.addEventListener("click", onQuickDelete));
      }
      function onQuickDelete(e) {
        if (e.ctrlKey || e.altKey) {
          console.log("ctrl clicked");
          setTimeout(() => {
            const allStrings = qq('ytd-popup-container span[role="text"]');
            const notInterested = Array.from(allStrings).find((s) => s.textContent === "Not interested");
            if (!notInterested) {
              console.warn("Failed to find not interested button, skipping");
              return;
            }
            notInterested.click();
          }, 0);
        }
      }
    }
  });
  require_notFuckingInterested();
})();
