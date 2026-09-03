/*
 * 批注筛选 Annotation Filter — Zotero 7+ 插件
 *
 * 功能：在 Zotero 阅读器左侧侧栏的“注释”列表底部添加一个筛选工具栏，
 *       可按批注类型（高亮 / 下划线 / 笔记 / 文本 / 选区 / 手写）进行多选筛选。
 *       UI 使用 Zotero 阅读器侧栏原生的 CSS 变量，自动适配浅色 / 深色主题。
 *
 * 说明：
 *   - 工具栏追加到 #annotationsView 底部，样式与阅读器自带 selector 一致。
 *   - 未匹配的批注仅被隐藏（display:none），不会删除；点击“重置”即可恢复。
 *   - 颜色筛选 Zotero 已原生支持，故本插件仅提供按类型筛选。
 */

"use strict";

// ---------------------------------------------------------------------------
// 常量
// ---------------------------------------------------------------------------

var PLUGIN_ID = "annotation-filter@zhongrubo.github.io";
var PLUGIN_NAME = "Annotation Filter";

var BAR_ID = "zotero-annotation-filter-bar";
var STYLE_ID = "zotero-annotation-filter-style";

// 批注类型（顺序即工具栏显示顺序）。与 Zotero.Annotations 中的类型字符串一致。
var TYPE_ORDER = ["highlight", "underline", "note", "text", "image", "ink"];

// 类型标签回退表（优先简体中文，其余回退英文）
var TYPE_LABELS = {
  "zh-CN": { highlight: "高亮", underline: "下划线", note: "笔记", text: "文本", image: "选区", ink: "手写" },
  "zh-TW": { highlight: "螢光", underline: "底線", note: "筆記", text: "文字", image: "區域", ink: "手寫" },
  "en-US": { highlight: "Highlight", underline: "Underline", note: "Note", text: "Text", image: "Area", ink: "Draw" },
};

// 批注类型对应的 SVG 图标（取自 Zotero 阅读器原生工具栏图标，使用 currentColor 随主题与选中态变色）
var ICONS = {
  highlight: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M2 2H14V14H2V2ZM1 1H2H14H15V2V14V15H14H2H1V14V2V1ZM13 13L8.75 3H7.25L3 13H4.62985L5.90485 10H10.0952L11.3702 13H13ZM8 5.07023L6.32985 9H9.67015L8 5.07023Z" fill="currentColor"/></svg>',
  underline: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M13 13L8.75 3H7.25L3 13H4.62985L5.90485 10H10.0952L11.3702 13H13ZM8 5.07023L6.32985 9H9.67015L8 5.07023ZM15 15V14H1V15H15Z" fill="currentColor"/></svg>',
  note: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 14.5H14.5V1.5H1.5V8.5M7.5 14.5L1.5 8.5M7.5 14.5V8.5H1.5" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  text: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M13 1.5H3V3H7.24997V14H8.74997V3H13V1.5Z" fill="currentColor"/></svg>',
  image: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2.25" y="2.25" width="11.5" height="11.5" rx="1.5" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.6 2"/></svg>',
  ink: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.2379 1.96038C7.35382 -0.685304 3.87074 -0.185451 2.14056 1.6023C1.09277 2.68497 0.770104 4.18435 1.20189 5.49993C0.859503 5.9151 0.586015 6.39922 0.406392 6.94321C-0.251619 8.93602 0.392748 11.5506 3.14369 14.3518L3.55138 13.3325C1.22808 10.8298 0.880354 8.69716 1.35597 7.25675C1.44524 6.98637 1.56492 6.73451 1.70984 6.50322C2.01734 6.9348 2.42776 7.31991 2.94254 7.62876C5.08604 8.91477 7.00043 8.47453 7.78686 7.27398C8.17397 6.68302 8.24618 5.93402 7.87663 5.2695C7.51213 4.61407 6.76938 4.12858 5.69987 3.91011C4.4187 3.64842 3.08109 3.95856 2.04205 4.71173C1.9233 3.869 2.19892 2.97994 2.85915 2.29774C4.12914 0.98549 7.04616 0.285329 11.7616 2.83966L12.2379 1.96038ZM3.45701 6.77126C2.98486 6.48799 2.62971 6.12157 2.39003 5.71152C3.22891 4.98627 4.3888 4.66296 5.49973 4.88988C6.38853 5.07143 6.82496 5.43594 7.00268 5.75551C7.17534 6.06599 7.1528 6.41698 6.95036 6.72602C6.55769 7.32546 5.31375 7.88522 3.45701 6.77126ZM13.2929 4C13.6834 3.60948 14.3166 3.60948 14.7071 4L15.5 4.79289C15.8905 5.18342 15.8905 5.81658 15.5 6.20711L7.42612 14.281C7.33036 14.3767 7.21615 14.4521 7.09041 14.5024L4.6857 15.4642L3.60247 15.8975L4.03576 14.8143L4.99765 12.4096C5.04794 12.2839 5.12325 12.1696 5.21902 12.0739L13.2929 4ZM12.5 6.20715L5.92612 12.781L5.39753 14.1025L6.71902 13.5739L13.2929 7.00004L12.5 6.20715ZM13.2071 5.50004L14 6.29293L14.7929 5.5L14 4.70711L13.2071 5.50004Z" fill="currentColor"/></svg>',
};

