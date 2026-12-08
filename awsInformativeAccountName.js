// ==UserScript==
// @name         AWS Informative account name
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:27:15.931Z
// @description  try to take over the world!
// @author       You
// @match        https://*.console.aws.amazon.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=amazon.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/awsInformativeAccountName.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/awsInformativeAccountName.js
// ==/UserScript==

"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // src/entry/awsInformativeAccountName.ts
  var require_awsInformativeAccountName = __commonJS({
    "src/entry/awsInformativeAccountName.ts"() {
      (function() {
        "use strict";
        const accounts = {
          "945258552535": ["DRT", "beta"],
          "934581382457": ["DRT", "gamma"],
          "803225719980": ["DRT", "prod"],
          "815657866456": ["ACT", "beta"],
          "573576388760": ["ACT", "gamma"],
          "321270748337": ["ACT", "prod"],
          "865046141320": ["Unicorn", "beta"],
          "284169603058": ["Unicorn", "gamma"],
          "507038035952": ["Unicorn", "prod"],
          "454630418845": ["Ogma", "beta"],
          "587266427591": ["Ogma", "gamma"],
          "767985313055": ["Ogma", "prod"],
          "145220893189": ["DSS", "beta"],
          "095775333665": ["DSS", "gamma"],
          "038562182369": ["DSS", "prod"],
          "291936423296": ["Silencio", "beta"],
          "489027551857": ["Silencio", "gamma"],
          "044744616098": ["Silencio", "prod"],
          "345485988483": ["BSR", "beta"],
          "970711862889": ["BSR", "gamma"],
          "423740054048": ["BSR", "prod"]
        };
        const color = {
          beta: "green",
          gamma: "aqua",
          prod: "indianred"
        };
        let count = 0;
        const intervalId = setInterval(() => {
          const acc = document.querySelector(
            '[data-testid="awsc-nav-account-menu-button"] span'
          );
          if (!acc && count++ > 5) clearInterval(intervalId);
          if (acc && acc.textContent && /Account ID: .*/.test(acc.textContent)) {
            const accountID = acc.textContent.replace("Account ID: ", "").replace(/-/g, "");
            console.log("accountID", accountID);
            if (accounts[accountID]) {
              const [service, stage] = accounts[accountID];
              acc.innerHTML = `<span>${service}</span>&nbsp;<span>${stage} (${accountID})</span>`;
            }
          }
        }, 1e3);
      })();
    }
  });
  require_awsInformativeAccountName();
})();
