// ==UserScript==
// @name         Twitch stream
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:19:24.365Z
// @description  try to take over the world!
// @author       You
// @match        https://www.twitch.tv/*
// @connect      127.0.0.1
// @connect      localhost
// @icon         https://www.google.com/s2/favicons?sz=64&domain=twitch.tv
// @grant        GM_xmlhttpRequest
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/twitchStream.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/twitchStream.js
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

  // src/entry/twitchStream.ts
  var require_twitchStream = __commonJS({
    "src/entry/twitchStream.ts"() {
      init_qq();
      init_logger();
      var logger = new Logger("twitch-stream");
      (function() {
        "use strict";
        const playerContainer = qq1(".video-player__default-player");
        if (playerContainer) {
          const observer = new MutationObserver(injectButton);
          observer.observe(playerContainer, { childList: true, subtree: true });
          injectButton();
        } else {
          const bodyObserver = new MutationObserver(() => {
            const container = qq1(".video-player__default-player");
            if (!container) return;
            bodyObserver.disconnect();
            const observer = new MutationObserver(injectButton);
            observer.observe(container, { childList: true, subtree: true });
            injectButton();
          });
          bodyObserver.observe(document.body, { childList: true, subtree: true });
        }
      })();
      function notifyStream(channel) {
        logger.log("notifying stream", channel);
        window.GM_xmlhttpRequest({
          method: "POST",
          url: "http://127.0.0.1:3000/stream",
          headers: {
            "Content-Type": "application/json"
          },
          data: JSON.stringify({ channel }),
          onload: (response) => {
            logger.log("response", response.status, response.responseText);
          },
          onerror: (error) => {
            logger.log("error", error);
          }
        });
      }
      function currentChannel() {
        const channel = window.location.pathname.split("/")[1];
        return channel || null;
      }
      function injectButton() {
        logger.log("injectButton called, pathname:", window.location.pathname);
        const rightGroup = qq1(".player-controls__right-control-group");
        if (!rightGroup) {
          logger.log("player-controls__right-control-group not found");
          return;
        }
        if (qq1(".tm-stream-button", rightGroup)) {
          logger.log("button already injected");
          return;
        }
        const reference = qq1('[data-a-target="player-fullscreen-button"]', rightGroup);
        logger.log("reference button found:", !!reference);
        const button = document.createElement("button");
        button.className = "tm-stream-button";
        button.setAttribute("aria-label", "Send stream to player");
        button.setAttribute("title", "Send stream to player");
        button.setAttribute("type", "button");
        button.textContent = "\u25B6";
        button.style.cssText = "color:#fff;background:rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.2);border-radius:4px;width:3rem;height:3rem;cursor:pointer;font-size:1.2rem;display:flex;align-items:center;justify-content:center;margin-inline-start:0.5rem;";
        button.addEventListener("click", () => {
          const channel = currentChannel();
          logger.log("button clicked, channel:", channel);
          if (channel) notifyStream(channel);
        });
        if (reference && reference.parentNode) {
          reference.parentNode.insertBefore(button, reference);
          logger.log("button inserted before fullscreen");
        } else {
          rightGroup.appendChild(button);
          logger.log("button appended to right group");
        }
      }
    }
  });
  require_twitchStream();
})();