var CSS_TEXT = [
  "#" + BAR_ID + " {",
  "  flex: none;",
  "  display: flex;",
  "  flex-direction: column;",
  "  gap: 6px;",
  "  padding: 8px;",
  "  border-top: var(--material-panedivider);",
  "  background-color: var(--material-sidepane);",
  "  font-size: 13px;",
  "  line-height: 1.3;",
  "  user-select: none;",
  "  -webkit-user-select: none;",
  "}",
  "#" + BAR_ID + " .af-header {",
  "  display: flex;",
  "  align-items: center;",
  "  justify-content: space-between;",
  "}",
  "#" + BAR_ID + " .af-title {",
  "  font-weight: 600;",
  "  font-size: 11px;",
  "  color: var(--fill-secondary);",
  "}",
  "#" + BAR_ID + " .af-grid {",
  "  display: grid;",
  "  grid-template-columns: repeat(3, minmax(0, 1fr));",
  "  gap: 3px;",
  "}",
  "#" + BAR_ID + " button {",
  "  font: inherit;",
  "  color: var(--fill-primary);",
  "  cursor: default;",
  "  border: none;",
  "  background: transparent;",
  "}",
  "#" + BAR_ID + " .af-chip {",
  "  display: flex;",
  "  align-items: center;",
  "  justify-content: center;",
  "  height: 26px;",
  "  padding: 0 2px;",
  "  border-radius: 6px;",
  "  border: 1px solid var(--color-border);",
  "  background: transparent;",
  "}",
  "#" + BAR_ID + " .af-chip svg {",
  "  width: 16px;",
  "  height: 16px;",
  "  display: block;",
  "}",
  "#" + BAR_ID + " .af-chip:hover {",
  "  background-color: var(--fill-quinary);",
  "}",
  "#" + BAR_ID + " .af-chip.selected {",
  "  background-color: var(--fill-secondary);",
  "  color: var(--color-background);",
  "  border-color: var(--fill-secondary);",
  "}",
  "#" + BAR_ID + " .af-reset {",
  "  padding: 2px 8px;",
  "  border-radius: 6px;",
  "  border: 1px solid var(--color-border);",
  "}",
  "#" + BAR_ID + " .af-reset:hover {",
  "  background-color: var(--fill-quinary);",
  "}",
  "#" + BAR_ID + " .af-reset:disabled {",
  "  opacity: 0.4;",
  "}",
].join("\n");

// ---------------------------------------------------------------------------
// 运行期状态
// ---------------------------------------------------------------------------

// 每个 reader 一份筛选状态：{ types: Set }
var readerFilters = new WeakMap();

var intervalID = null;
var notifierID = null;
var refreshTimer = null;

// ---------------------------------------------------------------------------
// 工具函数
// ---------------------------------------------------------------------------

function log(msg) {
  try {
    Zotero.debug(PLUGIN_NAME + ": " + msg);
  } catch (e) {}
}

function logError(msg) {
  try {
    Zotero.logError(PLUGIN_NAME + ": " + msg);
  } catch (e) {}
}

function getDoc(reader) {
  try {
    if (reader && reader._iframeWindow && reader._iframeWindow.document) {
      return reader._iframeWindow.document;
    }
  } catch (e) {}
  return null;
}

function getItem(reader) {
  try {
    if (reader._item) {
      return reader._item;
    }
    if (reader.itemID) {
      return Zotero.Items.get(reader.itemID);
    }
  } catch (e) {}
  return null;
}

function localeBase() {
  try {
    return Zotero.locale || "en-US";
  } catch (e) {
    return "en-US";
  }
}

function typeLabel(type) {
  var loc = localeBase();
  var table = TYPE_LABELS[loc]
    || TYPE_LABELS[loc.split("-")[0]]
    || TYPE_LABELS["en-US"];
  return (table && table[type]) || type;
}

