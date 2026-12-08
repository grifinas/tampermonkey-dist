// ==UserScript==
// @name         AWS time filter copypaste
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:58:53.020Z
// @description  try to take over the world!
// @author       You
// @match        https://*.console.aws.amazon.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=amazon.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/awsTimeFilter.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/awsTimeFilter.js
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

  // src/lib/onUrlChange.ts
  function checkUrl() {
    if (window.location.href !== lastUrl) {
      const event = new CustomEvent(EVENT_ON_URL_CHANGE_EVENT, {
        detail: { url: window.location.href }
      });
      document.dispatchEvent(event);
      lastUrl = window.location.href;
    }
  }
  function listenForUrlChanges() {
    setInterval(checkUrl, 500);
  }
  var lastUrl, EVENT_ON_URL_CHANGE_EVENT;
  var init_onUrlChange = __esm({
    "src/lib/onUrlChange.ts"() {
      "use strict";
      lastUrl = "";
      EVENT_ON_URL_CHANGE_EVENT = "onUrlChange";
    }
  });

  // src/entry/awsTimeFilter.ts
  var require_awsTimeFilter = __commonJS({
    "src/entry/awsTimeFilter.ts"() {
      init_onUrlChange();
      (function() {
        "use strict";
        listenForUrlChanges();
        document.addEventListener(EVENT_ON_URL_CHANGE_EVENT, () => {
          getDateRange();
        });
      })();
      function getRelativeDateRage() {
        const doc = getDoc();
        const dateRangePicker = doc.querySelector(".datetime-range-picker-container");
        console.log("relative picker", dateRangePicker);
        if (!dateRangePicker) return;
        const custom = dateRangePicker.querySelector(
          'button[data-testid="date-time-range-button-custom"] > span'
        );
        console.log("custom value", custom);
        return custom && custom.textContent;
      }
      function getAbsoluteDateRage() {
        const doc = getDoc();
        const dateRangePicker = doc.querySelector(".datetime-range-picker-container");
        console.log("absolute picker", dateRangePicker);
        if (!dateRangePicker) return;
        const dates = Array.from(dateRangePicker.querySelectorAll("p"));
        console.log("absolute dates", dates);
        return dates.map((d) => new Date(d.textContent || ""));
      }
      function getDateRange() {
        console.log("result", getRelativeDateRage() || getAbsoluteDateRage());
      }
      function getDoc() {
        var _a;
        const iframe = document.querySelector("iframe");
        if (!iframe) return document;
        const iframeDoc = iframe.contentDocument || ((_a = iframe.contentWindow) == null ? void 0 : _a.document);
        return iframeDoc || document;
      }
      window.getDateRange = getDateRange;
    }
  });
  require_awsTimeFilter();
})();
