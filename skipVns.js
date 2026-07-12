// ==UserScript==
// @name         Skip VNs
// @namespace    http://tampermonkey.net/
// @version      2026-07-12T15:53:21.276Z
// @description  try to take over the world!
// @author       You
// @match        https://itch.io/games/tag-adult
// @icon         https://www.google.com/s2/favicons?sz=64&domain=itch.io
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/skipVns.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/skipVns.js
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

  // src/lib/onAnyHttpRequest.ts
  function onAnyHttpRequest(requestCallback, promiseCallback) {
    var origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function() {
      const [method, url] = arguments;
      this.addEventListener("load", function() {
        requestCallback(method, url, this);
      });
      this.addEventListener("loadend", () => {
        promiseCallback == null ? void 0 : promiseCallback(this);
      });
      origOpen.apply(this, arguments);
    };
  }
  var init_onAnyHttpRequest = __esm({
    "src/lib/onAnyHttpRequest.ts"() {
      "use strict";
    }
  });

  // src/entry/skipVns.ts
  var require_skipVns = __commonJS({
    "src/entry/skipVns.ts"() {
      init_onAnyHttpRequest();
      (function() {
        "use strict";
        const unwantedGenres = ["Visual Novel"];
        filterOutGenres(unwantedGenres);
        onAnyHttpRequest((_, url) => {
          if (url.startsWith("https://itch.io/games/tag-adult")) {
            setTimeout(() => filterOutGenres(unwantedGenres), 500);
          }
        });
      })();
      function filterOutGenres(genres) {
        const gameNodes = document.querySelectorAll(".game_grid_widget .game_cell");
        gameNodes.forEach((node) => {
          try {
            const genreNode = node.querySelector(".game_genre");
            if (genreNode && genres.includes(genreNode.textContent)) {
              node.remove();
            }
          } catch (e) {
            console.error(node, e);
          }
        });
      }
    }
  });
  require_skipVns();
})();