function sectionLabel(key) {
  var zh = localeBase().indexOf("zh") === 0;
  var map = zh
    ? { title: "按类型筛选批注", reset: "重置" }
    : { title: "Filter by Type", reset: "Reset" };
  return map[key] || key;
}

// 读取当前文档所有批注的类型，key 为批注 item key（与 DOM 中
// data-sidebar-annotation-id 一致）
function getMeta(reader) {
  var map = new Map();
  var item = getItem(reader);
  if (!item) {
    return map;
  }
  try {
    var annotations = item.getAnnotations();
    for (var i = 0; i < annotations.length; i++) {
      map.set(annotations[i].key, annotations[i].annotationType || "");
    }
  } catch (e) {
    logError("getMeta error: " + e);
  }
  return map;
}

function getFilter(reader) {
  var f = readerFilters.get(reader);
  if (!f) {
    f = { types: new Set() };
    readerFilters.set(reader, f);
  }
  return f;
}

function hasActiveFilter(filter) {
  return filter.types.size > 0;
}

function matches(type, filter) {
  if (filter.types.size && !filter.types.has(type)) {
    return false;
  }
  return true;
}

// 防御性的 class 切换（classList 在跨 compartment 下也应可用，此处提供回退）
function setClass(el, cls, on) {
  try {
    el.classList.toggle(cls, on);
  } catch (e) {
    var c = (el.getAttribute("class") || "")
      .replace(new RegExp("\\b" + cls + "\\b", "g"), "")
      .replace(/\s+/g, " ")
      .trim();
    if (on) {
      c = c ? c + " " + cls : cls;
    }
    el.setAttribute("class", c);
  }
}

// ---------------------------------------------------------------------------
// DOM 注入
// ---------------------------------------------------------------------------

function ensureStyle(doc) {
  if (!doc || !doc.documentElement) {
    return;
  }
  if (doc.getElementById(STYLE_ID)) {
    return;
  }
  try {
    var style = doc.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS_TEXT;
    (doc.head || doc.documentElement).appendChild(style);
  } catch (e) {
    logError("ensureStyle error: " + e);
  }
}

function buildBar(doc, reader) {
  var bar = doc.createElement("div");
  bar.id = BAR_ID;

  // 头部：标题 + 重置按钮
  var header = doc.createElement("div");
  header.className = "af-header";

  var title = doc.createElement("span");
  title.className = "af-title";
  title.textContent = sectionLabel("title");
  header.appendChild(title);

  var reset = doc.createElement("button");
  reset.className = "af-reset";
  reset.textContent = sectionLabel("reset");
  reset.disabled = true;
  reset.addEventListener("click", function () {
    resetFilter(doc, reader);
  });
  header.appendChild(reset);
  bar.appendChild(header);

  // 类型网格（2×3 等宽线框）
  var typeGrid = doc.createElement("div");
  typeGrid.className = "af-grid";
  for (var i = 0; i < TYPE_ORDER.length; i++) {
    (function (type) {
      var chip = doc.createElement("button");
      chip.className = "af-chip";
      chip.setAttribute("data-type", type);
      chip.setAttribute("title", typeLabel(type));
      chip.setAttribute("aria-label", typeLabel(type));
      var icon = ICONS[type];
      if (icon) {
        try {
          chip.innerHTML = icon;
        } catch (e) {
          chip.textContent = typeLabel(type);
        }
      } else {
        // 图标缺失时回退为文字，避免按钮空白
        chip.textContent = typeLabel(type);
      }
      chip.addEventListener("click", function () {
        toggleType(doc, reader, type);
      });
      typeGrid.appendChild(chip);
    })(TYPE_ORDER[i]);
  }
  bar.appendChild(typeGrid);

  return bar;
}

function ensureBar(doc, reader) {
  var view = doc.getElementById("annotationsView");
  if (!view) {
    return false;
  }
  var bar = doc.getElementById(BAR_ID);
  if (!bar) {
    bar = buildBar(doc, reader);
    view.appendChild(bar);
  }
  return true;
}

function updateBar(doc, reader) {
  var bar = doc.getElementById(BAR_ID);
  if (!bar) {
    return;
  }
  var filter = getFilter(reader);

  // 更新类型 chip 选中态
  var chips = bar.querySelectorAll(".af-chip");
  for (var i = 0; i < chips.length; i++) {
    var t = chips[i].getAttribute("data-type");
    setClass(chips[i], "selected", filter.types.has(t));
  }

  // 重置按钮可用态
  var reset = bar.querySelector(".af-reset");
  if (reset) {
    reset.disabled = !hasActiveFilter(filter);
  }
}

