// ==UserScript==
// @name         PoE deal finder
// @namespace    http://tampermonkey.net/
// @version      2026-07-12T15:53:21.276Z
// @description  try to take over the world!
// @author       You
// @match        https://www.pathofexile.com/trade/search/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=pathofexile.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/poeDealFinder.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/poeDealFinder.js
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

  // src/html/floatingPanel.ts
  function createFloatingPanel(top, right, content = "") {
    const scriptPanel = document.createElement("div");
    scriptPanel.className = "script-panel";
    scriptPanel.innerHTML = content;
    scriptPanel.style.position = "fixed";
    scriptPanel.style.top = `${top}px`;
    scriptPanel.style.right = `${right}px`;
    scriptPanel.style.zIndex = `100000`;
    document.body.appendChild(scriptPanel);
    return scriptPanel;
  }
  var init_floatingPanel = __esm({
    "src/html/floatingPanel.ts"() {
      "use strict";
    }
  });

  // src/html/button.ts
  function createButton(parent, text, options = {}) {
    var _a, _b;
    const {
      variant = "primary",
      size = "medium"
    } = options;
    const button = document.createElement("button");
    button.innerHTML = text;
    const baseStyles = `
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s ease;
    outline: none;
  `;
    const sizeStyles = {
      small: "padding: 6px 12px; font-size: 12px;",
      medium: "padding: 8px 16px; font-size: 14px;",
      large: "padding: 12px 24px; font-size: 16px;"
    };
    const variantStyles = {
      primary: `
      background-color: #2196f3;
      color: white;
      &:hover { background-color: #1976d2; }
      &:active { background-color: #0d47a1; }
    `,
      secondary: `
      background-color: #e0e0e0;
      color: #424242;
      &:hover { background-color: #bdbdbd; }
      &:active { background-color: #9e9e9e; }
    `,
      danger: `
      background-color: #f44336;
      color: white;
      &:hover { background-color: #d32f2f; }
      &:active { background-color: #b71c1c; }
    `
    };
    button.style.cssText = `
    ${baseStyles}
    ${sizeStyles[size]}
    ${variantStyles[variant].replace(/&:hover/g, "").replace(/&:active/g, "")}
  `;
    const hoverStyle = ((_a = variantStyles[variant].match(/&:hover\s*{([^}]*)}/)) == null ? void 0 : _a[1]) || "";
    const activeStyle = ((_b = variantStyles[variant].match(/&:active\s*{([^}]*)}/)) == null ? void 0 : _b[1]) || "";
    button.addEventListener("mouseenter", () => {
      button.style.cssText += hoverStyle;
    });
    button.addEventListener("mouseleave", () => {
      button.style.cssText = `
      ${baseStyles}
      ${sizeStyles[size]}
      ${variantStyles[variant].replace(/&:hover/g, "").replace(/&:active/g, "")}
    `;
    });
    button.addEventListener("mousedown", () => {
      button.style.cssText += activeStyle;
    });
    button.addEventListener("mouseup", () => {
      button.style.cssText = `
      ${baseStyles}
      ${sizeStyles[size]}
      ${variantStyles[variant].replace(/&:hover/g, "").replace(/&:active/g, "")}
    `;
    });
    parent.appendChild(button);
    return button;
  }
  var init_button = __esm({
    "src/html/button.ts"() {
      "use strict";
    }
  });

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

  // src/poe/utils.ts
  function getSortByValue(item, sortBy) {
    if (sortBy.type === "type") {
      const sortedProperty = item.item.properties.find(
        (p) => p.type === sortBy.value
      );
      if (!sortedProperty) return null;
      return getValueFromProperty(sortedProperty);
    } else {
      return getValueFromExplicit(item, sortBy);
    }
  }
  function getValueFromExplicit(item, sortBy) {
    for (const mod of item.item.extended.mods.explicit) {
      const mag = mod.magnitudes.find((mag2) => mag2.hash === sortBy.value);
      if (mag) {
        return (Number(mag.min) + Number(mag.max)) / 2;
      }
    }
    return null;
  }
  function getValueFromProperty(property) {
    return Number(property.values[0][0]);
  }
  function getNormalizedPrice(item) {
    const { amount, currency } = item.listing.price;
    switch (currency) {
      case "chaos":
        return amount;
      case "regret":
        return amount + 1.1;
      case "alch":
        return amount * 10;
      case "exalted":
        return amount * 17;
      case "divine":
        return amount * 150;
      default:
        throw new Error(`Unknown currency: ${currency}`);
    }
  }
  function getSortBy() {
    var _a, _b;
    const sortBy = document.querySelector(".resultset .row .middle .sorted");
    if (!sortBy) return null;
    const value = (_a = sortBy.attributes.getNamedItem("type")) == null ? void 0 : _a.value;
    if (value) {
      return { type: "type", value: Number(value) };
    }
    const field = (_b = sortBy.attributes.getNamedItem("data-field")) == null ? void 0 : _b.value;
    if (field) {
      return {
        type: "field",
        value: field.startsWith("stat.") ? field.replace("stat.", "") : field
      };
    }
    return null;
  }
  var init_utils = __esm({
    "src/poe/utils.ts"() {
      "use strict";
    }
  });

  // src/poe/findBestOffer.ts
  function calculateItemScores(items) {
    const sortBy = getSortBy();
    const scores = {};
    if (!sortBy) return scores;
    const validItems = [];
    for (const [id, item] of Object.entries(items)) {
      const value = getSortByValue(item, sortBy);
      if (!value) continue;
      const price = getNormalizedPrice(item);
      if (value <= 0 || price <= 0) continue;
      validItems.push({ id, value, price });
    }
    if (validItems.length < 2) return scores;
    let sumLnX = 0, sumLnY = 0, sumLnXLnX = 0, sumLnXLnY = 0;
    let n = validItems.length;
    for (const { value, price } of validItems) {
      const lnX = Math.log(value);
      const lnY = Math.log(price);
      sumLnX += lnX;
      sumLnY += lnY;
      sumLnXLnX += lnX * lnX;
      sumLnXLnY += lnX * lnY;
    }
    const b = (n * sumLnXLnY - sumLnX * sumLnY) / (n * sumLnXLnX - sumLnX * sumLnX);
    const a = Math.exp((sumLnY - b * sumLnX) / n);
    for (const { id, value, price } of validItems) {
      const expectedPrice = a * Math.pow(value, b);
      const priceRatio = price / expectedPrice;
      scores[id] = priceRatio / Math.log1p(value);
    }
    return scores;
  }
  function scoresToColors(scores, threshold = 0.15) {
    const colors = {};
    const scoreEntries = Object.entries(scores);
    if (scoreEntries.length === 0) return colors;
    const values = Object.values(scores);
    const minScore = Math.min(...values);
    const maxScore = Math.max(...values);
    if (minScore === maxScore) {
      for (const id of Object.keys(scores)) {
        colors[id] = { r: 255, g: 255, b: 0 };
      }
      return colors;
    }
    for (const [id, score] of scoreEntries) {
      const normalizedScore = Math.log1p(score - minScore) / Math.log1p(maxScore - minScore);
      let r, g;
      if (normalizedScore >= threshold) {
        r = 255;
        g = 0;
      } else {
        const scaledScore = normalizedScore / threshold;
        r = Math.round(scaledScore * 255);
        g = Math.round((1 - scaledScore) * 255);
      }
      colors[id] = { r, g, b: 0 };
    }
    return colors;
  }
  function sortOffers(scores) {
    const scoreEntries = Object.entries(scores);
    return scoreEntries.sort((a, b) => a[1] - b[1]);
  }
  var init_findBestOffer = __esm({
    "src/poe/findBestOffer.ts"() {
      "use strict";
      init_utils();
    }
  });

  // src/html/input.ts
  function createInputNumber(parent, value) {
    const input = document.createElement("input");
    input.type = "number";
    input.value = value.toString();
    parent.appendChild(input);
    return input;
  }
  var init_input = __esm({
    "src/html/input.ts"() {
      "use strict";
    }
  });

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

  // src/entry/poeDealFinder.ts
  var require_poeDealFinder = __commonJS({
    "src/entry/poeDealFinder.ts"() {
      init_floatingPanel();
      init_button();
      init_onAnyHttpRequest();
      init_findBestOffer();
      init_input();
      init_qq();
      var items = {};
      var elements = compose();
      (function() {
        "use strict";
        elements.findBestOfferButton.onclick = () => {
          const offers = sortOffers(calculateItemScores(items));
          for (const [id] of offers) {
            const row = qq1(
              `.resultset .row[data-id="${id}"]`
            );
            if (row) {
              row.scrollIntoView({ behavior: "smooth" });
              return;
            }
          }
        };
        elements.thresholdInput.onchange = () => {
          updateItemScores();
        };
        document.addEventListener("onItemListUpdated", updateItemScores);
        const itemListingRequests = /* @__PURE__ */ new Set();
        onAnyHttpRequest(
          (method, url, request) => {
            if (method === "GET" && url.startsWith("/api/trade/fetch/")) {
              itemListingRequests.add(request);
            }
          },
          (request) => {
            if (itemListingRequests.has(request)) {
              const data = JSON.parse(request.response);
              data.result.forEach((item) => {
                items[item.id] = item;
              });
              document.dispatchEvent(new CustomEvent("onItemListUpdated"));
              itemListingRequests.delete(request);
            }
          }
        );
      })();
      function updateItemScores() {
        console.log("updateItemScores");
        const threshold = Number(elements.thresholdInput.value);
        const scores = calculateItemScores(items);
        const colors = scoresToColors(scores, threshold);
        qq(".resultset .row").forEach((row) => {
          const id = row.getAttribute("data-id");
          const color = colors[id];
          if (!color) return;
          const details = row.querySelector(".right .details");
          if (!details) return;
          details.style.background = `linear-gradient(to right, transparent 95%, rgb(${color.r}, ${color.g}, ${color.b}) 95%)`;
        });
      }
      function compose() {
        const panel = createFloatingPanel(50, 10);
        const findBestOfferButton = createButton(panel, "FindBestOffer");
        const thresholdInput = createInputNumber(panel, 0.15);
        thresholdInput.min = "0";
        thresholdInput.max = "1";
        thresholdInput.step = "0.01";
        return {
          panel,
          findBestOfferButton,
          thresholdInput
        };
      }
    }
  });
  require_poeDealFinder();
})();
