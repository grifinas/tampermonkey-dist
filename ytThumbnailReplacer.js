// ==UserScript==
// @name         YT thumbnail replacer
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:19:24.365Z
// @description  try to take over the world!
// @author       You
// @match        https://www.youtube.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/ytThumbnailReplacer.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/ytThumbnailReplacer.js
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

  // src/lib/string.ts
  function splitAtLast(str, char) {
    const i = str.lastIndexOf(char);
    if (i === -1) return [str, ""];
    return [str.substring(0, i), str.substring(i + char.length)];
  }
  var init_string = __esm({
    "src/lib/string.ts"() {
      "use strict";
    }
  });

  // src/lib/debounce.ts
  function debounce(callback, wait = 1e3) {
    const thisCall = callId;
    callId++;
    setTimeout(() => {
      if (thisCall + 1 === callId) {
        callback();
      }
    }, wait);
  }
  var callId;
  var init_debounce = __esm({
    "src/lib/debounce.ts"() {
      "use strict";
      callId = 0;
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

  // src/entry/ytThumbnailReplacer.ts
  var require_ytThumbnailReplacer = __commonJS({
    "src/entry/ytThumbnailReplacer.ts"() {
      init_qq();
      init_string();
      init_debounce();
      init_logger();
      var logger = new Logger("yt-thumbnail-replacer");
      (function() {
        "use strict";
        hookOnContent();
      })();
      var observer = new MutationObserver(() => debounce(handleListLoad));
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
      function handleListLoad() {
        logger.log("handling list load");
        const thumbnails = Array.from(qq("yt-thumbnail-view-model img"));
        thumbnails.forEach((thumbnail) => {
          const { src } = thumbnail;
          if (!src) return;
          try {
            const url = new URL(src);
            const [pathPart] = splitAtLast(url.pathname, "/");
            thumbnail.src = `https://${url.hostname}${pathPart}/hq3.jpg${url.search}`;
            thumbnail.style.borderLeft = "2px solid green";
          } catch (e) {
            console.log("Failed to make url for", thumbnail, e);
          }
        });
      }
    }
  });
  require_ytThumbnailReplacer();
})();
