(() => {
  "use strict";

  const pageSelector = ".notion-page-content";
  const blockSelector = "[data-block-id], p, li, h1, h2, h3, h4, h5, h6, br, tr, td, th";
  const excluded = [
    "[hidden]", "[aria-hidden='true']", "[role='button']", "[role='menu']",
    "[role='toolbar']", "[role='tooltip']", "button", "input", "textarea",
    "script", "style", "svg", "iframe", ".notion-page-title", ".notion-page-controls",
    ".notion-page-view-discussion", ".notion-collection_view-block", ".notion-collection-view"
  ].join(", ");
  const widgetId = "notion-live-character-count";
  const hanCharacters = /\p{Script=Han}/gu;
  const segmenter = new Intl.Segmenter("zh", { granularity: "word" });
  const numberFormat = new Intl.NumberFormat("zh-CN");
  let activePage = null;
  let updateTimer = null;
  let pagePath = "";
  let scrollUntil = 0;
  let editingUntil = 0;
  let previousBlocks = new Map();
  const offscreen = new Map();

  // Replacing a stale badge also handles an extension reload on the same page.
  document.getElementById(widgetId)?.remove();
  const badge = document.createElement("div");
  badge.id = widgetId;
  badge.hidden = true;
  badge.title = "按已加载的正文统计，点击重新统计。";
  badge.style.cursor = "pointer";
  document.body.append(badge);

  function findActivePage() {
    const pages = [...document.querySelectorAll(pageSelector)].reverse();
    return pages.find((page) => (
      !page.parentElement.closest(pageSelector) &&
      !page.closest("[hidden], [aria-hidden='true']") &&
      page.getClientRects().length > 0 &&
      getComputedStyle(page).visibility === "visible"
    )) ?? null;
  }

  function countWords(page, blocks) {
    const walker = document.createTreeWalker(
      page,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          return NodeFilter.FILTER_ACCEPT;
        }
        if (node.matches(excluded) || node.matches(pageSelector)) {
          return NodeFilter.FILTER_REJECT;
        }
        // Offscreen blocks can have content-visibility:hidden while retaining their text.
        const style = getComputedStyle(node);
        if (style.display === "none" || style.visibility === "hidden" ||
            style.visibility === "collapse") {
          return NodeFilter.FILTER_REJECT;
        }
        return node.matches(blockSelector) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    );

    let count = 0;
    let text = "";
    let blockId = null;
    function countBlock() {
      const before = count;
      // Give each Han character its own segment while preserving words and numbers.
      const separated = text.replace(hanCharacters, " $& ");
      for (const { isWordLike } of segmenter.segment(separated)) {
        if (isWordLike) {
          count += 1;
        }
      }
      if (blockId) blocks.set(blockId, (blocks.get(blockId) || 0) + count - before);
      text = "";
    }

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) {
        const id = node.parentElement.closest("[data-block-id]")?.dataset.blockId;
        if (text && id !== blockId) countBlock();
        blockId = id;
        text += node.data;
      } else if (text) {
        countBlock();
      }
    }
    if (text) {
      countBlock();
    }
    return count;
  }

  function refresh() {
    const page = findActivePage();
    if (page !== activePage || pagePath !== location.pathname) {
      previousBlocks.clear();
      offscreen.clear();
      pagePath = location.pathname;
      scrollUntil = 0;
    }
    activePage = page;
    badge.hidden = !activePage;
    if (activePage) {
      const blocks = new Map();
      let lastCount = countWords(activePage, blocks);
      const now = performance.now();
      if (now < scrollUntil && now > editingUntil) {
        for (const [id, count] of previousBlocks) {
          if (!blocks.has(id)) offscreen.set(id, count);
        }
      }
      for (const id of blocks.keys()) offscreen.delete(id);
      for (const count of offscreen.values()) lastCount += count;
      previousBlocks = blocks;
      const label = `字数 ${numberFormat.format(lastCount)}`;
      if (badge.textContent !== label) {
        badge.textContent = label;
      }
    }
  }

  function scheduleRefresh() {
    if (updateTimer === null) {
      updateTimer = setTimeout(() => {
        updateTimer = null;
        refresh();
      }, 180);
    }
  }

  function containsPage(node) {
    return node.nodeType === Node.ELEMENT_NODE &&
      (node.matches(pageSelector) || node.querySelector(pageSelector));
  }

  document.addEventListener("scroll", (event) => {
    if (activePage && (event.target === document || event.target.contains(activePage))) {
      scrollUntil = performance.now() + 800;
    }
  }, true);
  badge.addEventListener("click", () => {
    offscreen.clear();
    scrollUntil = 0;
    scheduleRefresh();
  });
  // The editing host may wrap the page instead of being a descendant.
  for (const type of ["beforeinput", "input", "compositionend", "cut", "paste", "drop"]) {
    document.addEventListener(type, () => {
      editingUntil = performance.now() + 500;
      scheduleRefresh();
    }, true);
  }

  const observer = new MutationObserver((records) => {
    if (records.some((record) => {
      if (badge.contains(record.target)) {
        return false;
      }
      if (activePage?.contains(record.target)) {
        return true;
      }
      if (record.type === "childList") {
        return [...record.addedNodes, ...record.removedNodes].some(containsPage);
      }
      return record.type === "attributes" && containsPage(record.target);
    })) {
      scheduleRefresh();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["class", "style", "hidden", "aria-hidden"]
  });
  refresh();
})();