function applyFilter(doc, reader) {
  var view = doc.getElementById("annotationsView");
  if (!view) {
    return;
  }
  var filter = getFilter(reader);
  var meta = getMeta(reader);

  var list = doc.getElementById("annotations");
  if (list) {
    var nodes = list.querySelectorAll(".annotation");
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var key = node.getAttribute("data-sidebar-annotation-id");
      var type = meta.get(key) || "";
      var want = matches(type, filter) ? "" : "none";
      if (node.style.display !== want) {
        node.style.display = want;
      }
    }
  }

  updateBar(doc, reader);
}

function ensureInjected(doc, reader) {
  if (!doc || !doc.documentElement) {
    return;
  }
  ensureStyle(doc);
  if (ensureBar(doc, reader)) {
    applyFilter(doc, reader);
  }
}

// ---------------------------------------------------------------------------
// 交互
// ---------------------------------------------------------------------------

function toggleType(doc, reader, type) {
  var f = getFilter(reader);
  if (f.types.has(type)) {
    f.types.delete(type);
  } else {
    f.types.add(type);
  }
  applyFilter(doc, reader);
}

function resetFilter(doc, reader) {
  var f = getFilter(reader);
  f.types.clear();
  applyFilter(doc, reader);
}

// ---------------------------------------------------------------------------
// 刷新与生命周期
// ---------------------------------------------------------------------------

function refreshAll() {
  try {
    var readers = Zotero.Reader._readers;
    if (!readers) {
      return;
    }
    for (var i = 0; i < readers.length; i++) {
      try {
        var doc = getDoc(readers[i]);
        if (doc) {
          ensureInjected(doc, readers[i]);
        }
      } catch (e) {}
    }
  } catch (e) {}
}

function scheduleRefresh() {
  if (refreshTimer) {
    clearTimeout(refreshTimer);
  }
  refreshTimer = setTimeout(function () {
    refreshTimer = null;
    refreshAll();
  }, 150);
}

// renderToolbar 在阅读器每次重渲染时触发，借此在渲染后立即（重新）注入并应用筛选
function onReaderRender(event) {
  try {
    var reader = event.reader;
    var doc = getDoc(reader) || event.doc;
    if (doc) {
      ensureInjected(doc, reader);
    }
  } catch (e) {}
}

// ---------------------------------------------------------------------------
// 引导方法（Zotero 7 插件入口）
// ---------------------------------------------------------------------------

function install(data, reason) {}

async function startup(data, reason) {
  await Zotero.initializationPromise;

  // 阅读器渲染钩子（失败不影响轮询兜底）
  try {
    Zotero.Reader.registerEventListener("renderToolbar", onReaderRender, PLUGIN_ID);
  } catch (e) {
    logError("registerEventListener failed: " + e);
  }

  // 监听批注条目变化（新增/修改/删除）
  try {
    notifierID = Zotero.Notifier.registerObserver({
      notify: function (event, type, ids, extraData) {
        if (type !== "item") {
          return;
        }
        scheduleRefresh();
      }
    }, ["item"], PLUGIN_ID);
  } catch (e) {
    logError("registerObserver failed: " + e);
  }

  // 兜底轮询：这是最可靠的注入手段，始终启动，
  // 可覆盖插件启用前已打开的阅读器、侧栏重挂载等情况
  intervalID = setInterval(refreshAll, 700);

  refreshAll();
  log("started");
}

function shutdown(data, reason) {
  if (reason === APP_SHUTDOWN) {
    return;
  }
  try {
    if (intervalID) {
      clearInterval(intervalID);
      intervalID = null;
    }
    if (refreshTimer) {
      clearTimeout(refreshTimer);
      refreshTimer = null;
    }
    if (notifierID) {
      try {
        Zotero.Notifier.unregisterObserver(notifierID);
      } catch (e) {}
      notifierID = null;
    }

    // 尽力清理已注入的 UI
    try {
      var readers = Zotero.Reader._readers || [];
      for (var i = 0; i < readers.length; i++) {
        try {
          var doc = getDoc(readers[i]);
          if (!doc) {
            continue;
          }
          var bar = doc.getElementById(BAR_ID);
          if (bar && bar.parentNode) {
            bar.parentNode.removeChild(bar);
          }
          var style = doc.getElementById(STYLE_ID);
          if (style && style.parentNode) {
            style.parentNode.removeChild(style);
          }
        } catch (e) {}
      }
    } catch (e) {}

    readerFilters = new WeakMap();
  } catch (e) {
    logError("shutdown error: " + e);
  }
}

function uninstall(data, reason) {}
