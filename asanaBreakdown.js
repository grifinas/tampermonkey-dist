// ==UserScript==
// @name         Asana breakdown
// @namespace    http://tampermonkey.net/
// @version      2026-12-08T16:40:15.780Z
// @description  try to take over the world!
// @author       You
// @match        https://app.asana.com/1/*/project/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=asana.com
// @grant        none
// @updateURL    https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/asanaBreakdown.js
// @downloadURL https://raw.githubusercontent.com/grifinas/tampermonkey-dist/refs/heads/main/asanaBreakdown.js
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

  // src/lib/asana.ts
  var API_URL, AsanaService;
  var init_asana = __esm({
    "src/lib/asana.ts"() {
      "use strict";
      API_URL = "https://app.asana.com/api/1.0";
      AsanaService = class {
        constructor(cookie) {
          this.cookie = cookie;
        }
        async getTasksFromProject(projectGid) {
          const url = `${API_URL}/projects/${projectGid}/tasks`;
          const response = await fetch(url, {
            method: "GET",
            headers: {
              cookie: this.cookie
            }
          });
          if (!response.ok)
            throw new Error(
              `Failed to get project: ${projectGid}. HTTP status: ${response.status} statusText: ${response.statusText}`
            );
          return (await response.json()).data;
        }
        async getTask(taskGid) {
          const url = `${API_URL}/tasks/${taskGid}`;
          const response = await fetch(url, {
            method: "GET",
            headers: {
              cookie: this.cookie
            }
          });
          if (!response.ok)
            throw new Error(
              `Failed to get task: ${taskGid}. HTTP status: ${response.status} statusText: ${response.statusText}`
            );
          return (await response.json()).data;
        }
        getDevPoints(task) {
          let estimated = null;
          let actual = null;
          task.custom_fields.forEach((field) => {
            var _a;
            if (field.name === "Actual DevPoints" /* ActualPoints */)
              actual = Number(field.number_value);
            if (field.name === "Dev Points Nortal" /* EstimatedPoints */)
              estimated = Number((_a = field.enum_value) == null ? void 0 : _a.name);
          });
          return {
            estimated: Number.isNaN(estimated) ? null : estimated,
            actual: Number.isNaN(actual) ? null : actual
          };
        }
      };
    }
  });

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

  // src/html/toast.ts
  function createToast(message, params = {}) {
    const {
      duration = 3e3,
      position = "top-right",
      type = "info"
    } = params;
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.style.cssText = `
      position: fixed;
      ${position.includes("top") ? "top" : "bottom"}: 20px;
      ${position.includes("right") ? "right" : "left"}: 20px;
      max-width: 300px;
      z-index: 9999;
    `;
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.style.cssText = `
    padding: 12px 24px;
    margin: 8px;
    background-color: ${type === "success" ? "#4caf50" : type === "error" ? "#f44336" : "#2196f3"};
    color: white;
    border-radius: 4px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    opacity: 0;
    transition: opacity 0.3s ease-in-out;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => {
      toast.style.opacity = "1";
    });
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => {
        container.removeChild(toast);
        if (container.children.length === 0) {
          document.body.removeChild(container);
        }
      }, 300);
    }, duration);
  }
  var init_toast = __esm({
    "src/html/toast.ts"() {
      "use strict";
    }
  });

  // src/entry/asanaBreakdown.ts
  var require_asanaBreakdown = __commonJS({
    "src/entry/asanaBreakdown.ts"() {
      init_asana();
      init_floatingPanel();
      init_button();
      init_toast();
      var elements = compose();
      (function() {
        "use strict";
        elements.devPointBreakdown.onclick = () => {
          const projectGuid = matchProjectGuid();
          if (!projectGuid) {
            sendToast("Project not found. Exiting", {
              type: "error",
              duration: 5e3
            });
            return;
          }
          breakDownAllTasksInSprint(projectGuid).then((data) => {
            sendToast("Collecting data into CSV");
            const rows = ["Name, Estimation, Actual"];
            data.forEach((row) => {
              rows.push(`${row.name}, ${row.estimated}, ${row.actual}`);
            });
            navigator.clipboard.writeText(rows.join("\n")).then(() => {
              sendToast("Written to clipboard", {
                type: "success",
                duration: 5e3
              });
            });
          });
        };
      })();
      function compose() {
        const panel = createFloatingPanel(0, 200);
        const devPointBreakdown = createButton(panel, "Asana Dev point breakdown");
        return {
          panel,
          devPointBreakdown
        };
      }
      function matchProjectGuid() {
        const match = window.location.href.match(/\/project\/(\d+)/);
        if (match && match[1]) return match[1];
        return null;
      }
      async function breakDownAllTasksInSprint(projectGuid) {
        const asana = new AsanaService(document.cookie);
        const breakdown = [];
        sendToast(`Getting Project tasks ${projectGuid}`);
        const tasks = await asana.getTasksFromProject(projectGuid);
        for (let t of tasks) {
          sendToast(`Getting dev points for: ${t.name}`, { duration: 500 });
          const task = await asana.getTask(t.gid);
          const { estimated, actual } = asana.getDevPoints(task);
          if (estimated && actual)
            breakdown.push({
              name: t.name,
              estimated,
              actual
            });
        }
        return breakdown;
      }
      function sendToast(message, params = {}) {
        createToast(message, { type: "info", position: "top-right", ...params });
      }
    }
  });
  require_asanaBreakdown();
})();
