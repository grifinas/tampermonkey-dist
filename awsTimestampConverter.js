// ==UserScript==
// @name         AWS Timestamp converter
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:58:53.020Z
// @description  try to take over the world!
// @author       You
// @match        https://*.console.aws.amazon.com/dynamodbv2/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=amazon.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/awsTimestampConverter.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/awsTimestampConverter.js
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

  // src/entry/awsTimestampConverter.ts
  var require_awsTimestampConverter = __commonJS({
    "src/entry/awsTimestampConverter.ts"() {
      init_qq();
      init_debounce();
      (function() {
        "use strict";
        hookOnContent();
      })();
      var resultsTable;
      var timestampIndex = -1;
      function hookOnContent() {
        const content = document.querySelector("body");
        if (content) {
          const observer = new MutationObserver(() => debounce(bodyMutationHandle));
          observer.observe(content, { childList: true, subtree: true });
        }
      }
      function bodyMutationHandle() {
        if (resultsTable) return;
        resultsTable = getResultsTable();
        console.log("table", resultsTable);
        if (resultsTable) {
          const columns = getColumns(resultsTable);
          console.log("columns", columns);
          timestampIndex = columns.findIndex((col) => col.includes("timestamp"));
          console.log(timestampIndex, "column is a timestamp");
          if (timestampIndex > -1) {
            const observer = new MutationObserver(
              () => debounce(tableMutationHandle)
            );
            const tbody = resultsTable.querySelector("tbody");
            observer.observe(tbody, { childList: true, subtree: true });
            tableMutationHandle();
          }
        }
      }
      function tableMutationHandle() {
        console.log("Table mutation called");
        if (!resultsTable) return;
        if (timestampIndex < 0) return;
        const timestamps = resultsTable.querySelectorAll(
          `tbody tr td:nth-child(${timestampIndex + 1}) span`
        );
        Array.from(timestamps).forEach((row) => {
          try {
            const num = Number(row.textContent);
            if (Number.isNaN(num) || num <= 0) return;
            const date = new Date(num);
            row.textContent = `${date.toISOString()} (${row.textContent})`;
          } catch (e) {
          }
        });
      }
      function getResultsTable() {
        const tables = qq('div[data-analytics="ResultsTable"] table');
        if (tables.length > 1) {
          return tables[tables.length - 1];
        } else {
          return tables[0];
        }
      }
      function getColumns(table) {
        const columns = [];
        const ths = table.querySelectorAll("thead th");
        const arr = Array.from(ths);
        arr.forEach((th) => {
          const textContent = Array.from(th.querySelectorAll("div span")).map((span) => span.textContent).filter(Boolean).join(", ");
          columns.push(textContent);
        });
        return columns;
      }
    }
  });
  require_awsTimestampConverter();
})();
