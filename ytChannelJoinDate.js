// ==UserScript==
// @name         YT channel join date
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:19:24.365Z
// @description  Show each channel's join date on the YouTube home feed (cached forever in localStorage)
// @author       You
// @match        https://www.youtube.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/ytChannelJoinDate.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/ytChannelJoinDate.js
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

  // src/entry/ytChannelJoinDate.ts
  var require_ytChannelJoinDate = __commonJS({
    "src/entry/ytChannelJoinDate.ts"() {
      init_logger();
      var logger = new Logger("yt-join-date");
      var STORAGE_KEY = "tm-yt-channel-join-date";
      var BADGE_CLASS = "tm-join-date";
      var MAX_CONCURRENT = 2;
      var RECENT_YEAR = 2024;
      var RECENT_FILTER = "grayscale(50%)";
      var cache = loadCache();
      var inFlight = /* @__PURE__ */ new Map();
      var failed = /* @__PURE__ */ new Set();
      var active = 0;
      var waiting = [];
      var scanScheduled = false;
      var lastSummary = "";
      (function() {
        "use strict";
        logger.log(`cache has ${Object.keys(cache).length} channels`);
        new MutationObserver(scheduleScan).observe(document.body, {
          childList: true,
          subtree: true
        });
        scan();
      })();
      function scheduleScan() {
        if (scanScheduled) return;
        scanScheduled = true;
        setTimeout(() => {
          scanScheduled = false;
          scan();
        }, 500);
      }
      function scan() {
        if (location.pathname !== "/") return;
        const items = document.querySelectorAll("ytd-rich-item-renderer");
        const stats = { items: items.length, noLink: 0, noKey: 0, cached: 0, fetching: 0 };
        items.forEach((item) => {
          const link = findChannelLink(item);
          if (!link) {
            stats.noLink++;
            return;
          }
          const key = channelKey(link);
          if (!key) {
            stats.noKey++;
            logger.log("unrecognized channel href", link.href);
            return;
          }
          let badge = item.querySelector(`.${BADGE_CLASS}`);
          if (badge && badge.dataset.channel === key) {
            const entry = cache[key];
            if (entry) setThumbnailFilter(item, isRecent(entry) ? RECENT_FILTER : "");
            return;
          }
          if (!badge) {
            badge = document.createElement("span");
            badge.className = BADGE_CLASS;
            badge.style.whiteSpace = "pre";
          }
          if (link.nextElementSibling !== badge) {
            link.insertAdjacentElement("afterend", badge);
          }
          badge.dataset.channel = key;
          const cached = cache[key];
          if (cached) {
            stats.cached++;
            render(item, badge, cached);
            return;
          }
          stats.fetching++;
          badge.textContent = " (\u2026)";
          setThumbnailFilter(item, "");
          const target = badge;
          getJoinDate(key).then((entry) => {
            if (target.dataset.channel !== key) return;
            if (entry) render(item, target, entry);
            else target.textContent = "";
          });
        });
        const summary = JSON.stringify(stats);
        if (summary !== lastSummary) {
          lastSummary = summary;
          logger.log("scan", stats);
        }
      }
      function findChannelLink(item) {
        const links = item.querySelectorAll(
          'a[href^="/@"], a[href^="/channel/"]'
        );
        for (const a of Array.from(links)) {
          if (a.textContent && a.textContent.trim()) return a;
        }
        return null;
      }
      function channelKey(link) {
        const path = new URL(link.href).pathname;
        const m = path.match(/^\/(@[^/]+|channel\/UC[\w-]+)/);
        if (!m) return null;
        const key = decodeURIComponent(m[1]);
        return "/" + (key.startsWith("@") ? key.toLowerCase() : key);
      }
      function render(item, badge, entry) {
        badge.textContent = entry.year === null ? "" : ` (${entry.year})`;
        setThumbnailFilter(item, isRecent(entry) ? RECENT_FILTER : "");
      }
      function isRecent(entry) {
        return entry.year !== null && entry.year >= RECENT_YEAR;
      }
      function setThumbnailFilter(item, filter) {
        item.querySelectorAll("yt-thumbnail-view-model img, ytd-thumbnail img").forEach((img) => {
          if (!filter) img.style.removeProperty("filter");
          else if (img.style.getPropertyValue("filter") !== filter)
            img.style.setProperty("filter", filter, "important");
        });
      }
      function getJoinDate(key) {
        if (failed.has(key)) return Promise.resolve(null);
        let p = inFlight.get(key);
        if (!p) {
          p = withSlot(() => fetchJoinDate(key)).then((entry) => {
            logger.log("fetched", key, entry);
            cache[key] = entry;
            saveCache();
            return entry;
          }).catch((e) => {
            logger.log("FAILED", key, e);
            failed.add(key);
            return null;
          }).finally(() => inFlight.delete(key));
          inFlight.set(key, p);
        }
        return p;
      }
      async function fetchJoinDate(key) {
        logger.log("fetching", key);
        const res = await fetch(`https://www.youtube.com${encodeURI(key)}/about`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const html = await res.text();
        const m = html.match(/"joinedDateText":\{"content":"((?:[^"\\]|\\.)*)"/);
        if (!m) throw new Error("joinedDateText not found");
        const text = JSON.parse(`"${m[1]}"`);
        const year = text.match(/\b(19|20)\d{2}\b/);
        return { text, year: year ? Number(year[0]) : null };
      }
      async function withSlot(fn) {
        if (active >= MAX_CONCURRENT) {
          await new Promise((resolve) => waiting.push(resolve));
        }
        active++;
        try {
          return await fn();
        } finally {
          active--;
          const next = waiting.shift();
          if (next) next();
        }
      }
      function loadCache() {
        try {
          return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        } catch (e) {
          console.log("[yt-join-date] failed to load cache", e);
          return {};
        }
      }
      function saveCache() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
        } catch (e) {
          logger.log("FAILED to save cache", e);
        }
      }
    }
  });
  require_ytChannelJoinDate();
})();
