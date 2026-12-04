// ==UserScript==
// @name         98堂提取ED2K
// @namespace    sehuatang.thread.filter
// @version      1.3.3
// @description  防盗链穿透+原生同源抓取；深度扫描网页与TXT附件，【严格只提取】包含有效特征的ed2k与磁力链接，自动抛弃无用文本。
// @match        *://sehuatang.org/*
// @match        *://*.sehuatang.org/*
// @match        *://sehuatang.net/*
// @match        *://*.sehuatang.net/*
// @match        *://sehuatang.com/*
// @match        *://*.sehuatang.com/*
// @include      *://sehuatang.*/*
// @include      *://*.sehuatang.*/*
// @grant        GM_setClipboard
// @run-at       document-end
// @downloadURL  https://raw.githubusercontent.com/jivei/Surge/refs/heads/main/SeHuaTang.user.js
// @updateURL    https://raw.githubusercontent.com/jivei/Surge/refs/heads/main/SeHuaTang.user.js
// ==/UserScript==

(function () {
  'use strict';

  const KEYWORDS = [];
  const PANEL_ID = 'tm-selfgrab-panel';
  const LAUNCHER_ID = 'tm-selfgrab-launcher';
  const ITEM_CLASS = 'tm-selfgrab-item';
  const HIGHLIGHT_CLASS = 'tm-selfgrab-highlight';
  const STYLE_ID = 'tm-selfgrab-style';
  const STATE = {
    items: [],
    panelOpen: false,
    lastUrl: location.href
  };

  function $(selector, root = document) {
    return root.querySelector(selector);
  }

  function $$(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function text(el) {
    return (el?.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function absUrl(href, base = location.href) {
    try {
      return new URL(href, base).href;
    } catch {
      return href || '';
    }
  }

  function isIOS() {
    return /iPhone|iPod|iPad/i.test(navigator.userAgent) ||
      (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  }

  function uniqueBy(arr, keyFn) {
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const key = keyFn(item);
      if (!seen.has(key)) {
        seen.add(key);
        out.push(item);
      }
    }
    return out;
  }

  function matchesKeyword(title) {
    if (KEYWORDS.length === 0) return true;
    const t = String(title || '').toLowerCase();
    return KEYWORDS.some(k => t.includes(k.toLowerCase()));
  }

  function isThreadUrl(url) {
    if (!url) return false;
    return /(?:mod=viewthread|[?&]tid=\d+|thread-\d+-\d+-\d+\.html|forum\.php\?mod=redirect&tid=\d+)/i.test(url);
  }

  function isNoiseThread(title, href, a) {
    if (!title) return true;
    const t = title.trim();
    if (/^(?:\d+|\.+|new|最新|下一页|上一页|尾页|首页|返回列表|下一主题|上一主题)$/i.test(t)) {
      return true;
    }
    // 过滤日期时间格式，例如 2026-07-05 20:02
    if (/^(?:\d{2,4}[-\/年]\d{1,2}[-\/月]\d{1,2}日?|\d{1,2}[-\/]\d{1,2})(?:\s+\d{1,2}:\d{1,2}(?::\d{1,2})?)?$/.test(t)) {
      return true;
    }
    // 过滤相对时间格式，例如 4 分钟前, 半小时前, 昨天 07:30
    if (/^(?:\d+\s*(?:分钟|小时|天|秒|周|月|年)前|半小时前|昨天|前天)(?:\s+\d{1,2}:\d{1,2})?$/.test(t)) {
      return true;
    }
    if (a && (a.closest('.pg') || a.closest('.pages') || a.closest('.page') || a.closest('.tps'))) {
      return true;
    }
    return false;
  }

  function normalizeThreadUrl(url) {
    try {
      const abs = absUrl(url);
      let normalized = abs.replace(/(thread-\d+)-\d+-(\d+\.html)/i, '$1-1-$2');
      const u = new URL(normalized);
      if (/forum\.php/i.test(u.pathname)) {
        if (u.searchParams.get('mod') === 'redirect' && u.searchParams.get('tid')) {
          return `${u.origin}/forum.php?mod=viewthread&tid=${u.searchParams.get('tid')}`;
        }
        if (u.searchParams.get('mod') === 'viewthread' && u.searchParams.has('page')) {
          u.searchParams.delete('page');
          return u.href;
        }
      }
      return u.href;
    } catch {
      return absUrl(url);
    }
  }

  function cleanAttachmentUrl(url) {
    try {
      const u = new URL(url, location.href);
      if (/mod=attachment/i.test(u.search)) {
        u.searchParams.delete('mobile');
      }
      return u.href;
    } catch {
      return url;
    }
  }

  function isSupportedPage() {
    const url = location.href;
    return /(sehuatang\.org|sehuatang\.net|sehuatang\.com)/i.test(url);
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${LAUNCHER_ID} {
        position: fixed;
        right: 12px;
        bottom: calc(185px + env(safe-area-inset-bottom, 0px));
        z-index: 2147483646;
        border: 1px solid #555;
        background: #1f1f1f;
        color: #fff;
        padding: 10px 14px;
        border-radius: 999px;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0,0,0,.28);
        font-size: 13px;
        line-height: 1;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }

      #${LAUNCHER_ID}:hover {
        background: #2b2b2b;
      }

      #${PANEL_ID} {
        position: fixed;
        right: 12px;
        bottom: calc(230px + env(safe-area-inset-bottom, 0px));
        width: min(440px, calc(100vw - 24px));
        max-height: 54vh;
        background: #111;
        color: #f5f5f5;
        border: 1px solid #444;
        border-radius: 10px;
        z-index: 2147483647;
        box-shadow: 0 8px 24px rgba(0,0,0,.35);
        font-size: 13px;
        overflow: hidden;
      }

      #${PANEL_ID} * {
        box-sizing: border-box;
        font-family: Arial, Helvetica, sans-serif;
      }

      #${PANEL_ID} .tm-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        background: #1b1b1b;
        border-bottom: 1px solid #333;
        font-weight: bold;
      }

      #${PANEL_ID} .tm-head-actions {
        display: flex;
        gap: 6px;
      }

      #${PANEL_ID} .tm-sub {
        padding: 8px 12px;
        background: #151515;
        border-bottom: 1px solid #2c2c2c;
        line-height: 1.5;
      }

      #${PANEL_ID} .tm-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 10px 12px;
        border-bottom: 1px solid #2c2c2c;
        background: #141414;
      }

      #${PANEL_ID} button {
        border: 1px solid #555;
        background: #222;
        color: #fff;
        padding: 6px 10px;
        border-radius: 6px;
        cursor: pointer;
        transition: background 0.2s;
      }

      #${PANEL_ID} button:hover:not(:disabled) {
        background: #2c2c2c;
      }

      #${PANEL_ID} button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      #${PANEL_ID} .btn-highlight {
        background: #2c5e1e;
        border-color: #3e8829;
      }

      #${PANEL_ID} .btn-highlight:hover:not(:disabled) {
        background: #367325;
      }

      #${PANEL_ID} .tm-list {
        max-height: 30vh;
        overflow: auto;
        padding: 8px 10px 12px;
        background: #101010;
        -webkit-overflow-scrolling: touch;
      }

      #${PANEL_ID} .${ITEM_CLASS} {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 8px 6px;
        border-bottom: 1px dashed #2f2f2f;
      }

      #${PANEL_ID} .${ITEM_CLASS}:last-child {
        border-bottom: none;
      }

      #${PANEL_ID} .tm-item-main {
        flex: 1;
        min-width: 0;
      }

      #${PANEL_ID} .tm-item-title {
        color: #fff;
        text-decoration: none;
        line-height: 1.45;
        word-break: break-word;
      }

      #${PANEL_ID} .tm-item-title:hover {
        text-decoration: underline;
      }

      #${PANEL_ID} .tm-item-meta {
        margin-top: 4px;
        color: #aaa;
        font-size: 12px;
        line-height: 1.45;
      }

      .${HIGHLIGHT_CLASS} {
        outline: 2px solid #d4aa00 !important;
        outline-offset: 2px;
        background: rgba(255, 230, 120, 0.08) !important;
      }

      #${PANEL_ID} .tm-footer {
        padding: 8px 12px;
        border-top: 1px solid #2c2c2c;
        background: #151515;
        color: #bbb;
        font-size: 12px;
        line-height: 1.5;
      }

      #${PANEL_ID} .tm-empty {
        color: #bbb;
        padding: 10px 4px;
      }
    `;
    document.head.appendChild(style);
  }

  function clearHighlights() {
    $$(`.${HIGHLIGHT_CLASS}`).forEach(el => el.classList.remove(HIGHLIGHT_CLASS));
  }

  function buildMetaFromRow(rowEl) {
    if (!rowEl) return '';
    const tds = $$('td', rowEl)
      .map(td => text(td))
      .filter(Boolean)
      .slice(0, 4);
    return tds.join(' | ');
  }

  function parseByTableRows() {
    const results = [];
    const rows = $$('tr');

    for (const tr of rows) {
      const links = $$('a[href]', tr);
      if (!links.length) continue;

      const mainLink = links.find(a => {
        const href = a.getAttribute('href') || '';
        const title = text(a);
        return isThreadUrl(href) && title.length > 0 && !isNoiseThread(title, href, a) && matchesKeyword(title);
      });

      if (!mainLink) continue;

      const title = text(mainLink);
      const url = normalizeThreadUrl(mainLink.getAttribute('href'));
      const meta = buildMetaFromRow(tr);

      results.push({
        title,
        url,
        metaText: meta,
        rowEl: tr,
        ed2k: null,
        magnet: null
      });
    }

    return results;
  }

  function parseByGenericLinks() {
    const results = [];
    const allLinks = $$('a[href]');

    for (const a of allLinks) {
      const title = text(a);
      const href = a.getAttribute('href') || '';

      if (!title || isNoiseThread(title, href, a) || !matchesKeyword(title)) continue;
      if (!isThreadUrl(href)) continue;

      const rowEl = a.closest('tr, li, dl, tbody, .bm_c, .tl, .list, .threadlist, .forumlist') || a.parentElement;
      const meta = buildMetaFromRow(rowEl) || text(a.closest('li, dl, div'));

      results.push({
        title,
        url: normalizeThreadUrl(href),
        metaText: meta,
        rowEl: rowEl || a,
        ed2k: null,
        magnet: null
      });
    }

    return results;
  }

  function parseThreadItems() {
    const currentUrl = location.href;
    if (isThreadUrl(currentUrl)) {
      return [{
        title: document.title.split('-')[0].trim() || '当前浏览的帖子',
        url: currentUrl,
        metaText: '单贴提取模式',
        rowEl: document.body,
        ed2k: null,
        magnet: null
      }];
    }

    const merged = [
      ...parseByTableRows(),
      ...parseByGenericLinks()
    ];

    return uniqueBy(
      merged.filter(item => item.url && matchesKeyword(item.title)),
      item => item.url
    );
  }

  function buildExportText(selectedItems) {
    return selectedItems.map((item, idx) => {
      return [
        `${idx + 1}. ${item.title}`,
        `链接: ${item.url}`,
        item.metaText ? `信息: ${item.metaText}` : '',
        item.ed2k?.length ? `ed2k下载:\n${item.ed2k.join('\n')}` : '',
        item.magnet?.length ? `磁力下载:\n${item.magnet.join('\n')}` : ''
      ].filter(Boolean).join('\n');
    }).join('\n\n');
  }

  function downloadText(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // 同步 DOM 复制（兼容 iOS Safari 点击瞬间手势权限，readonly 避免弹出软键盘）
  function execCommandCopy(content) {
    const ta = document.createElement('textarea');
    ta.value = content;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;font-size:16px;border:0;padding:0;margin:0;';
    (document.body || document.documentElement).appendChild(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  async function copyText(content) {
    const syncOk = execCommandCopy(content);
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(content);
        return true;
      } catch {}
    }
    if (syncOk) return true;
    if (typeof GM_setClipboard === 'function') {
      await GM_setClipboard(content);
      if (!isIOS()) return true;
    }
    throw new Error('clipboard unavailable');
  }

  // 纯原生同源 fetch（携带完整 Cookie 与同源 Referer，兼容 UTF-8 / GB18030，绝不卡死 iOS 篡改猴后台进程）
  async function fetchContent(url, refererUrl) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const opts = {
        method: 'GET',
        credentials: 'include',
        signal: controller.signal
      };
      if (refererUrl) {
        try {
          if (new URL(refererUrl, location.href).origin === location.origin) {
            opts.referrer = new URL(refererUrl, location.href).href;
          }
        } catch {}
      }
      const res = await fetch(url, opts);
      if (!res.ok) {
        throw new Error(`HTTP Status ${res.status}`);
      }
      const buf = await res.arrayBuffer();
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(buf);
      } catch {
        return new TextDecoder('gb18030').decode(buf);
      }
    } finally {
      clearTimeout(timer);
    }
  }

  function parseHtmlAndFindLinks(html, baseUrl, ed2kRegex, magnetRegex) {
    const ed2kMatches = html.match(ed2kRegex) || [];
    const magnetMatches = html.match(magnetRegex) || [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const txtLinks = Array.from(doc.querySelectorAll('a[href]'))
      .filter(a => {
        const href = a.getAttribute('href') || '';
        const textContent = (a.textContent || '').toLowerCase();
        const nearText = (a.parentElement?.textContent || '').toLowerCase();
        return (href.includes('mod=attachment') && (textContent.includes('.txt') || nearText.includes('.txt'))) ||
          href.toLowerCase().endsWith('.txt');
      })
      .map(a => cleanAttachmentUrl(absUrl(a.getAttribute('href'), baseUrl)))
      .filter(Boolean);

    return {
      ed2kMatches,
      magnetMatches,
      uniqueTxtLinks: [...new Set(txtLinks)]
    };
  }

  function removePanel() {
    const panel = document.getElementById(PANEL_ID);
    if (panel) panel.remove();
    clearHighlights();
    STATE.panelOpen = false;
  }

  function updateLauncherText(count) {
    const btn = document.getElementById(LAUNCHER_ID);
    if (!btn) return;
    if (isThreadUrl(location.href) && count === 1) {
      btn.textContent = '提取当前帖 资源';
    } else {
      btn.textContent = count > 0 ? `批量提取 (${count})` : '提取器 (未发现目标)';
    }
  }

  function createLauncher() {
    let launcher = document.getElementById(LAUNCHER_ID);
    if (launcher) return launcher;

    launcher = document.createElement('button');
    launcher.id = LAUNCHER_ID;
    launcher.type = 'button';
    launcher.textContent = '提取器加载中...';

    launcher.addEventListener('click', () => {
      if (STATE.panelOpen) {
        removePanel();
        return;
      }

      STATE.items = parseThreadItems();
      if (STATE.items.length === 0) {
        alert('当前页面未发现符合条件的帖子，且不是帖子详情页。');
        return;
      }

      updateLauncherText(STATE.items.length);
      createPanel(STATE.items);
    });

    document.body.appendChild(launcher);
    return launcher;
  }

  function createPanel(items) {
    removePanel();

    const panel = document.createElement('div');
    panel.id = PANEL_ID;

    const header = document.createElement('div');
    header.className = 'tm-head';

    const titleWrap = document.createElement('div');
    titleWrap.textContent = '纯净ed2k/磁力提取器 (v1.3.3)';

    const headActions = document.createElement('div');
    headActions.className = 'tm-head-actions';

    const btnRescan = document.createElement('button');
    btnRescan.textContent = '重扫';

    const btnClose = document.createElement('button');
    btnClose.textContent = '关闭';

    headActions.append(btnRescan, btnClose);
    header.append(titleWrap, headActions);

    const sub = document.createElement('div');
    sub.className = 'tm-sub';
    sub.innerHTML = `
      关键字：<b>${KEYWORDS.length ? KEYWORDS.join(' / ') : '无（全部帖子）'}</b><br>
      匹配到 <b>${items.length}</b> 条可提取项
    `;

    const actions = document.createElement('div');
    actions.className = 'tm-actions';

    const btnSelectAll = document.createElement('button');
    btnSelectAll.textContent = '全选';

    const btnInvert = document.createElement('button');
    btnInvert.textContent = '反选';

    const btnCopy = document.createElement('button');
    btnCopy.textContent = '复制所选';

    const btnExport = document.createElement('button');
    btnExport.textContent = '导出 TXT';

    const btnFetchEd2k = document.createElement('button');
    btnFetchEd2k.textContent = '提取 ed2k';
    btnFetchEd2k.className = 'btn-highlight';

    const btnFetchMagnet = document.createElement('button');
    btnFetchMagnet.textContent = '提取 磁力';
    btnFetchMagnet.className = 'btn-highlight';

    const btnFetchAll = document.createElement('button');
    btnFetchAll.textContent = '提取 全部';
    btnFetchAll.className = 'btn-highlight';

    actions.append(btnSelectAll, btnInvert, btnCopy, btnExport, btnFetchEd2k, btnFetchMagnet, btnFetchAll);

    const list = document.createElement('div');
    list.className = 'tm-list';

    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'tm-empty';
      empty.textContent = '当前页未发现匹配的帖子。';
      list.appendChild(empty);
    } else {
      items.forEach((item, idx) => {
        const wrap = document.createElement('div');
        wrap.className = ITEM_CLASS;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.dataset.url = item.url;
        checkbox.checked = true;

        const main = document.createElement('div');
        main.className = 'tm-item-main';

        const link = document.createElement('a');
        link.className = 'tm-item-title';
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `${idx + 1}. ${item.title}`;

        const meta = document.createElement('div');
        meta.className = 'tm-item-meta';
        meta.textContent = item.metaText || '—';
        item.metaEl = meta;

        main.append(link, meta);
        wrap.append(checkbox, main);
        list.appendChild(wrap);

        if (item.rowEl && item.rowEl !== document.body) {
          item.rowEl.classList.add(HIGHLIGHT_CLASS);
        }

        link.addEventListener('mouseenter', () => {
          if (item.rowEl && item.rowEl !== document.body) {
            item.rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });
    }

    const footer = document.createElement('div');
    footer.className = 'tm-footer';
    footer.textContent = '已开启：防盗链穿透 / 只保留有效 ed2k 及磁力链接，无视任何杂质文本。';

    panel.append(header, sub, actions, list, footer);
    document.body.appendChild(panel);
    STATE.panelOpen = true;

    let pendingManualCopy = null;

    function getSelectedItems() {
      const checked = $$(`input[type="checkbox"][data-url]:checked`, panel);
      const checkedSet = new Set(checked.map(x => x.dataset.url));
      return items.filter(x => checkedSet.has(x.url));
    }

    function appendStatus(item, message, color = '#d4aa00') {
      if (!item.metaEl) return;

      let statusEl = $('.tm-item-status', item.metaEl);
      if (!statusEl) {
        statusEl = document.createElement('span');
        statusEl.className = 'tm-item-status';
        statusEl.style.marginLeft = '6px';
        item.metaEl.appendChild(statusEl);
      }
      statusEl.style.color = color;
      statusEl.textContent = message;
    }

    btnSelectAll.addEventListener('click', () => {
      $$('input[type="checkbox"][data-url]', panel).forEach(x => {
        x.checked = true;
      });
    });

    btnInvert.addEventListener('click', () => {
      $$('input[type="checkbox"][data-url]', panel).forEach(x => {
        x.checked = !x.checked;
      });
    });

    btnCopy.addEventListener('click', async () => {
      const selected = getSelectedItems();
      if (!selected.length) {
        alert('没有选中的帖子');
        return;
      }

      try {
        await copyText(buildExportText(selected));
        footer.textContent = `已复制 ${selected.length} 条帖子信息到剪贴板。`;
      } catch (err) {
        console.error(err);
        alert('复制失败，请改用导出 TXT');
      }
    });

    btnExport.addEventListener('click', () => {
      const selected = getSelectedItems();
      if (!selected.length) {
        alert('没有选中的帖子');
        return;
      }

      const content = buildExportText(selected);
      const date = new Date();
      const stamp = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
        '_',
        String(date.getHours()).padStart(2, '0'),
        String(date.getMinutes()).padStart(2, '0'),
        String(date.getSeconds()).padStart(2, '0')
      ].join('');

      downloadText(`grabbed_links_${stamp}.txt`, content);
    });

    async function doFetch(targetType) {
      // 如果上一次超长批量异步复制被 iOS 拦截，第二次点击直接同步写入剪贴板
      if (pendingManualCopy && pendingManualCopy.targetType === targetType) {
        const { text: manualText, count, originalText: prevBtnText, btn } = pendingManualCopy;
        pendingManualCopy = null;
        btn.textContent = prevBtnText;
        const ok = execCommandCopy(manualText);
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(manualText).catch(() => {});
        }
        if (!isIOS() && typeof GM_setClipboard === 'function') {
          try { GM_setClipboard(manualText); } catch {}
        }
        if (ok || navigator.clipboard?.writeText) {
          const typeName = targetType === 'ed2k' ? 'ed2k' : (targetType === 'magnet' ? '磁力' : 'ed2k/磁力');
          footer.style.color = '#bbb';
          footer.textContent = `提取完成：共复制 ${count} 个纯净的 ${typeName} 链接到剪贴板。`;
          if (targetType === 'ed2k' && panel.isConnected) {
            removePanel();
          }
        }
        return;
      }
      pendingManualCopy = null;

      const selected = getSelectedItems();
      if (!selected.length) {
        alert('没有选中的项');
        return;
      }

      const ed2kRegex = /ed2k:\/\/\|file\|.+?\|\d+\|[a-fA-F0-9]{32}\|(?:[^|\r\n"'<>]+\|)*\/?/gi;
      const magnetRegex = /magnet:\?xt=urn:btih:[a-zA-Z0-9]{32,40}(?:&[^\s"'<>]*)?/gi;
      const typeName = targetType === 'ed2k' ? 'ed2k' : (targetType === 'magnet' ? '磁力' : 'ed2k/磁力');

      // 1) 单帖同步直连通道：当前页本身已包含目标链接且无额外 TXT 附件时，0 延迟同步复制（100% 保留 iOS 点击手势权限）
      if (selected.length === 1 && selected[0].url === location.href) {
        const item = selected[0];
        const syncParsed = parseHtmlAndFindLinks(document.documentElement.outerHTML, location.href, ed2kRegex, magnetRegex);
        const syncEd2k = [...new Set(syncParsed.ed2kMatches)];
        const syncMagnet = [...new Set(syncParsed.magnetMatches)];
        const syncTarget = targetType === 'ed2k'
          ? syncEd2k
          : (targetType === 'magnet' ? syncMagnet : [...new Set([...syncEd2k, ...syncMagnet])]);

        if (syncTarget.length > 0 && syncParsed.uniqueTxtLinks.length === 0) {
          item.ed2k = syncEd2k;
          item.magnet = syncMagnet;
          const statusParts = [];
          if (item.ed2k.length) statusParts.push(`${item.ed2k.length} ed2k`);
          if (item.magnet.length) statusParts.push(`${item.magnet.length} 磁力`);
          appendStatus(item, `[找到 ${statusParts.join(' / ')}]`, '#d4aa00');

          const resultText = syncTarget.join('\n');
          try {
            await copyText(resultText);
            footer.textContent = `提取完成：共复制 ${syncTarget.length} 个纯净的 ${typeName} 链接到剪贴板。`;
            if (targetType === 'ed2k' && panel.isConnected) {
              removePanel();
            }
            return;
          } catch (e) {
            console.warn('单帖同步复制回退异步通道:', e);
          }
        }
      }

      // 2) 异步通道（批量提取或含 TXT 附件）：在首个 await 之前同步注册 ClipboardItem Promise，保留 iOS Safari 剪贴板授权
      let resolveClipBlob = null;
      let rejectClipBlob = null;
      let asyncClipboardTask = null;

      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const blobPromise = new Promise((resolve, reject) => {
          resolveClipBlob = resolve;
          rejectClipBlob = reject;
        });
        blobPromise.catch(() => {});
        try {
          asyncClipboardTask = navigator.clipboard.write([
            new ClipboardItem({ 'text/plain': blobPromise })
          ]);
          asyncClipboardTask.catch(() => {});
        } catch {
          asyncClipboardTask = null;
          resolveClipBlob = null;
          rejectClipBlob = null;
        }
      }

      const activeBtn = targetType === 'ed2k' ? btnFetchEd2k : (targetType === 'magnet' ? btnFetchMagnet : btnFetchAll);
      const originalText = activeBtn.textContent;
      $$('button', panel).forEach(btn => btn.disabled = true);

      const allCollectedLinks = [];
      const allSeen = new Set();

      for (let i = 0; i < selected.length; i++) {
        const item = selected[i];
        activeBtn.textContent = `提取中 (${i + 1}/${selected.length})...`;

        try {
          const html = (item.url === location.href)
            ? document.documentElement.outerHTML
            : await fetchContent(item.url, location.href);

          let { ed2kMatches, magnetMatches, uniqueTxtLinks } = parseHtmlAndFindLinks(html, item.url, ed2kRegex, magnetRegex);

          if (uniqueTxtLinks.length > 0) {
            for (const [tIdx, txtUrl] of uniqueTxtLinks.entries()) {
              activeBtn.textContent = `提取中 (${i + 1}/${selected.length}) - 附件${tIdx + 1}...`;
              try {
                let txtContent = await fetchContent(txtUrl, item.url);
                let txtEd2k = (txtContent || '').match(ed2kRegex) || [];
                let txtMagnet = (txtContent || '').match(magnetRegex) || [];

                // 若移动端附件返回了中间下载确认页 HTML，自动追踪二级真实附件链接
                const checkLower = (txtContent || '').trim().toLowerCase();
                if (txtEd2k.length === 0 && txtMagnet.length === 0 && (checkLower.startsWith('<!doctype') || checkLower.startsWith('<html'))) {
                  const subDoc = new DOMParser().parseFromString(txtContent, 'text/html');
                  const subLink = Array.from(subDoc.querySelectorAll('a[href]')).find(a => {
                    const h = a.getAttribute('href') || '';
                    return h.includes('mod=attachment') || h.toLowerCase().endsWith('.txt');
                  });
                  if (subLink) {
                    const realUrl = cleanAttachmentUrl(absUrl(subLink.getAttribute('href'), txtUrl));
                    if (realUrl && realUrl !== txtUrl) {
                      const realContent = await fetchContent(realUrl, txtUrl);
                      txtEd2k = (realContent || '').match(ed2kRegex) || [];
                      txtMagnet = (realContent || '').match(magnetRegex) || [];
                    }
                  }
                }

                ed2kMatches = ed2kMatches.concat(txtEd2k);
                magnetMatches = magnetMatches.concat(txtMagnet);
              } catch (err) {
                console.error('TXT附件获取失败:', txtUrl, err);
              }
              await new Promise(r => setTimeout(r, 300));
            }
          }

          // 最终去重汇总
          item.ed2k = [...new Set(ed2kMatches)];
          item.magnet = [...new Set(magnetMatches)];

          let targetLinks = [];
          if (targetType === 'ed2k') targetLinks = item.ed2k;
          else if (targetType === 'magnet') targetLinks = item.magnet;
          else targetLinks = [...new Set([...item.ed2k, ...item.magnet])];

          if (targetLinks.length) {
            for (const link of targetLinks) {
              if (!allSeen.has(link)) {
                allSeen.add(link);
                allCollectedLinks.push(link);
              }
            }
            const statusParts = [];
            if (item.ed2k.length) statusParts.push(`${item.ed2k.length} ed2k`);
            if (item.magnet.length) statusParts.push(`${item.magnet.length} 磁力`);
            appendStatus(item, `[找到 ${statusParts.join(' / ')}]`, '#d4aa00');
          } else {
            appendStatus(item, '[未找到资源]', '#888');
          }
        } catch (err) {
          console.error('获取失败:', item.url, err);
          item.ed2k = [];
          item.magnet = [];
          appendStatus(item, '[提取失败]', '#e57373');
        }

        if (item.url !== location.href) {
          await new Promise(r => setTimeout(r, 500));
        }
      }

      $$('button', panel).forEach(btn => btn.disabled = false);
      activeBtn.textContent = originalText;

      if (allCollectedLinks.length > 0) {
        const resultText = allCollectedLinks.join('\n');
        let copied = false;

        if (asyncClipboardTask && resolveClipBlob) {
          try {
            resolveClipBlob(new Blob([resultText], { type: 'text/plain' }));
            await asyncClipboardTask;
            copied = true;
          } catch (e) {
            console.warn('ClipboardItem 异步复制未通过:', e);
          }
        }

        if (!copied) {
          if (execCommandCopy(resultText)) {
            copied = true;
          } else if (typeof GM_setClipboard === 'function') {
            try {
              await GM_setClipboard(resultText);
              if (!isIOS()) copied = true;
            } catch (e) {
              console.warn('GM_setClipboard 失败:', e);
            }
          }
        }

        if (copied) {
          footer.style.color = '#bbb';
          footer.textContent = `提取完成：共复制 ${allCollectedLinks.length} 个纯净的 ${typeName} 链接到剪贴板。`;
          if (targetType === 'ed2k' && panel.isConnected) {
            removePanel();
          }
        } else if (isIOS()) {
          pendingManualCopy = {
            text: resultText,
            targetType,
            count: allCollectedLinks.length,
            originalText,
            btn: activeBtn
          };
          activeBtn.textContent = `点此复制 (${allCollectedLinks.length}条)`;
          footer.style.color = '#81c784';
          footer.textContent = `已提取 ${allCollectedLinks.length} 条 ${typeName}，请再点一次「${activeBtn.textContent}」写入剪贴板。`;
        } else {
          downloadText(`grabbed_${targetType}.txt`, resultText);
          alert('剪贴板复制失败，已自动下载为 txt 文件。');
        }
      } else {
        if (rejectClipBlob) rejectClipBlob(new Error('empty'));
        alert(`提取完成，未找到任何有效的 ${typeName} 链接。`);
      }
    }

    btnFetchEd2k.addEventListener('click', () => doFetch('ed2k'));
    btnFetchMagnet.addEventListener('click', () => doFetch('magnet'));
    btnFetchAll.addEventListener('click', () => doFetch('all'));

    btnRescan.addEventListener('click', () => {
      STATE.items = parseThreadItems();
      updateLauncherText(STATE.items.length);
      createPanel(STATE.items);
    });

    btnClose.addEventListener('click', () => {
      removePanel();
    });
  }

  function handleUrlChange() {
    if (STATE.lastUrl === location.href) return;
    STATE.lastUrl = location.href;
    removePanel();
    const items = parseThreadItems();
    STATE.items = items;
    updateLauncherText(items.length);
  }

  function observeUrlChange() {
    const rawPushState = history.pushState;
    const rawReplaceState = history.replaceState;

    history.pushState = function (...args) {
      const ret = rawPushState.apply(this, args);
      setTimeout(handleUrlChange, 50);
      return ret;
    };

    history.replaceState = function (...args) {
      const ret = rawReplaceState.apply(this, args);
      setTimeout(handleUrlChange, 50);
      return ret;
    };

    window.addEventListener('popstate', () => setTimeout(handleUrlChange, 50));
    setInterval(handleUrlChange, 1000);
  }

  function init() {
    if (!isSupportedPage()) return;
    if (!document.head || !document.body) {
      setTimeout(init, 100);
      return;
    }
    injectStyle();
    createLauncher();
    STATE.items = parseThreadItems();
    updateLauncherText(STATE.items.length);
    observeUrlChange();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
