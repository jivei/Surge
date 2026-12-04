// ==UserScript==
// @name         98T-Helper
// @namespace    https://www.sehuatang.net
// @version      1.3
// @description  98堂增强脚本
// @author       98堂
// @match        https://*.sehuatang.net/*
// @match        https://*.sehuatang.org/*
// @match        https://*.30fjp.com/*
// @match        https://dmn12.vip/*
// @match        https://*.jq2t4.com/*
// @match        https://*.kpqq4.com/*
// @match        https://*.md5cr.com/*
// @match        https://*.xo6c5.com/*
// @match        *://*/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_listValues
// @grant        GM_deleteValue
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @grant        GM_openInTab
// @grant        GM_addStyle
// @grant        GM_notification
// @grant        GM_cookie
// @grant        GM_setClipboard
// @connect      115.com
// @connect      webapi.115.com
// @connect      login.microsoftonline.com
// @connect      graph.microsoft.com
// @connect      *
// @require      https://cdn.jsdelivr.net/npm/@zip.js/zip.js@2.7.52/dist/zip.min.js
// @require      https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js
// @license      GPL-4.0 License
// ==/UserScript==

(async function () {
    "use strict";

    // #region 全局变量
    const scriptVer = "v1.2.6";
    let activeTooltips = 0;
    let toastQueue = [];
    let isToastShowing = false;

    const DEFAULT_TID_OPTIONS = [
        { value: 95, label: "综合区" },
        { value: 166, label: "AI区" },
        { value: 141, label: "原创区" },
        { value: 142, label: "转帖区" },
        { value: 96, label: "投诉区" },
        { value: 97, label: "出售区" },
        { value: 143, label: "悬赏区" },
        { value: 2, label: "国产原创" },
        { value: 36, label: "亚洲无码" },
        { value: 37, label: "亚洲有码" },
        { value: 103, label: "中文字幕" },
        { value: 107, label: "三级写真" },
        { value: 160, label: "VR视频区" },
        { value: 104, label: "素人有码" },
        { value: 38, label: "欧美无码" },
        { value: 151, label: "4K原版" },
        { value: 152, label: "韩国主播" },
        { value: 39, label: "动漫原创" },
        { value: 154, label: "文学区原创人生" },
        { value: 135, label: "文学区乱伦人妻" },
        { value: 137, label: "文学区青春校园" },
        { value: 138, label: "文学区武侠玄幻" },
        { value: 136, label: "文学区激情都市" },
        { value: 139, label: "文学区TXT下载" },
        { value: 145, label: "原档自提字幕区" },
        { value: 146, label: "原档自译字幕区" },
        { value: 121, label: "原档字幕分享区" },
        { value: 159, label: "原档新作区" },
        { value: 41, label: "在线国产自拍" },
        { value: 109, label: "在线中文字幕" },
        { value: 42, label: "在线日韩无码" },
        { value: 43, label: "在线日韩有码" },
        { value: 44, label: "在线欧美风情" },
        { value: 45, label: "在线卡通动漫" },
        { value: 46, label: "在线剧情三级" },
        { value: 155, label: "图区原创自拍" },
        { value: 125, label: "图区转帖自拍" },
        { value: 50, label: "图区华人街拍" },
        { value: 48, label: "图区亚洲性爱" },
        { value: 49, label: "图区欧美性爱" },
        { value: 117, label: "图区卡通动漫" },
        { value: 165, label: "图区套图下载" },
    ];

    var SEARCH_BOARD_GROUPS = [
        { label: "📁 综合区", fids: [95, 166] },
        { label: "📝 原创与转贴", fids: [141, 142, 96, 97, 143] },
        { label: "🎬 亚洲无码", fids: [36] },
        { label: "🎬 亚洲有码", fids: [37] },
        { label: "📺 中文字幕", fids: [103] },
        { label: "📷 三级写真&VR", fids: [107, 160] },
        { label: "👤 素人&欧美", fids: [104, 38] },
        { label: "🎥 4K原版&韩国", fids: [151, 152] },
        { label: "🎨 动漫原创", fids: [39] },
        { label: "🌐 在线区", fids: [41, 109, 42, 43, 44, 45, 46] },
        { label: "🖼️ 图区", fids: [155, 125, 50, 48, 49, 117, 165] },
        { label: "📚 文学区", fids: [154, 135, 137, 136, 139] },
        { label: "📄 原档字幕", fids: [145, 146, 121, 159] },
    ];

    const baseURL = `https://${window.location.host}`;
    // #endregion

    // #region Toast 通知系统
    function showToast(message, type = 'info', duration = 3000) {
        toastQueue.push({ message, type, duration });
        processToastQueue();
    }

    function processToastQueue() {
        if (isToastShowing || toastQueue.length === 0) return;
        isToastShowing = true;
        const { message, type, duration } = toastQueue.shift();

        const toast = document.createElement('div');
        toast.className = 'bgsh-toast';
        toast.setAttribute('data-type', type);

        const iconMap = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        toast.innerHTML = `
            <span class="bgsh-toast-icon">${iconMap[type] || 'ℹ️'}</span>
            <span class="bgsh-toast-message">${message}</span>
            <span class="bgsh-toast-progress"></span>
        `;

        document.body.appendChild(toast);
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
                isToastShowing = false;
                processToastQueue();
            }, 400);
        }, duration);
    }

    function showTooltip(message) {
        showToast(message, 'info', 2500);
    }
    // #endregion

    // #region 深色模式
    function isDarkMode() {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    function getTheme() {
        return GM_getValue('bgsh_theme', 'auto');
    }

    function setTheme(theme) {
        GM_setValue('bgsh_theme', theme);
        applyTheme(theme);
    }

    function applyTheme(theme) {
        const isDark = theme === 'dark' || (theme === 'auto' && isDarkMode());
        document.documentElement.setAttribute('data-bgsh-theme', isDark ? 'dark' : 'light');
    }

    // #endregion

    // #region 获取用户设置
    function getSettings() {
        const getJSONValue = (key, defaultValue) => {
            const value = GM_getValue(key, defaultValue);
            try {
                return JSON.parse(value);
            } catch {
                return JSON.parse(defaultValue);
            }
        };

        return {
            logoText: GM_getValue("logoText", "永久地址 WWW.98T.LA"),
            tipsText: GM_getValue("tipsText", "九八堂提醒你"),
            quickReplyText: GM_getValue("quickReplyText", "感谢楼主分享资源"),
            showHeatLevelBadge: GM_getValue("showHeatLevelBadge", true),
            displayBlockedTips: GM_getValue("displayBlockedTips", true),
            autoPagination: GM_getValue("autoPagination", true),
            showImageButton: GM_getValue("showImageButton", "show"),
            defaultHidePostImages: GM_getValue("defaultHidePostImages", false) !== false,
            lastCheckedUpdate: GM_getValue("lastCheckedUpdate", 0),
            enableTitleStyle: GM_getValue("enableTitleStyle", true),
            titleStyleSize: GM_getValue("titleStyleSize", 14),
            titleStyleWeight: GM_getValue("titleStyleWeight", 700),
            largeResourceThresholdGb: Math.max(1, Math.min(500,
                parseInt(GM_getValue("largeResourceThresholdGb", 50), 10) || 50)),
            blockedUsers: GM_getValue("blockedUsers", []),
            followedAuthors: GM_getValue("followedAuthors", []),
            showAvatar: GM_getValue("showAvatar", true),
            maxGradeThread: GM_getValue("maxGradeThread", 10),
            displayThreadImages: GM_getValue("displayThreadImages", false),
            previewWheelResizeEnabled: GM_getValue("previewWheelResizeEnabled", true),
            threadPreviewCount: Math.max(1, Math.min(12, parseInt(GM_getValue("threadPreviewCount", 3), 10) || 3)),
            visitedThreadColor: GM_getValue("visitedThreadColor", "#999999"),
            largeResourceTitleColor: GM_getValue("largeResourceTitleColor", "#EE1B2E"),
            displayThreadBuyInfo: GM_getValue("displayThreadBuyInfo", true),
            wideThreadLayout: GM_getValue("wideThreadLayout", true),
            authorOnlyPosts: GM_getValue("authorOnlyPosts", true),
            postImageLazyLoad: GM_getValue("postImageLazyLoad", true),
            postImageLazyBatchSize: Math.max(1, Math.min(20, parseInt(GM_getValue("postImageLazyBatchSize", 6), 10) || 6)),
            showDown: GM_getValue("showDown", true),
            showCopyCode: GM_getValue("showCopyCode", true),
            showFastPost: GM_getValue("showFastPost", true),
            showFastReply: GM_getValue("showFastReply", true),
            showQuickGrade: GM_getValue("showQuickGrade", true),
            showQuickStar: GM_getValue("showQuickStar", true),
            showClickDouble: GM_getValue("showClickDouble", true),
            showViewRatings: GM_getValue("showViewRatings", true),
            showPayLog: GM_getValue("showPayLog", true),
            showFastCopy: GM_getValue("showFastCopy", true),
            blockingResolved: GM_getValue("blockingResolved", true),
            isOnlyShowMoney: GM_getValue("isOnlyShowMoney", false),
            blockingIndex: GM_getValue("blockingIndex", false),
            menuButtonIsVisible: GM_getValue("menuButtonIsVisible", true),
            // 筛选状态
            boardFilterGroup: GM_getValue("bgsh_filter_group", "all"),
            boardFilterIndividual: GM_getValue("bgsh_filter_individual", "[]"),
            boardFilterCollapsed: GM_getValue("bgsh_filter_collapsed", false),
        };
    }
    // #endregion

    // #region 统一样式表 (保持长方形按钮 + 板块筛选)
    function addStyles() {
        if (document.getElementById("bgsh-main-styles")) return;
        const style = document.createElement("style");
        style.id = "bgsh-main-styles";
        style.innerHTML = `
            /* ===== 全局设计 Token ===== */
            :root {
                --bgsh-primary: #f7971e;
                --bgsh-primary-light: #ffd200;
                --bgsh-primary-gradient: linear-gradient(135deg, var(--bgsh-primary), var(--bgsh-primary-light));
                --bgsh-radius: 16px;
                --bgsh-radius-sm: 10px;
                --bgsh-shadow: 0 12px 48px rgba(200, 120, 50, 0.2);
                --bgsh-shadow-hover: 0 8px 30px rgba(247, 151, 30, 0.4);
                --bgsh-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                --bgsh-bg-light: rgba(255, 248, 235, 0.92);
                --bgsh-bg-dark: rgba(40, 30, 20, 0.92);
                --bgsh-text-light: #4a2e1b;
                --bgsh-text-dark: #f0e0c0;
                --bgsh-border-light: rgba(255, 200, 150, 0.3);
                --bgsh-border-dark: rgba(255, 200, 150, 0.1);
                --bgsh-backdrop: blur(24px);
            }

            /* ----- Toast 通知 ----- */
            .bgsh-toast {
                position: fixed;
                top: max(24px, calc(env(safe-area-inset-top, 0px) + 12px));
                left: 50%;
                transform: translateX(-50%) translateY(-120px);
                background: var(--bgsh-bg-light);
                backdrop-filter: var(--bgsh-backdrop);
                -webkit-backdrop-filter: var(--bgsh-backdrop);
                border-radius: var(--bgsh-radius);
                padding: 14px 28px;
                box-shadow: var(--bgsh-shadow);
                z-index: 2147483645;
                display: flex;
                align-items: center;
                gap: 12px;
                font-size: 15px;
                font-weight: 500;
                color: var(--bgsh-text-light);
                transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                max-width: 90vw;
                border: 1px solid var(--bgsh-border-light);
                pointer-events: none;
                font-family: var(--bgsh-font);
            }
            .bgsh-toast.show { transform: translateX(-50%) translateY(0); }
            .bgsh-toast[data-type="success"] { border-color: rgba(247, 151, 30, 0.5); }
            .bgsh-toast[data-type="error"] { border-color: rgba(255, 80, 50, 0.5); }
            .bgsh-toast[data-type="warning"] { border-color: rgba(255, 200, 0, 0.5); }
            .bgsh-toast-icon { font-size: 20px; flex-shrink: 0; }
            .bgsh-toast-message { flex: 1; word-break: break-word; }
            .bgsh-toast-progress {
                position: absolute;
                bottom: 0;
                left: 0;
                height: 3px;
                background: var(--bgsh-primary-gradient);
                border-radius: 0 0 var(--bgsh-radius) var(--bgsh-radius);
                animation: bgshToastProgress 3s linear forwards;
            }
            @keyframes bgshToastProgress {
                from { width: 100%; }
                to { width: 0%; }
            }
            [data-bgsh-theme="dark"] .bgsh-toast {
                background: var(--bgsh-bg-dark);
                color: var(--bgsh-text-dark);
                border-color: var(--bgsh-border-dark);
                box-shadow: 0 12px 48px rgba(0,0,0,0.5);
            }

            /* ----- 原有按钮风格 (长方形) ----- */
            .bgsh-customBtn, .bgsh-quickTopicadminToPostBtn,
            .bgsh-quickReplyToPostBtn, .bgsh-QuickMiscReportBtn,
            .bgsh-quickReportadToPostBtn, .bgsh-quickGradeToPostBtn,
            .bgsh-openAllUrlBtn, .bgsh-fastPMButtonBtn,
            .bgsh-quickReplyEditToPostBtn, .bgsh-setAnswerToPostBtn {
                padding: 8px 15px;
                margin-bottom: 8px;
                margin-right: 8px;
                width: 100%;
                border: none;
                outline: none;
                white-space: pre-line;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 500;
                color: #3d2a1a;
                cursor: pointer;
                background: linear-gradient(135deg, #f7971e, #ffd200);
                box-shadow: 0 4px 15px rgba(247, 151, 30, 0.3);
                transition: all 0.3s ease;
                position: relative;
                overflow: hidden;
            }
            .bgsh-customBtn:hover {
                transform: translateY(-2px) scale(1.02);
                box-shadow: 0 8px 30px rgba(247, 151, 30, 0.4);
            }
            .bgsh-customBtn:active {
                transform: scale(0.96);
            }
            .bgsh-quickTopicadminToPostBtn, .bgsh-quickReplyToPostBtn,
            .bgsh-quickReplyEditToPostBtn, .bgsh-setAnswerToPostBtn {
                width: auto;
                float: right;
                background: linear-gradient(135deg, #f093fb, #f5576c);
                box-shadow: 0 4px 15px rgba(245, 87, 108, 0.3);
                color: #fff;
            }
            .bgsh-quickGradeToPostBtn, .bgsh-QuickMiscReportBtn,
            .bgsh-quickReportadToPostBtn {
                width: auto;
                float: left;
                background: linear-gradient(135deg, #4facfe, #00f2fe);
                box-shadow: 0 4px 15px rgba(79, 172, 254, 0.3);
                color: #fff;
            }
            .bgsh-fastPMButtonBtn {
                width: auto;
                float: left;
                background: linear-gradient(135deg, #a18cd1, #fbc2eb);
                box-shadow: 0 4px 15px rgba(161, 140, 209, 0.3);
                color: #fff;
            }
            .bgsh-openAllUrlBtn {
                width: 100px;
                font-size: 16px;
                padding: 0;
                background: linear-gradient(135deg, #ff6b6b, #ee5a24);
                box-shadow: 0 4px 15px rgba(238, 90, 36, 0.3);
                color: #fff;
            }

            /* ----- 浮动工具栏 (长方形按钮) ----- */
            .bgsh-toolbar {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 6px;
                position: fixed;
                top: 50%;
                right: 12px;
                z-index: 1000;
                transform: translateY(-50%);
                max-height: 80vh;
                overflow-y: auto;
                padding: 4px 0;
            }
            .bgsh-toolbar .bgsh-customBtn {
                width: 108px;
                min-width: 108px;
                max-width: 108px;
                padding: 8px 10px;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 500;
                box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                background: linear-gradient(135deg, #f7971e, #ffd200);
                color: #3d2a1a;
                transition: all 0.3s ease;
                margin: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                line-height: 1.3;
            }
            .bgsh-toolbar .bgsh-customBtn:hover {
                transform: translateY(-2px);
                box-shadow: var(--bgsh-shadow-hover);
            }
            .bgsh-toolbar .bgsh-customBtn:active {
                transform: scale(0.96);
            }
            .bgsh-toolbar::-webkit-scrollbar { width: 3px; }
            .bgsh-toolbar::-webkit-scrollbar-thumb {
                background: var(--bgsh-primary);
                border-radius: 3px;
            }
            /* “同步所有出售主题”只允许出现在功能设置内部。 */
            #syncSaleThreadBuyInfo.bgsh-settings-only-action { display: none !important; }
            #settingsUIContainer #syncSaleThreadBuyInfo.bgsh-settings-only-action {
                display: inline-flex !important;
                width: auto;
                margin: 0;
            }
            /* ----- 超大合集（大体积）标题高亮：红色加粗，与论坛原生样式一致 ----- */
            a.bgsh-large-resource-title {
                color: var(--bgsh-large-resource-title-color, #EE1B2E) !important;
                font-weight: bold !important;
            }

            /* ----- 热度值徽标 ----- */
            /* 原地改造 span.theatlevel：清掉主题的发光/描边等特效，避免文字发虚。
               类名重复一次用于提升权重，压过主题的 .tbox.theatlevel 规则。 */
            .bgsh-heat-badge.bgsh-heat-badge {
                display: inline-block !important;
                margin-left: 6px !important;
                padding: 1px 7px !important;
                border-radius: 999px !important;
                font-size: 11px !important;
                line-height: 16px !important;
                font-weight: 700 !important;
                letter-spacing: 0 !important;
                color: #9a1b00 !important;
                -webkit-text-fill-color: #9a1b00 !important;
                background: linear-gradient(135deg, #ffe0cc, #ffb37a) !important;
                border: 1px solid rgba(247,110,30,.45) !important;
                vertical-align: middle !important;
                text-shadow: none !important;
                filter: none !important;
                opacity: 1 !important;
                transform: none !important;
                box-shadow: none !important;
            }
            [data-bgsh-theme="dark"] .bgsh-heat-badge.bgsh-heat-badge {
                color: #ffd7b0 !important;
                -webkit-text-fill-color: #ffd7b0 !important;
                background: linear-gradient(135deg, #7a3a12, #b25a1c) !important;
                border-color: rgba(255,150,70,.5) !important;
            }
            /* 热度超过阈值时标题高亮，样式与「超大合集」完全一致 */
            a.bgsh-hot-title {
                color: var(--bgsh-large-resource-title-color, #EE1B2E) !important;
                font-weight: bold !important;
            }

            /* ----- 通用对话框 (设置) ----- */
            .bgsh-dialog-overlay {
                position: fixed;
                inset: 0;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                padding: max(10px, env(safe-area-inset-top, 0px)) max(8px, env(safe-area-inset-right, 0px)) max(10px, env(safe-area-inset-bottom, 0px)) max(8px, env(safe-area-inset-left, 0px));
                box-sizing: border-box;
                background: rgba(0,0,0,0.5);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                z-index: 2147483500;
                display: flex;
                align-items: center;
                justify-content: center;
                overscroll-behavior: contain;
                animation: bgshFadeIn 0.3s ease-out;
            }
            @keyframes bgshFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            .bgsh-dialog {
                background: var(--bgsh-bg-light);
                backdrop-filter: var(--bgsh-backdrop);
                -webkit-backdrop-filter: var(--bgsh-backdrop);
                border-radius: var(--bgsh-radius);
                width: 820px;
                max-width: 94vw;
                max-height: 88vh;
                box-shadow: 0 32px 80px rgba(0,0,0,0.25);
                overflow: hidden;
                display: flex;
                flex-direction: column;
                box-sizing: border-box;
                animation: bgshSlideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                border: 1px solid var(--bgsh-border-light);
                font-family: var(--bgsh-font);
            }
            [data-bgsh-theme="dark"] .bgsh-dialog {
                background: var(--bgsh-bg-dark);
                border-color: var(--bgsh-border-dark);
                color: var(--bgsh-text-dark);
            }
            @keyframes bgshSlideUp {
                from { opacity: 0; transform: scale(0.92) translateY(30px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
            }
            .bgsh-dialog-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 18px 24px;
                border-bottom: 1px solid rgba(0,0,0,0.06);
                background: rgba(255,248,235,0.2);
                flex-shrink: 0;
            }
            [data-bgsh-theme="dark"] .bgsh-dialog-header {
                border-color: var(--bgsh-border-dark);
                background: rgba(255,248,235,0.05);
            }
            .bgsh-dialog-title {
                display: flex;
                align-items: center;
                gap: 10px;
                margin: 0;
                font-size: 18px;
                font-weight: 700;
                color: var(--bgsh-text-light);
            }
            [data-bgsh-theme="dark"] .bgsh-dialog-title {
                color: var(--bgsh-text-dark);
            }
            .bgsh-dialog-title .badge {
                font-size: 11px;
                background: var(--bgsh-primary-gradient);
                color: #3d2a1a;
                padding: 2px 12px;
                border-radius: 12px;
                font-weight: 500;
            }
            .bgsh-dialog-close {
                font-size: 24px;
                color: #999;
                cursor: pointer;
                padding: 4px 8px;
                border-radius: 8px;
                border: none;
                background: none;
                transition: all 0.2s;
            }
            .bgsh-dialog-close:hover {
                background: rgba(0,0,0,0.06);
                color: #333;
            }
            [data-bgsh-theme="dark"] .bgsh-dialog-close:hover {
                background: rgba(255,255,255,0.06);
                color: #ccc;
            }
            .bgsh-dialog-body {
                padding: 20px 24px;
                overflow-y: auto;
                -webkit-overflow-scrolling: touch;
                overscroll-behavior: contain;
                min-height: 0;
                flex: 1;
            }
            .bgsh-dialog-body::-webkit-scrollbar { width: 5px; }
            .bgsh-dialog-body::-webkit-scrollbar-thumb {
                background: rgba(247,151,30,0.3);
                border-radius: 10px;
            }
            .bgsh-dialog-footer {
                display: flex;
                justify-content: flex-end;
                align-items: center;
                gap: 10px;
                padding: 14px 24px;
                border-top: 1px solid rgba(0,0,0,0.06);
                background: rgba(255,248,235,0.2);
                flex-shrink: 0;
            }
            [data-bgsh-theme="dark"] .bgsh-dialog-footer {
                border-color: var(--bgsh-border-dark);
                background: rgba(255,248,235,0.05);
            }
            .bgsh-dialog-footer .bgsh-customBtn {
                margin: 0;
            }
            .bgsh-customBtn.bgsh-btn-secondary {
                width: auto;
                background: rgba(255,255,255,0.65);
                color: #555;
                border: 1px solid rgba(0,0,0,0.08);
                box-shadow: 0 2px 8px rgba(0,0,0,0.06);
            }
            [data-bgsh-theme="dark"] .bgsh-customBtn.bgsh-btn-secondary {
                background: rgba(255,255,255,0.1);
                color: #e6d8c3;
                border-color: rgba(255,255,255,0.15);
                box-shadow: none;
            }
            .bgsh-customBtn.bgsh-od-btn-logged-out {
                width: auto;
                background: linear-gradient(135deg, #9ca3af, #6b7280) !important;
                color: #ffffff !important;
                box-shadow: 0 4px 14px rgba(107, 114, 128, 0.28) !important;
            }
            .bgsh-customBtn.bgsh-od-btn-logged-in {
                width: auto;
                background: linear-gradient(135deg, #22c55e, #16a34a) !important;
                color: #ffffff !important;
                box-shadow: 0 4px 15px rgba(34, 197, 94, 0.36) !important;
            }
            .bgsh-od-divider {
                margin-top: 20px;
                padding-top: 16px;
                border-top: 1px solid rgba(0,0,0,0.07);
            }
            [data-bgsh-theme="dark"] .bgsh-od-divider {
                border-top-color: var(--bgsh-border-dark);
            }
            .bgsh-od-code-box {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                padding: 8px 14px;
                border-radius: 10px;
                background: rgba(247, 151, 30, 0.12);
                border: 1px dashed rgba(247, 151, 30, 0.5);
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                font-size: 18px;
                font-weight: 700;
                letter-spacing: 1.5px;
                color: var(--bgsh-text-light);
                user-select: all;
            }
            [data-bgsh-theme="dark"] .bgsh-od-code-box {
                color: var(--bgsh-text-dark);
            }

            /* ----- 设置面板 (升级版) ----- */
            .bgsh-settings-layout {
                display: flex;
                flex-direction: row;
                flex: 1 1 auto;
                min-height: 0;
                min-width: 0;
                overflow: hidden;
            }
            .bgsh-settings-tabs {
                display: flex;
                flex-direction: column;
                gap: 4px;
                padding: 12px 0;
                background: rgba(0,0,0,0.02);
                border-right: 1px solid rgba(0,0,0,0.06);
                flex-shrink: 0;
                width: 120px;
                min-height: 0;
                overflow-y: auto;
                box-sizing: border-box;
            }
            [data-bgsh-theme="dark"] .bgsh-settings-tabs {
                background: rgba(255,255,255,0.02);
                border-color: var(--bgsh-border-dark);
            }
            .bgsh-tab-btn {
                padding: 10px 16px;
                border: none;
                background: transparent;
                text-align: left;
                font-size: 13px;
                font-weight: 500;
                color: #888;
                cursor: pointer;
                transition: all 0.2s;
                border-radius: 0 10px 10px 0;
                position: relative;
            }
            .bgsh-tab-btn:hover {
                background: rgba(247,151,30,0.06);
                color: #555;
            }
            [data-bgsh-theme="dark"] .bgsh-tab-btn:hover {
                background: rgba(247,151,30,0.1);
                color: #ccc;
            }
            .bgsh-tab-btn.active,
            .bgsh-tab-btn.active:hover,
            [data-bgsh-theme="dark"] .bgsh-tab-btn.active,
            [data-bgsh-theme="dark"] .bgsh-tab-btn.active:hover {
                background: var(--bgsh-primary-gradient);
                color: #3d2a1a;
                font-weight: 600;
                box-shadow: 0 4px 20px rgba(247,151,30,0.3);
            }
            .bgsh-tab-btn.active::before {
                content: "";
                position: absolute;
                left: 0;
                top: 20%;
                height: 60%;
                width: 3px;
                background: #3d2a1a;
                border-radius: 0 3px 3px 0;
            }
            .bgsh-settings-content {
                flex: 1 1 auto;
                min-width: 0;
                min-height: 0;
                padding: 16px 20px;
                overflow-y: auto;
                overflow-x: hidden;
                -webkit-overflow-scrolling: touch;
                overscroll-behavior: contain;
                background: rgba(255,255,255,0.05);
                box-sizing: border-box;
            }
            .bgsh-settings-content .bgsh-customBtn {
                margin: 0;
            }
            [data-bgsh-theme="dark"] .bgsh-settings-content {
                background: rgba(255,255,255,0.02);
            }
            .bgsh-tab-panel {
                display: none;
                animation: bgshFadeContent 0.25s ease-out;
            }
            .bgsh-tab-panel.active { display: block; }
            @keyframes bgshFadeContent {
                from { opacity: 0; transform: translateY(8px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .bgsh-setting-group {
                display: flex;
                flex-direction: column;
                gap: 12px;
                margin-bottom: 16px;
            }
            .bgsh-setting-item {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            .bgsh-setting-item > label:not(.bgsh-switch-label) {
                font-size: 12px;
                font-weight: 600;
                color: #555;
            }
            [data-bgsh-theme="dark"] .bgsh-setting-item > label:not(.bgsh-switch-label) {
                color: #ccc;
            }
            .bgsh-setting-item input[type="text"],
            .bgsh-setting-item input[type="number"],
            .bgsh-setting-item select,
            .bgsh-setting-item textarea {
                width: 100%;
                max-width: 100%;
                box-sizing: border-box;
                padding: 8px 14px;
                border: 2px solid rgba(0,0,0,0.06);
                border-radius: var(--bgsh-radius-sm);
                font-size: 13px;
                color: var(--bgsh-text-light);
                background: rgba(255,255,255,0.5);
                backdrop-filter: blur(4px);
                -webkit-backdrop-filter: blur(4px);
                transition: all 0.25s ease;
                outline: none;
                font-family: var(--bgsh-font);
            }
            .bgsh-setting-item input[type="range"] {
                width: 100%;
                max-width: 100%;
                box-sizing: border-box;
                accent-color: var(--bgsh-primary);
            }
            .bgsh-setting-item input[type="color"] {
                width: 52px;
                height: 34px;
                padding: 2px;
                border: 2px solid rgba(0,0,0,0.08);
                border-radius: 8px;
                background: rgba(255,255,255,0.5);
                cursor: pointer;
                box-sizing: border-box;
            }
            .bgsh-setting-item textarea {
                resize: vertical;
                min-height: 80px;
                line-height: 1.6;
            }
            [data-bgsh-theme="dark"] .bgsh-setting-item input[type="text"],
            [data-bgsh-theme="dark"] .bgsh-setting-item input[type="number"],
            [data-bgsh-theme="dark"] .bgsh-setting-item input[type="color"],
            [data-bgsh-theme="dark"] .bgsh-setting-item select,
            [data-bgsh-theme="dark"] .bgsh-setting-item textarea {
                background: rgba(255,255,255,0.05);
                border-color: var(--bgsh-border-dark);
                color: var(--bgsh-text-dark);
            }
            .bgsh-setting-item input[type="text"]:focus,
            .bgsh-setting-item input[type="number"]:focus,
            .bgsh-setting-item select:focus,
            .bgsh-setting-item textarea:focus {
                border-color: var(--bgsh-primary);
                box-shadow: 0 0 0 4px rgba(247,151,30,0.1);
                background: rgba(255,255,255,0.8);
            }
            [data-bgsh-theme="dark"] .bgsh-setting-item input[type="text"]:focus,
            [data-bgsh-theme="dark"] .bgsh-setting-item input[type="number"]:focus,
            [data-bgsh-theme="dark"] .bgsh-setting-item select:focus,
            [data-bgsh-theme="dark"] .bgsh-setting-item textarea:focus {
                background: rgba(255,255,255,0.1);
            }
            .bgsh-hint {
                font-size: 11px;
                color: #aaa;
                margin-top: 2px;
            }
            [data-bgsh-theme="dark"] .bgsh-hint { color: #666; }
            .bgsh-switch-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 4px 16px;
            }
            .bgsh-switch-label {
                display: inline-flex;
                align-items: center;
                cursor: pointer;
                font-size: 13px;
                font-weight: 400;
                color: #555;
                gap: 10px;
                user-select: none;
                padding: 6px 0;
                min-height: 32px;
                flex-shrink: 0;
                flex-wrap: nowrap;
            }
            [data-bgsh-theme="dark"] .bgsh-switch-label {
                color: #ccc;
            }
            .bgsh-switch-label input {
                display: none;
            }
            .bgsh-switch-slider {
                position: relative;
                width: 42px;
                min-width: 42px;
                height: 24px;
                background: rgba(0,0,0,0.15);
                border-radius: 12px;
                transition: all 0.3s ease;
                flex-shrink: 0;
                display: inline-block;
            }
            [data-bgsh-theme="dark"] .bgsh-switch-slider {
                background: rgba(255,255,255,0.1);
            }
            .bgsh-switch-slider::after {
                content: "";
                position: absolute;
                top: 2px;
                left: 2px;
                width: 20px;
                height: 20px;
                background: #fff;
                border-radius: 50%;
                transition: all 0.3s ease;
                box-shadow: 0 2px 8px rgba(0,0,0,0.15);
            }
            .bgsh-switch-label input:checked + .bgsh-switch-slider {
                background: var(--bgsh-primary-gradient);
            }
            .bgsh-switch-label input:checked + .bgsh-switch-slider::after {
                left: 20px;
            }
            .bgsh-switch-text {
                font-weight: 400;
                font-size: 13px;
                color: #555;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                flex: 1;
                min-width: 0;
            }
            [data-bgsh-theme="dark"] .bgsh-switch-text { color: #ccc; }
            .bgsh-radio-group {
                display: flex;
                flex-wrap: wrap;
                gap: 4px;
                margin-top: 2px;
            }
            .bgsh-radio-label {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                font-size: 12px;
                color: #555;
                cursor: pointer;
                padding: 4px 12px;
                border-radius: 8px;
                background: rgba(255,255,255,0.5);
                transition: all 0.15s;
                border: 1px solid rgba(0,0,0,0.04);
            }
            [data-bgsh-theme="dark"] .bgsh-radio-label {
                background: rgba(255,255,255,0.03);
                border-color: var(--bgsh-border-dark);
                color: #ccc;
            }
            .bgsh-radio-label:hover {
                background: rgba(247,151,30,0.06);
            }
            .bgsh-radio-label input[type="radio"] {
                accent-color: var(--bgsh-primary);
                width: 14px;
                height: 14px;
                margin: 0;
                flex-shrink: 0;
            }
            .bgsh-radio-label:has(input:checked) {
                background: rgba(247,151,30,0.12);
                border-color: var(--bgsh-primary);
                color: var(--bgsh-primary);
            }

            /* ----- 图片预览遮罩 ----- */
            .bgsh-image-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.85);
                backdrop-filter: blur(20px);
                z-index: 99998;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: zoom-out;
                animation: bgshFadeIn 0.3s ease-out;
            }
            .bgsh-image-overlay img {
                max-width: 92vw;
                max-height: 92vh;
                border-radius: 12px;
                box-shadow: 0 32px 80px rgba(0,0,0,0.5);
                animation: bgshZoomIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            .bgsh-image-viewer {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: 100%;
            }
            .bgsh-image-actions {
                position: fixed;
                left: 50%;
                bottom: 24px;
                transform: translateX(-50%);
                z-index: 2;
                display: flex;
                gap: 10px;
                padding: 8px 10px;
                border-radius: 12px;
                background: rgba(20,20,20,.78);
                backdrop-filter: blur(12px);
                cursor: default;
            }
            .bgsh-image-action {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                min-height: 34px;
                padding: 0 14px;
                border: 1px solid rgba(255,255,255,.2);
                border-radius: 8px;
                background: rgba(255,255,255,.12);
                color: #fff !important;
                text-decoration: none !important;
                font-size: 13px;
                cursor: pointer;
            }
            .bgsh-image-action:hover { background: rgba(247,151,30,.85); }
            img.bgsh-post-lazy {
                min-height: 96px;
                background: linear-gradient(110deg, rgba(247,151,30,.08) 30%, rgba(255,210,0,.18) 50%, rgba(247,151,30,.08) 70%);
                background-size: 200% 100%;
                animation: bgshLazyPulse 1.4s linear infinite;
            }
            img.bgsh-post-lazy-loaded {
                min-height: 0;
                animation: none;
                background: transparent;
            }
            /* 页面级帖子图片开关：论坛购买后即使替换正文节点，新图片仍继承当前状态。 */
            html[data-bgsh-post-images="hide"] img.zoom,
            html[data-bgsh-post-images="hide"] .t_f img,
            html[data-bgsh-post-images="hide"] [id^="postmessage_"] img {
                display: none !important;
            }
            @keyframes bgshLazyPulse { to { background-position-x: -200%; } }
            /* ----- 紧凑型主题预览图 ----- */
            .bgsh-pt {
                display: grid !important;
                grid-auto-flow: row !important;
                align-items: flex-start !important;
                justify-content: flex-start !important;
                min-width: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
                overflow: hidden !important;
                clear: both !important;
                float: none !important;
                box-sizing: border-box !important;
                gap: 4px !important;
                line-height: 0 !important;
                margin-top: 4px !important;
            }
            .bgsh-pt > img {
                display: block !important;
                flex: 0 0 auto !important;
                width: var(--bgsh-effective-preview-size, 100%) !important;
                max-width: var(--bgsh-preview-size, 180px) !important;
                height: var(--bgsh-effective-preview-height, auto) !important;
                aspect-ratio: 4 / 3 !important;
                margin: 0 !important;
                padding: 0 !important;
                object-fit: cover !important;
                vertical-align: top !important;
            }
            .bgsh-favorite-preview > img {
                width: var(--bgsh-effective-preview-size, var(--bgsh-preview-size, 180px)) !important;
                height: var(--bgsh-effective-preview-height, var(--bgsh-preview-height, 135px)) !important;
                object-fit: cover !important;
                flex: 0 0 auto !important;
            }
            .bgsh-my-post-preview-row > td {
                padding: 2px 8px 8px 28px !important;
                border-top: 0 !important;
                box-sizing: border-box !important;
            }
            .bgsh-my-post-preview-host {
                display: block !important;
                width: 100% !important;
                max-width: 100% !important;
                overflow: visible !important;
                box-sizing: border-box !important;
            }
            @keyframes bgshZoomIn {
                from { transform: scale(0.8); opacity: 0; }
                to { transform: scale(1); opacity: 1; }
            }

            /* ----- 板块筛选栏 (新增) ----- */
            .bgsh-board-filter {
                background: var(--bgsh-bg-light);
                backdrop-filter: blur(24px);
                -webkit-backdrop-filter: blur(24px);
                border-radius: var(--bgsh-radius);
                border: 1px solid var(--bgsh-border-light);
                box-shadow: var(--bgsh-shadow);
                margin: 10px auto 18px auto;
                max-width: 960px;
                overflow: hidden;
                font-family: var(--bgsh-font);
                transition: all 0.3s ease;
            }
            [data-bgsh-theme="dark"] .bgsh-board-filter {
                background: var(--bgsh-bg-dark);
                border-color: var(--bgsh-border-dark);
                box-shadow: 0 12px 48px rgba(0,0,0,0.5);
            }
            .bgsh-board-filter-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 10px 16px;
                background: var(--bgsh-primary-gradient);
                color: #3d2a1a;
                font-weight: 700;
                font-size: 14px;
                cursor: pointer;
                user-select: none;
            }
            .bgsh-board-filter-header span { display: flex; align-items: center; gap: 6px; }
            .bgsh-board-filter-toggle {
                font-size: 11px;
                opacity: 0.7;
                cursor: pointer;
                transition: opacity 0.2s;
            }
            .bgsh-board-filter-toggle:hover { opacity: 1; }
            .bgsh-board-filter-body {
                padding: 8px 12px;
                transition: max-height 0.3s ease, opacity 0.3s ease;
                max-height: 800px;
                overflow: hidden;
                opacity: 1;
            }
            .bgsh-board-filter-body.collapsed {
                max-height: 0;
                padding-top: 0;
                padding-bottom: 0;
                opacity: 0;
            }
            .bgsh-board-filter-section {
                margin-bottom: 6px;
            }
            .bgsh-board-filter-section-title {
                font-size: 11px;
                font-weight: 700;
                color: #888;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin-bottom: 4px;
                padding-bottom: 2px;
                border-bottom: 1px dashed rgba(0,0,0,0.06);
            }
            [data-bgsh-theme="dark"] .bgsh-board-filter-section-title {
                color: #666;
                border-color: var(--bgsh-border-dark);
            }
            .bgsh-board-filter-groups {
                display: flex;
                flex-wrap: wrap;
                gap: 6px 8px;
                margin-bottom: 8px;
            }
            .bgsh-board-filter-btn {
                padding: 5px 14px;
                border: 2px solid rgba(247,151,30,0.2);
                border-radius: 20px;
                background: rgba(255,255,255,0.5);
                color: #666;
                font-size: 12px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
                outline: none;
                font-family: var(--bgsh-font);
                white-space: nowrap;
            }
            [data-bgsh-theme="dark"] .bgsh-board-filter-btn {
                background: rgba(255,255,255,0.05);
                border-color: rgba(247,151,30,0.15);
                color: #aaa;
            }
            .bgsh-board-filter-btn:hover {
                background: rgba(247,151,30,0.1);
                border-color: var(--bgsh-primary);
                color: var(--bgsh-text-light);
                transform: translateY(-1px);
            }
            .bgsh-board-filter-btn.active {
                background: var(--bgsh-primary-gradient);
                border-color: var(--bgsh-primary);
                color: #3d2a1a;
                box-shadow: 0 2px 12px rgba(247,151,30,0.3);
            }
            .bgsh-board-filter-btn.small {
                padding: 3px 10px;
                font-size: 11px;
            }
            .bgsh-board-filter-items {
                display: flex;
                flex-wrap: wrap;
                gap: 4px;
            }
            .bgsh-board-filter-items label {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                font-size: 11px;
                color: #666;
                cursor: pointer;
                padding: 2px 8px;
                border-radius: 6px;
                background: rgba(255,255,255,0.3);
                border: 1px solid rgba(0,0,0,0.04);
                transition: all 0.15s;
                user-select: none;
            }
            [data-bgsh-theme="dark"] .bgsh-board-filter-items label {
                background: rgba(255,255,255,0.03);
                border-color: var(--bgsh-border-dark);
                color: #bbb;
            }
            .bgsh-board-filter-items label:hover {
                background: rgba(247,151,30,0.08);
            }
            .bgsh-board-filter-items label.checked {
                background: rgba(247,151,30,0.15);
                border-color: var(--bgsh-primary);
                color: var(--bgsh-primary);
            }
            .bgsh-board-filter-items input[type="checkbox"] {
                accent-color: var(--bgsh-primary);
                width: 12px;
                height: 12px;
                margin: 0;
            }
            .bgsh-board-filter-count {
                font-size: 11px;
                color: #aaa;
                padding: 4px 0 0 4px;
            }
            [data-bgsh-theme="dark"] .bgsh-board-filter-count { color: #666; }

            .bgsh-type-pill {
                display: inline-block;
                padding: 4px 14px;
                background: rgba(247,151,30,0.10);
                border: 2px solid rgba(247,151,30,0.15);
                border-radius: 20px;
                font-size: 12px;
                font-weight: 500;
                color: #c47a1a;
                text-decoration: none;
                transition: all 0.15s;
                white-space: nowrap;
                cursor: pointer;
            }
            .bgsh-type-pill:hover {
                background: rgba(247,151,30,0.25);
                color: #3d2a1a;
                transform: translateY(-1px);
            }
            .bgsh-type-pill.active {
                background: var(--bgsh-primary-gradient);
                border-color: var(--bgsh-primary);
                color: #3d2a1a;
                box-shadow: 0 2px 12px rgba(247,151,30,0.3);
            }
            [data-bgsh-theme="dark"] .bgsh-type-pill {
                background: rgba(247,151,30,0.12);
                border-color: rgba(247,151,30,0.2);
                color: #f0d080;
            }
            [data-bgsh-theme="dark"] .bgsh-type-pill:hover {
                background: rgba(247,151,30,0.3);
                color: #ffd200;
            }
            [data-bgsh-theme="dark"] .bgsh-type-pill.active {
                color: #3d2a1a;
            }

            /* ----- 板块列表行 ----- */
            .bgsh-board-filter-rows {
                display: flex;
                flex-direction: column;
                gap: 2px;
                padding: 4px 0;
            }
            .bgsh-board-filter-row {
                display: flex;
                align-items: center;
                gap: 6px;
                padding: 3px 6px;
                border-radius: 6px;
                transition: background 0.15s;
            }
            .bgsh-board-filter-row:hover {
                background: rgba(247,151,30,0.06);
            }
            .bgsh-board-filter-cb {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                cursor: pointer;
                user-select: none;
                min-width: 100px;
                flex-shrink: 0;
            }
            .bgsh-board-filter-cb input[type="checkbox"] {
                accent-color: var(--bgsh-primary);
                width: 13px;
                height: 13px;
                margin: 0;
                cursor: pointer;
            }
            .bgsh-board-link {
                color: #4a2e1b;
                text-decoration: none;
                font-size: 13px;
                font-weight: 500;
                transition: color 0.15s;
                white-space: nowrap;
            }
            .bgsh-board-link:hover {
                color: #f7971e;
                text-decoration: underline;
            }
            [data-bgsh-theme="dark"] .bgsh-board-link {
                color: #f0e0c0;
            }
            [data-bgsh-theme="dark"] .bgsh-board-link:hover {
                color: #ffd200;
            }
            .bgsh-board-types {
                display: flex;
                align-items: center;
                gap: 3px;
                flex-wrap: wrap;
            }

            /* ----- 响应式优化 (移动端 / iOS Safari 自适应) ----- */
            @media (max-width: 720px) {
                .bgsh-dialog {
                    width: 100%;
                    max-width: 100%;
                    max-height: 90vh;
                    max-height: calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 20px);
                    border-radius: 14px;
                }
                #settingsUIOverlay .bgsh-dialog {
                    height: 86vh;
                    height: min(720px, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 20px));
                }
                .bgsh-dialog-header {
                    padding: 13px 16px;
                }
                .bgsh-dialog-title {
                    font-size: 16px;
                    gap: 8px;
                }
                .bgsh-dialog-close {
                    font-size: 22px;
                    padding: 4px 8px;
                    line-height: 1;
                }
                .bgsh-dialog-body {
                    padding: 14px 16px;
                }
                .bgsh-dialog-footer {
                    padding: 10px 16px;
                    gap: 10px;
                    flex-wrap: wrap;
                }
                #settingsUIOverlay .bgsh-dialog-footer .bgsh-customBtn {
                    flex: 1 1 0;
                    justify-content: center;
                    text-align: center;
                    padding: 10px 12px;
                    font-size: 14px;
                }
                .bgsh-settings-layout {
                    flex-direction: column;
                }
                .bgsh-settings-tabs {
                    flex-direction: row;
                    align-items: center;
                    width: 100%;
                    flex: 0 0 auto;
                    padding: 8px 10px;
                    border-right: none;
                    border-bottom: 1px solid rgba(0,0,0,0.06);
                    overflow-x: auto;
                    overflow-y: hidden;
                    -webkit-overflow-scrolling: touch;
                    scrollbar-width: none;
                    gap: 6px;
                }
                .bgsh-settings-tabs::-webkit-scrollbar {
                    display: none;
                }
                [data-bgsh-theme="dark"] .bgsh-settings-tabs {
                    border-bottom-color: var(--bgsh-border-dark);
                }
                .bgsh-tab-btn {
                    flex: 0 0 auto;
                    width: auto;
                    padding: 7px 12px;
                    border-radius: var(--bgsh-radius-sm);
                    font-size: 13px;
                    line-height: 1.3;
                    white-space: nowrap;
                    text-align: center;
                }
                .bgsh-tab-btn.active {
                    box-shadow: 0 2px 10px rgba(247,151,30,0.28);
                }
                .bgsh-tab-btn.active::before {
                    display: none;
                }
                .bgsh-settings-content {
                    padding: 14px 16px;
                }
                /* iOS Safari 输入框字号 >= 16px，避免点击输入时页面被强制放大 */
                .bgsh-setting-item input[type="text"],
                .bgsh-setting-item input[type="number"],
                .bgsh-setting-item select,
                .bgsh-setting-item textarea {
                    font-size: 16px;
                    padding: 9px 12px;
                }
                .bgsh-switch-grid {
                    grid-template-columns: 1fr;
                    gap: 2px;
                }
                .bgsh-switch-label {
                    padding: 5px 0;
                    min-height: 32px;
                }
                .bgsh-switch-text {
                    font-size: 13px;
                    white-space: normal;
                    line-height: 1.35;
                }
                .bgsh-toolbar {
                    right: 6px;
                    gap: 4px;
                }
                .bgsh-toolbar .bgsh-customBtn {
                    min-width: 36px;
                    padding: 4px 8px;
                    font-size: 11px;
                }
                .bgsh-board-filter { margin: 6px 8px; border-radius: var(--bgsh-radius-sm); }
                .bgsh-board-filter-header { padding: 8px 12px; font-size: 13px; }
                .bgsh-board-filter-body { padding: 6px 8px; }
                .bgsh-board-filter-btn { padding: 4px 10px; font-size: 11px; }
                .bgsh-board-filter-btn.small { padding: 2px 7px; font-size: 10px; }
                .bgsh-board-filter-items label { font-size: 10px; padding: 1px 6px; }
            }
        
            /* ----- 已读/未读帖子区别 ----- */
            a.s.xst:visited {
                opacity: 1 !important;
                color: var(--bgsh-visited-thread-color, #999999) !important;
            }
            a.s.xst:visited * {
                color: var(--bgsh-visited-thread-color, #999999) !important;
            }
            a.xst:visited,
            .searchresult a[href*="thread-"]:visited,
            .searchresult a[href*="tid="]:visited,
            #favorite_ul a[href*="thread-"]:visited,
            #favorite_ul a[href*="tid="]:visited,
            #bgshFavoriteApp a[href*="thread-"]:visited,
            #bgshFavoriteApp a[href*="tid="]:visited {
                opacity: 1 !important;
                color: var(--bgsh-visited-thread-color, #999999) !important;
            }

            /* ----- 标题列加宽 (宽屏模式) ----- */
            html.bgsh-wide-thread-layout #wp,
            html.bgsh-wide-thread-layout .wp {
                width: min(1800px, 96vw) !important;
                max-width: none !important;
                min-width: 0 !important;
                margin-left: auto !important;
                margin-right: auto !important;
            }
            html.bgsh-wide-thread-layout #threadlist,
            html.bgsh-wide-thread-layout #threadlisttableid,
            html.bgsh-wide-thread-layout .tl,
            html.bgsh-wide-thread-layout .tl table {
                width: 100% !important;
            }
            html.bgsh-wide-thread-layout #threadlisttableid th.common,
            html.bgsh-wide-thread-layout .tl th.common {
                width: auto !important;
            }
            html.bgsh-wide-thread-layout #threadlisttableid td.by,
            html.bgsh-wide-thread-layout #threadlisttableid th.by,
            html.bgsh-wide-thread-layout .tl td.by,
            html.bgsh-wide-thread-layout .tl th.by {
                width: 110px !important;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            html.bgsh-wide-thread-layout #threadlisttableid td.num,
            html.bgsh-wide-thread-layout #threadlisttableid th.num,
            html.bgsh-wide-thread-layout .tl td.num,
            html.bgsh-wide-thread-layout .tl th.num {
                width: 95px !important;
                white-space: nowrap;
            }
            @media (max-width: 900px) {
                html.bgsh-wide-thread-layout #wp,
                html.bgsh-wide-thread-layout .wp {
                    width: 100% !important;
                }
            }
`;
        document.head.appendChild(style);
    }

    function applyVisitedThreadColor(settings) {
        var color = settings && /^#[0-9a-f]{6}$/i.test(settings.visitedThreadColor)
            ? settings.visitedThreadColor
            : "#999999";
        document.documentElement.style.setProperty("--bgsh-visited-thread-color", color);
    }

    function applyLargeResourceTitleColor(settings) {
        var color = settings && /^#[0-9a-f]{6}$/i.test(settings.largeResourceTitleColor)
            ? settings.largeResourceTitleColor
            : "#EE1B2E";
        largeResourceHighlightColor = color;
        document.documentElement.style.setProperty("--bgsh-large-resource-title-color", color);
    }

    // 宽屏模式：加宽论坛主体，并把右侧统计列固定为窄列，优先让位给标题列
    function applyWideThreadLayout(settings) {
        document.documentElement.classList.toggle(
            "bgsh-wide-thread-layout",
            settings.wideThreadLayout !== false
        );
    }
    // #endregion

    // #region 按钮工厂 (保持长方形)
    function createButtonContainer() {
        const container = document.createElement("div");
        container.className = "bgsh-toolbar";
        return container;
    }

    const createButton = (id, text, clickFunction, className = "bgsh-customBtn") => {
        const button = document.createElement("button");
        button.id = id;
        button.innerText = text;
        button.className = className;
        button.addEventListener("click", clickFunction);
        return button;
    };
    // #endregion

    // #region 辅助函数
    function getCheckedRadioValue(name) {
        const radios = document.getElementsByName(name);
        for (let i = 0; i < radios.length; i++) {
            if (radios[i].checked) {
                return parseInt(radios[i].value);
            }
        }
        return null;
    }

    function getFormHash() {
        const element = document.querySelector('input[name="formhash"]');
        return element ? element.value : null;
    }

    function getUserId() {
        const userLink = document.querySelector(".vwmy a");
        if (userLink) {
            const match = userLink.href.match(/uid=(\d+)/);
            if (match) return match[1];
        }
        return null;
    }

    function getTableIdFromElement(element) {
        if (element) {
            let parentTable = element.closest("table");
            if (parentTable && parentTable.id.startsWith("pid")) {
                return parentTable.id.replace("pid", "");
            }
        }
        return null;
    }

    function getFidFromElement() {
        let element = document.querySelector("#newspecial");
        if (!element) return null;
        let hrefValue = element.getAttribute("onclick");
        if (!hrefValue) return null;
        let match = /fid=(\d+)/.exec(hrefValue);
        return match ? match[1] : null;
    }

    function extractTid(url) {
        let tid = null;
        const threadMatch = url.match(/thread-(\d+)-\d+-\d+\.html/);
        if (threadMatch && threadMatch.length > 1) {
            tid = threadMatch[1];
        } else {
            const queryMatch = url.match(/tid=(\d+)/);
            if (queryMatch && queryMatch.length > 1) {
                tid = queryMatch[1];
            }
        }
        return tid;
    }

    function getQueryParams(url) {
        const queryParams = {};
        if (url.includes("?")) {
            const queryPattern = /[?&]([^=&]+)=([^&]*)/g;
            let match;
            while ((match = queryPattern.exec(url)) !== null) {
                queryParams[match[1]] = decodeURIComponent(match[2]);
            }
        } else {
            const pathPattern = /forum-(\d+)-(\d+)\.html$/;
            const pathMatch = pathPattern.exec(url);
            if (pathMatch && pathMatch.length === 3) {
                queryParams.fid = pathMatch[1];
                queryParams.page = pathMatch[2];
            }
        }
        return queryParams;
    }

    async function copyToClipboard(text, onSuccess, onError) {
        try {
            await navigator.clipboard.writeText(text);
            if (onSuccess) onSuccess();
        } catch (err) {
            if (onError) onError(err);
            console.error("无法将文本复制到剪贴板", err);
        }
    }

    // #endregion

    // #region 收藏夹辅助函数
    const BGSH = (function() {
        const initialized = new Set();
        const listeners = new Set();
        return {
            debug: false,
            initialized,
            listeners,
            cleanup() { listeners.forEach(fn => { try { fn(); } catch(e) {} }); listeners.clear(); initialized.clear(); }
        };
    })();

    function debugLog(...args) { if (BGSH.debug) console.log("[98T]", ...args); }
    function errorLog(...args) { console.error("[98T]", ...args); }

    function safeCall(fn, fallback = undefined) {
        try { return typeof fn === "function" ? fn() : fallback; }
        catch (error) { errorLog(error); return fallback; }
    }

    function safeURL(value, fallback = "") {
        if (!value) return fallback;
        try {
            const url = new URL(String(value), location.href);
            if (!["http:", "https:"].includes(url.protocol)) return fallback;
            return url.href;
        } catch { return fallback; }
    }

    function normalizeURL(value) { return safeURL(value, ""); }

    function getJSONValue(key, fallback) {
        try {
            const value = GM_getValue(key, fallback);
            if (value === null || value === undefined) return fallback;
            if (typeof value !== "string") return value;
            const parsed = JSON.parse(value);
            return parsed === null || parsed === undefined ? fallback : parsed;
        } catch { return fallback; }
    }

    function setJSONValue(key, value) { GM_setValue(key, value); }

    function clampNumber(value, min, max, fallback) {
        const number = Number(value);
        if (!Number.isFinite(number)) return fallback;
        return Math.min(max, Math.max(min, number));
    }

    function debounce(fn, wait) {
        let timer = null;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => safeCall(() => fn.apply(this, args)), wait || 200);
        };
    }

    function qs(selector, root) {
        try { return (root || document).querySelector(selector); }
        catch { return null; }
    }

    function qsa(selector, root) {
        try { return Array.from((root || document).querySelectorAll(selector)); }
        catch { return []; }
    }

    function createElement(tagName, options) {
        const element = document.createElement(tagName);
        if (!options) return element;
        if (options.className) element.className = options.className;
        if (options.id) element.id = options.id;
        if (options.text !== undefined) element.textContent = String(options.text);
        if (options.title) element.title = String(options.title);
        if (options.attrs && typeof options.attrs === "object") {
            for (const [key, value] of Object.entries(options.attrs)) {
                if (value !== null && value !== undefined) element.setAttribute(key, String(value));
            }
        }
        if (options.styles && typeof options.styles === "object") Object.assign(element.style, options.styles);
        if (typeof options.onClick === "function") element.addEventListener("click", options.onClick);
        return element;
    }

    function clearElement(element) {
        if (!element) return;
        while (element.firstChild) element.removeChild(element.firstChild);
    }

    async function fetchWithTimeout(input, options, timeout) {
        const controller = new AbortController();
        const timer = setTimeout(function() { controller.abort(); }, timeout || 10000);
        try {
            const response = await fetch(input, { credentials: "include", ...(options || {}), signal: controller.signal });
            if (!response.ok) throw new Error("HTTP " + response.status);
            return response;
        } finally { clearTimeout(timer); }
    }

    async function fetchText(input, options, timeout) {
        const response = await fetchWithTimeout(input, options, timeout);
        return response.text();
    }

    function isPageType(type) {
        const url = location.href;
        const pageMatchers = {
            post: /forum\.php\?mod=viewthread|\/thread-\d+-\d+-\d+\.html/i,
            forum: /forum\.php\?mod=forumdisplay|\/forum-\d+-\d+\.html/i,
            favorite: /home\.php\?.*do=favorite/i,
            space: /home\.php\?.*mod=space/i,
            newThread: /forum\.php\?mod=post&action=newthread/i
        };
        return Boolean(pageMatchers[type]?.test(url));
    }

    function parseProfileFollowerCount(html, uid) {
        var doc = new DOMParser().parseFromString(String(html || ""), "text/html");
        var followerLinks = Array.from(doc.querySelectorAll(
            "a[href*='mod=follow'][href*='do=follower'], a[href*='do=follow'][href*='view=follower']"
        ));
        for (var i = 0; i < followerLinks.length; i++) {
            var followerLink = followerLinks[i];
            var href = followerLink.getAttribute("href") || "";
            try {
                var linkUrl = new URL(href, baseURL);
                var linkUid = linkUrl.searchParams.get("uid");
                if (uid && linkUid && String(linkUid) !== String(uid)) continue;
            } catch (error) {}
            var strong = followerLink.querySelector("strong");
            var countText = strong ? strong.textContent : followerLink.textContent;
            var countMatch = String(countText || "").match(/\d+/);
            if (countMatch) return parseInt(countMatch[0], 10);
        }

        var stats = Array.from(doc.querySelectorAll(".my_flw_stats li, .flw_hd li"));
        for (var j = 0; j < stats.length; j++) {
            var statText = String(stats[j].textContent || "").replace(/\s+/g, " ");
            if (!/(?:听众|粉丝|被关注)/.test(statText)) continue;
            var statMatch = statText.match(/\d+/);
            if (statMatch) return parseInt(statMatch[0], 10);
        }

        var rawMatch = String(html || "").match(/["']follower["']\s*[:=]\s*["']?(\d+)/i);
        return rawMatch ? parseInt(rawMatch[1], 10) : null;
    }

    async function fetchProfileFollowerCount(uid) {
        var encodedUid = encodeURIComponent(uid);
        var endpoints = [
            baseURL + "/home.php?mod=follow&do=feed&uid=" + encodedUid,
            baseURL + "/home.php?mod=follow&do=follower&uid=" + encodedUid,
            baseURL + "/home.php?mod=space&uid=" + encodedUid + "&do=follow&view=follower"
        ];
        for (var i = 0; i < endpoints.length; i++) {
            try {
                var html = await fetchText(endpoints[i], { cache: "no-store" }, 12000);
                var count = parseProfileFollowerCount(html, uid);
                if (Number.isInteger(count) && count >= 0) return count;
            } catch (error) {
                debugLog("读取被关注数失败", endpoints[i], error);
            }
        }
        return null;
    }

    // 被关注数防删除：记录已插入的元素和目标位置，被网站脚本删除时自动重建
    var bgshFollowerGuard = { inserted: false, observer: null, count: null, uid: null };

    function findProfileFollowerTargetLi() {
        var statLinks = Array.from(document.querySelectorAll("#ct .mn li, #ct .bm_c li, .creditl li, .profile_menu li"));
        for (var i = 0; i < statLinks.length; i++) {
            var liText = String(statLinks[i].textContent || "").replace(/\s+/g, " ");
            if (/主题数\s*\d*/.test(liText)) return statLinks[i];
        }
        for (var j = 0; j < statLinks.length; j++) {
            var liText2 = String(statLinks[j].textContent || "").replace(/\s+/g, " ");
            if (/好友数\s*\d*/.test(liText2)) return statLinks[j];
        }
        return null;
    }

    function buildFollowerElements(count) {
        var pipe = document.createElement("span");
        pipe.className = "pipe";
        pipe.dataset.bgshFollowerPipe = "1";
        pipe.dataset.bgshPersistent = "1";
        pipe.textContent = "|";
        var followerStat = document.createElement("span");
        followerStat.id = "bgshProfileFollowerCount";
        followerStat.dataset.bgshPersistent = "1";
        followerStat.textContent = "被关注数：";
        var followerValue = document.createElement("span");
        followerValue.className = "xi2";
        followerValue.dataset.bgshPersistent = "1";
        followerValue.textContent = count !== null ? String(count) + " 人" : "…";
        followerStat.appendChild(followerValue);
        if (count !== null) followerStat.title = "被关注数：" + count;
        return { pipe: pipe, stat: followerStat, value: followerValue };
    }

    function insertFollowerCount() {
        if (document.getElementById("bgshProfileFollowerCount")) {
            bgshFollowerGuard.inserted = true;
            return true;
        }
        var targetLi = findProfileFollowerTargetLi();
        if (!targetLi) return false;
        // 防重复：先清理同位置可能残留的旧元素
        targetLi.querySelectorAll("[data-bgsh-follower-pipe], [data-bgsh-persistent]").forEach(function(el) {
            if (el.id === "bgshProfileFollowerCount" || el.dataset.bgshFollowerPipe) el.remove();
        });
        var els = buildFollowerElements(bgshFollowerGuard.count);
        targetLi.appendChild(els.pipe);
        targetLi.appendChild(els.stat);
        bgshFollowerGuard.inserted = true;
        return true;
    }

    function startFollowerGuardObserver() {
        if (bgshFollowerGuard.observer) return;
        bgshFollowerGuard.observer = new MutationObserver(function(mutations) {
            var removed = false;
            mutations.forEach(function(m) {
                m.removedNodes.forEach(function(node) {
                    if (node.id === "bgshProfileFollowerCount" ||
                        (node.dataset && node.dataset.bgshFollowerPipe)) {
                        removed = true;
                    }
                });
            });
            if (removed && bgshFollowerGuard.count !== null) {
                // 延迟重建，避免和网站脚本同时操作DOM冲突
                setTimeout(function() { insertFollowerCount(); }, 100);
                setTimeout(function() { insertFollowerCount(); }, 500);
            }
        });
        bgshFollowerGuard.observer.observe(document.body, { childList: true, subtree: true });
    }

    async function setupProfileFollowerCount() {
        var pageUrl;
        try { pageUrl = new URL(location.href); } catch (error) { return; }
        // 个人空间首页和资料页都显示
        if (pageUrl.searchParams.get("mod") !== "space") return;
        var pageDo = pageUrl.searchParams.get("do");
        if (pageDo && pageDo !== "profile" && pageDo !== "thread") return;

        var uid = pageUrl.searchParams.get("uid") || getUid();
        if (!uid) return;
        bgshFollowerGuard.uid = uid;

        // 等页面原生 DOM 完全加载、网站自带渲染逻辑执行完毕后再插入
        var tryInsert = function(delay) {
            setTimeout(function() {
                if (!findProfileFollowerTargetLi()) {
                    if (delay < 3000) tryInsert(delay + 500);
                    return;
                }
                insertFollowerCount();
                startFollowerGuardObserver();
            }, delay);
        };

        if (document.readyState === "complete") {
            tryInsert(800);
        } else {
            window.addEventListener("load", function() { tryInsert(800); }, { once: true });
        }

        // 后台拉取被关注数，拿到后更新并确保元素存在
        var count = await fetchProfileFollowerCount(uid);
        if (count === null) return;
        bgshFollowerGuard.count = count;

        // 更新已有元素的数字
        var existing = document.getElementById("bgshProfileFollowerCount");
        if (existing) {
            var valSpan = existing.querySelector(".xi2");
            if (valSpan) valSpan.textContent = String(count) + " 人";
            existing.title = "被关注数：" + count;
        } else {
            insertFollowerCount();
        }
        // 拉取完成后再补插一次，防止网站脚本在拉取期间清除了元素
        setTimeout(function() { insertFollowerCount(); }, 300);
        setTimeout(function() { insertFollowerCount(); }, 1500);
    }

    function addSafeEventListener(target, eventName, handler, options) {
        if (!target || typeof target.addEventListener !== "function") return;
        target.addEventListener(eventName, function(event) {
            try {
                const result = handler(event);
                if (result && typeof result.catch === "function") {
                    result.catch(function(error) { errorLog(error); showToast("操作失败，请稍后重试", "error"); });
                }
            } catch (error) { errorLog(error); showToast("操作失败，请稍后重试", "error"); }
        }, options);
    }
    // #endregion

    // #region 帖子标题样式 (保持原样)
    function stylePosts(settings) {
        const style = document.createElement("style");
        style.id = "customTitleStyle";
        style.textContent = `
            .s.xst {
                font-size: ${settings.titleStyleSize}px;
                font-weight: ${settings.titleStyleWeight};
                font-family: 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei New', 'STHeiti Light', sans-serif;
            }
        `;
        document.head.appendChild(style);
    }

    function undoStylePosts() {
        const styleElement = document.getElementById("customTitleStyle");
        if (styleElement) styleElement.remove();
    }

    let largeResourceHighlightThreshold = 50;
    let largeResourceHighlightColor = "#EE1B2E";
    let largeResourceHighlightObserver = null;
    let largeResourceHighlightTimer = null;

    function extractLargestResourceSizeGb(titleText) {
        var text = String(titleText || "");
        var regex = /(\d+(?:\.\d+)?)\s*(?:G(?:B|iB)?|Ｇ(?:Ｂ)?)(?![A-Za-z])/gi;
        var largest = 0;
        var match;
        while ((match = regex.exec(text)) !== null) {
            largest = Math.max(largest, parseFloat(match[1]) || 0);
        }
        return largest;
    }

    function applyLargeResourceTitleHighlights(root) {
        var scope = root && root.querySelectorAll ? root : document;
        var links = [];
        if (scope.matches && scope.matches("a.s.xst, a.xst[href*='thread'], a[href*='/thread-']")) {
            links.push(scope);
        }
        scope.querySelectorAll(
            "a.s.xst, a.xst[href*='thread'], " +
            ".threadlist a[href*='/thread-'], .searchresult a[href*='/thread-']"
        ).forEach(function(link) { links.push(link); });

        Array.from(new Set(links)).forEach(function(link) {
            if (link.closest(".bgsh-toolbar, .bgsh-dialog, #settingsUIContainer")) return;
            var sizeGb = extractLargestResourceSizeGb(link.textContent);
            var highlighted = sizeGb > largeResourceHighlightThreshold;
            link.classList.toggle("bgsh-large-resource-title", highlighted);
            if (highlighted) {
                if (!link.hasAttribute("data-bgsh-large-resource-styled")) {
                    link.dataset.bgshOriginalInlineColor = link.style.getPropertyValue("color");
                    link.dataset.bgshOriginalInlineColorPriority = link.style.getPropertyPriority("color");
                    link.dataset.bgshOriginalInlineWeight = link.style.getPropertyValue("font-weight");
                    link.dataset.bgshOriginalInlineWeightPriority = link.style.getPropertyPriority("font-weight");
                    link.setAttribute("data-bgsh-large-resource-styled", "1");
                }
                link.style.setProperty("color", largeResourceHighlightColor, "important");
                link.style.setProperty("font-weight", "bold", "important");
                link.dataset.bgshResourceSizeGb = String(sizeGb);
                link.title = (link.getAttribute("title") || "").replace(/\s*\|\s*ROG高亮：[^|]+$/u, "") +
                    " | ROG高亮：" + sizeGb + "G > " + largeResourceHighlightThreshold + "G";
            } else {
                if (link.hasAttribute("data-bgsh-large-resource-styled")) {
                    var originalColor = link.dataset.bgshOriginalInlineColor || "";
                    var originalColorPriority = link.dataset.bgshOriginalInlineColorPriority || "";
                    var originalWeight = link.dataset.bgshOriginalInlineWeight || "";
                    var originalWeightPriority = link.dataset.bgshOriginalInlineWeightPriority || "";
                    if (originalColor) link.style.setProperty("color", originalColor, originalColorPriority);
                    else link.style.removeProperty("color");
                    if (originalWeight) link.style.setProperty("font-weight", originalWeight, originalWeightPriority);
                    else link.style.removeProperty("font-weight");
                    delete link.dataset.bgshOriginalInlineColor;
                    delete link.dataset.bgshOriginalInlineColorPriority;
                    delete link.dataset.bgshOriginalInlineWeight;
                    delete link.dataset.bgshOriginalInlineWeightPriority;
                    link.removeAttribute("data-bgsh-large-resource-styled");
                }
                delete link.dataset.bgshResourceSizeGb;
                if (link.title) link.title = link.title.replace(/\s*\|\s*ROG高亮：[^|]+$/u, "");
            }
        });
    }

    function setupLargeResourceTitleHighlights(settings) {
        largeResourceHighlightThreshold = Math.max(1, Math.min(500,
            parseInt(settings && settings.largeResourceThresholdGb, 10) || 50));
        applyLargeResourceTitleHighlights(document);
        if (largeResourceHighlightObserver || !document.body) return;
        largeResourceHighlightObserver = new MutationObserver(function(mutations) {
            if (!mutations.some(function(mutation) { return mutation.addedNodes.length > 0; })) return;
            clearTimeout(largeResourceHighlightTimer);
            largeResourceHighlightTimer = setTimeout(function() {
                applyLargeResourceTitleHighlights(document);
            }, 100);
        });
        largeResourceHighlightObserver.observe(document.body, { childList: true, subtree: true });
    }
    // #endregion

    // #region 热度值显示
    const HEAT_BADGE_CLASS = "bgsh-heat-badge";
    const HOT_TITLE_CLASS = "bgsh-hot-title";
    const HOT_TITLE_THRESHOLD = 1000;      // 热度超过该值时标题加粗
    let heatBadgeObserver = null;
    let heatBadgeTimer = null;

    // 徽标外观由 .bgsh-heat-badge 样式类统一控制（见 addStyles）
    function styleHeatBadge(badge) {
        badge.classList.add(HEAT_BADGE_CLASS);
    }

    // 热度标识节点：98T 实际使用 span.theatlevel（title 内含热度原文），另兼容图片形态
    const HEAT_NODE_SELECTOR = 'span.theatlevel[title], .theatlevel[title], img[alt="heatlevel"], img[src*="heatlevel"], img[alt="firelevel"]';

    function findHeatLevelNodes(root) {
        return Array.from((root || document).querySelectorAll(HEAT_NODE_SELECTOR));
    }

    // 从热度标识节点定位同一行的主题标题链接
    function findTitleLinkFromHeatNode(node) {
        var inlineLink = node.closest("a.s.xst, a.xst");
        if (inlineLink) return inlineLink;
        var row = node.closest("th.common, tbody, tr, li, .bm_c, h3");
        if (!row) return null;
        return row.querySelector("a.s.xst, a.xst") ||
               row.querySelector("a[href*='viewthread'], a[href*='thread-'], a[href*='tid=']");
    }

    function isHotHeatText(heatText) {
        var matched = String(heatText || "").match(/\d+/);
        if (!matched) return false;
        return parseInt(matched[0], 10) > HOT_TITLE_THRESHOLD;
    }

    // 热度超标时高亮标题，样式与「超大合集 大体积标题」完全一致（CSS 类 + 行内 color/font-weight 双保险）
    function applyHotTitleStyle(node, heatText) {
        var titleLink = findTitleLinkFromHeatNode(node);
        if (!titleLink) return;

        if (isHotHeatText(heatText)) {
            titleLink.classList.add(HOT_TITLE_CLASS);
            if (titleLink.dataset.bgshHotStyled === undefined) {
                titleLink.dataset.bgshHotOriginColor = titleLink.style.getPropertyValue("color");
                titleLink.dataset.bgshHotOriginColorPriority =
                    titleLink.style.getPropertyPriority("color");
                titleLink.dataset.bgshHotOriginWeight = titleLink.style.getPropertyValue("font-weight");
                titleLink.dataset.bgshHotOriginWeightPriority =
                    titleLink.style.getPropertyPriority("font-weight");
                titleLink.dataset.bgshHotStyled = "1";
            }
            titleLink.style.setProperty("color", largeResourceHighlightColor, "important");
            titleLink.style.setProperty("font-weight", "bold", "important");
        } else {
            restoreHotTitleStyle(titleLink);
        }
    }

    // 还原标题的原颜色与字重（脚本未改过则不做处理）
    function restoreHotTitleStyle(titleLink) {
        if (!titleLink || titleLink.dataset.bgshHotStyled === undefined) return;
        var originColor = titleLink.dataset.bgshHotOriginColor || "";
        var originColorPriority = titleLink.dataset.bgshHotOriginColorPriority || "";
        var originWeight = titleLink.dataset.bgshHotOriginWeight || "";
        var originPriority = titleLink.dataset.bgshHotOriginWeightPriority || "";
        if (originColor) titleLink.style.setProperty("color", originColor, originColorPriority);
        else titleLink.style.removeProperty("color");
        if (originWeight) titleLink.style.setProperty("font-weight", originWeight, originPriority);
        else titleLink.style.removeProperty("font-weight");
        delete titleLink.dataset.bgshHotOriginColor;
        delete titleLink.dataset.bgshHotOriginColorPriority;
        delete titleLink.dataset.bgshHotOriginWeight;
        delete titleLink.dataset.bgshHotOriginWeightPriority;
        delete titleLink.dataset.bgshHotStyled;
        titleLink.classList.remove(HOT_TITLE_CLASS);
    }

    // 就地改造热度标识节点：行内显示，文本直接取 title 原文，样式参照「全站显示已售人数」
    function applyHeatLevelBadges(root) {
        findHeatLevelNodes(root).forEach(function(node) {
            var heatText = node.getAttribute("title") || "";
            if (!heatText) { node.dataset.bgshHeatDone = "1"; return; }

            // 已处理过：仅刷新标题加粗，避免重复插入徽标
            if (node.dataset.bgshHeatDone === "1") {
                applyHotTitleStyle(node, heatText);
                return;
            }

            // 图片形态：保留原图，改为在标题链接后追加行内徽标
            if (node.tagName === "IMG") {
                var link = findTitleLinkFromHeatNode(node);
                if (!link || !link.parentNode) return;
                var imgBadge = document.createElement("span");
                imgBadge.textContent = heatText;
                imgBadge.title = heatText;
                styleHeatBadge(imgBadge);
                link.insertAdjacentElement("afterend", imgBadge);
                node.dataset.bgshHeatDone = "1";
                applyHotTitleStyle(node, heatText);
                return;
            }

            // 文本节点（span.theatlevel）：原地改造，避免与原生「火..」重复显示
            if (!node.dataset.bgshHeatOriginText) {
                node.dataset.bgshHeatOriginText = node.textContent;
                node.dataset.bgshHeatOriginStyle = node.style.cssText || "";
            }
            node.textContent = heatText;
            node.title = heatText;
            styleHeatBadge(node);
            node.dataset.bgshHeatDone = "1";
            applyHotTitleStyle(node, heatText);
        });
    }

    function removeHeatLevelBadges() {
        // 还原标题加粗
        document.querySelectorAll("." + HOT_TITLE_CLASS).forEach(function(link) {
            restoreHotTitleStyle(link);
        });
        document.querySelectorAll("." + HEAT_BADGE_CLASS).forEach(function(node) {
            delete node.dataset.bgshHeatDone;
            node.classList.remove(HEAT_BADGE_CLASS);
            if (node.dataset.bgshHeatOriginText === undefined) {   // 图片形态追加出的独立徽标
                node.remove();
                return;
            }
            // 文本节点：还原原始文本与行内样式
            node.textContent = node.dataset.bgshHeatOriginText;
            node.style.cssText = node.dataset.bgshHeatOriginStyle || "";
            delete node.dataset.bgshHeatOriginText;
            delete node.dataset.bgshHeatOriginStyle;
        });
    }

    function setupHeatLevelBadges(settings) {
        if (!(settings && settings.showHeatLevelBadge)) {
            removeHeatLevelBadges();
            return;
        }
        applyHeatLevelBadges(document);
        if (heatBadgeObserver || !document.body) return;
        heatBadgeObserver = new MutationObserver(function(mutations) {
            if (!mutations.some(function(mutation) { return mutation.addedNodes.length > 0; })) return;
            clearTimeout(heatBadgeTimer);
            heatBadgeTimer = setTimeout(function() {
                applyHeatLevelBadges(document);
            }, 100);
        });
        heatBadgeObserver.observe(document.body, { childList: true, subtree: true });
    }
    // #endregion

    // #region 用户屏蔽 (保持原样)
    function blockContentByUsers(settings) {
        const { blockedUsers, displayBlockedTips } = settings;
        blockedUsers.forEach((userID) => {
            const actions = [
                {
                    xpath: `//table//tr[1]/td[2]//cite/a[text()="${userID}"]/ancestor::tbody[1]`,
                    message: `<tr><td class='icn'><img src='static/image/common/folder_common.gif' /></td>
                        <th class='common'><b>已屏蔽主题 <font color=grey></th>
                        <td class='by'><cite><font color=grey>${userID}</font></cite></td>
                        <td class='num'></td><td class='by'></td></tr>`
                },
                {
                    xpath: `//ul/li[p[3]/span[2]/a[text()='${userID}']]`,
                    message: `<li class="pbw"><p><span>已屏蔽"${userID}"</span></p></li>`
                }
            ];

            actions.forEach(action => {
                const elements = document.evaluate(action.xpath, document, null,
                    XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE, null);
                for (let i = 0; i < elements.snapshotLength; i++) {
                    if (displayBlockedTips) {
                        elements.snapshotItem(i).innerHTML = action.message;
                    } else {
                        elements.snapshotItem(i).style.display = "none";
                    }
                }
            });
        });
    }
    // #endregion

    // #region 收藏夹管理 - 完整系统

    // ===== 收藏夹存储 =====
    let currentUid = null;
    let favKeys = null;
    let favCache = {};
    let folders = ["/"];
    let currentFolder = "ALL";
    let currentSort = "favid";
    let isSidebarCollapsed = false;
    let isAutoPreview = false;
    let previewCount = 4;
    let poolSize = 5;
    let isToolboxHidden = false;
    let lastFolder = "/";
    let activeFavoriteExportFavid = "";
    const PAGE_SIZE = 100;
    let renderLimit = PAGE_SIZE;
    let needsPageReset = true;

    function isFavoritePageURL(urlValue) {
        try {
            const url = new URL(urlValue || location.href, location.href);
            return /\/home\.php$/i.test(url.pathname) &&
                url.searchParams.get("mod") === "space" &&
                url.searchParams.get("do") === "favorite";
        } catch (error) {
            return /home\.php/i.test(urlValue || location.href) &&
                /[?&]do=favorite(?:&|#|$)/i.test(urlValue || location.href);
        }
    }

    function getUid() {
        const cachedUid = GM_getValue("bgsh_uid", null);
        let uid = null;
        if (typeof window.discuz_uid !== "undefined" && window.discuz_uid && String(window.discuz_uid) !== "0") {
            uid = String(window.discuz_uid);
            if (uid !== cachedUid) GM_setValue("bgsh_uid", uid);
            return uid;
        }
        const userLink = qs(".vwmy a") || qs(".userinfo a[href*='uid=']") || qs("#um a[href*='uid=']") || qs("a[href*='space-uid-']");
        if (userLink) {
            try {
                const url = new URL(userLink.href, location.href);
                uid = url.searchParams.get("uid");
            } catch {
                const match = userLink.href.match(/[?&]uid=(\d+)/);
                uid = match ? match[1] : null;
            }
            if (!uid) { const m = userLink.href.match(/space-uid-(\d+)/); uid = m ? m[1] : null; }
            if (uid) { GM_setValue("bgsh_uid", uid); return uid; }
        }
        const urlUid = new URL(location.href).searchParams.get("uid");
        if (urlUid) { GM_setValue("bgsh_uid", urlUid); return urlUid; }
        return cachedUid ? String(cachedUid) : null;
    }

    function initFavoriteStorage() {
        currentUid = getUid();
        if (!currentUid) { console.log("[98T] initFavoriteStorage: getUid failed"); return false; }
        favKeys = {
            favs: "bgsh_favs_" + currentUid,
            folders: "bgsh_folders_" + currentUid,
            sort: "bgsh_sort_" + currentUid,
            sidebar: "bgsh_sidebar_" + currentUid,
            autoPreview: "bgsh_auto_preview_" + currentUid,
            previewCount: "bgsh_preview_count_" + currentUid,
            poolSize: "bgsh_pool_size_" + currentUid,
            toolbox: "bgsh_toolbox_" + currentUid,
            lastFolder: "bgsh_last_folder_" + currentUid
        };
        const storedFavs = getJSONValue(favKeys.favs, {});
        const storedFolders = getJSONValue(favKeys.folders, ["/"]);
        favCache = storedFavs && typeof storedFavs === "object" && !Array.isArray(storedFavs) ? storedFavs : {};
        folders = Array.isArray(storedFolders) ? storedFolders.map(function(f) { return String(f); }).filter(Boolean) : ["/"];
        if (!folders.includes("/")) folders.unshift("/");
        currentSort = String(GM_getValue(favKeys.sort, "favid"));
        if (!["favid", "tid", "updates"].includes(currentSort)) currentSort = "favid";
        isSidebarCollapsed = GM_getValue(favKeys.sidebar, false) === true;
        // 收藏夹与“设置 → 显示 → 图片预览”共用唯一开关，不再各自保存状态。
        isAutoPreview = getSettings().displayThreadImages === true;
        GM_setValue(favKeys.autoPreview, isAutoPreview);
        var globalPreviewCount = getSettings().threadPreviewCount || 3;
        previewCount = clampNumber(GM_getValue(favKeys.previewCount, globalPreviewCount), 1, 20, globalPreviewCount);
        poolSize = clampNumber(GM_getValue(favKeys.poolSize, 5), 1, 20, 5);
        isToolboxHidden = GM_getValue(favKeys.toolbox, false) === true;
        lastFolder = String(GM_getValue(favKeys.lastFolder, "/"));
        if (!folders.includes(lastFolder)) { lastFolder = "/"; GM_setValue(favKeys.lastFolder, "/"); }
        var changed = false;
        for (var k in favCache) {
            if (!favCache.hasOwnProperty(k)) continue;
            var data = favCache[k];
            if (!data || typeof data !== "object") continue;
            if (!data.folder || !folders.includes(data.folder)) { data.folder = "/"; changed = true; }
            if (data.url) { var norm = normalizeURL(data.url); if (norm && norm !== data.url) { data.url = norm; changed = true; } }
        }
        if (changed) saveFavoriteData();
        return true;
    }

    function loadFavoriteData() {
        if (!favKeys) return;
        var data = getJSONValue(favKeys.favs, {});
        favCache = data && typeof data === "object" && !Array.isArray(data) ? data : {};
        var savedFolders = getJSONValue(favKeys.folders, ["/"]);
        folders = Array.isArray(savedFolders) ? savedFolders : ["/"];
        if (!folders.includes("/")) folders.unshift("/");
    }

    function saveFavoriteData() {
        if (!favKeys) return;
        setJSONValue(favKeys.favs, favCache);
        setJSONValue(favKeys.folders, folders);
        markLocalBackupModified();
    }

    function formatFolderName(folder) {
        if (folder === "ALL") return "全部记录";
        if (folder === "/") return "未分类";
        return String(folder).replace(/^\/+/, "");
    }

    function normalizeFolderName(folder) {
        var name = String(folder || "").trim();
        if (!name) return "/";
        if (!name.startsWith("/")) name = "/" + name;
        return name.replace(/\s+/g, " ");
    }

    function getFavoriteTid(data) {
        if (!data) return "";
        return String(data.tid || extractTid(data.url) || "");
    }

    function getFavoriteTitle(data) {
        return String(data ? (data.title || data.subject || "无标题") : "无标题").trim();
    }

    function getFavoriteAuthor(data) {
        return String(data ? (data.author || "") : "").trim();
    }

    function isFavoriteProcessed(data) { return Boolean(data ? data.processed : false); }

    function getFavoriteEntries() {
        return Object.keys(favCache)
            .filter(function(k) { return favCache[k] && typeof favCache[k] === "object"; })
            .map(function(k) { return [k, favCache[k]]; });
    }

    // ===== 收藏请求 =====
    async function executeDeleteRequest(favid) {
        var formhash = getFormHash();
        if (!favid || !formhash) { showToast("缺少取消收藏参数", "error"); return false; }
        var params = new URLSearchParams({ mod: "spacecp", ac: "favorite", op: "delete", favid: String(favid), type: "all", inajax: "1" });
        var body = new URLSearchParams({ deletesubmit: "true", formhash: formhash, handlekey: "a_delete_" + favid });
        try {
            var text = await fetchText("/home.php?" + params.toString(), { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "X-Requested-With": "XMLHttpRequest" }, body: body.toString() }, 10000);
            return text.includes("操作成功") || text.includes("删除成功");
        } catch (error) { errorLog("取消收藏失败:", error); return false; }
    }

    function extractFavoriteId(text) {
        if (!text) return "";
        var patterns = [/\['favid'\]\s*:\s*['"]?(\d+)/i, /favid[=\s"':]+(\d+)/i, /favorite_(\d+)/i];
        for (var i = 0; i < patterns.length; i++) {
            var match = String(text).match(patterns[i]);
            if (match) return match[1];
        }
        return "";
    }

    async function requestFavorite(requestURL, tid, folder, title) {
        var source = safeURL(requestURL, "");
        if (!source) { showToast("收藏链接无效", "error"); return false; }
        try {
            var separator = source.includes("?") ? "&" : "?";
            var text = await fetchText(source + separator + "infloat=yes&handlekey=k_favorite&inajax=1", {}, 10000);
            if (text.includes("已收藏") || text.includes("抱歉，您已收藏")) { showToast("抱歉，您已收藏，请勿重复收藏", "warning"); return false; }
            if (!text.includes("成功") && !text.includes("收藏成功")) { showToast("收藏失败，服务器返回异常", "error"); return false; }
            var favid = extractFavoriteId(text);
            if (!favid) { showToast("收藏成功，但未获取到收藏编号", "warning"); return true; }
            var safeFolder = folders.includes(folder) ? folder : "/";
            favCache[favid] = { tid: String(tid || ""), title: title || qs("#thread_subject")?.textContent?.trim() || document.title || "无标题", url: normalizeURL("/forum.php?mod=viewthread&tid=" + encodeURIComponent(tid)), folder: safeFolder, processed: false, author: "" };
            lastFolder = safeFolder;
            GM_setValue(favKeys.lastFolder, lastFolder);
            saveFavoriteData();
            showToast("信息收藏成功", "success");
            return true;
        } catch (error) { errorLog("收藏请求失败:", error); showToast("网络请求异常，收藏失败", "error"); return false; }
    }

    // ===== 收藏目录弹窗 =====
    function createFavoriteModal(title) {
        if (title === undefined) title = "🌟 收藏至目录";
        var overlay = createElement("div", { className: "bgsh-dialog-overlay" });
        var dialog = createElement("div", { className: "bgsh-dialog" });
        dialog.style.width = "360px";
        dialog.style.maxHeight = "none";
        var header = createElement("div", { className: "bgsh-dialog-header" });
        var heading = createElement("div", { className: "bgsh-dialog-title", text: title });
        var closeButton = createElement("button", { className: "bgsh-dialog-close", text: "×", id: "bgshFavModalClose" });
        header.append(heading, closeButton);
        var body = createElement("div", { className: "bgsh-dialog-body" });
        var select = createElement("select", { id: "bgshFavFolderSelect" });
        Object.assign(select.style, { width: "100%", marginBottom: "12px", padding: "8px", borderRadius: "8px", border: "1px solid #ccc" });
        var folderOptions = [{ value: "/", label: "📦 未分类" }];
        folders.filter(function(f) { return f !== "/"; }).forEach(function(f) { folderOptions.push({ value: f, label: "📁 " + formatFolderName(f) }); });
        for (var i = 0; i < folderOptions.length; i++) {
            var opt = folderOptions[i];
            var element = createElement("option", { text: opt.label, attrs: { value: opt.value } });
            element.selected = opt.value === lastFolder;
            select.appendChild(element);
        }
        var input = createElement("input", { id: "bgshNewFolderInput", attrs: { type: "text", placeholder: "输入新目录名（可选）", autocomplete: "off" } });
        Object.assign(input.style, { boxSizing: "border-box", width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ccc" });
        body.append(select, input);
        var footer = createElement("div", { className: "bgsh-dialog-footer" });
        var cancelButton = createElement("button", { className: "bgsh-customBtn", text: "取消", id: "bgshFavModalCancel" });
        cancelButton.style.width = "auto"; cancelButton.style.background = "rgba(0,0,0,.06)"; cancelButton.style.color = "#666";
        var confirmButton = createElement("button", { className: "bgsh-customBtn", text: "确认收藏", id: "bgshFavModalConfirm" });
        confirmButton.style.width = "auto";
        footer.append(cancelButton, confirmButton);
        dialog.append(header, body, footer);
        overlay.appendChild(dialog);
        overlay._elements = { select: select, input: input, closeButton: closeButton, cancelButton: cancelButton, confirmButton: confirmButton };
        return overlay;
    }

    function showFavModal(requestURL, tid, onSuccess, customTitle) {
        if (!favKeys) { showToast("无法识别当前用户", "error"); return; }
        var old = qs("#bgshFavoriteModal");
        if (old) old.remove();
        var overlay = createFavoriteModal(customTitle ? "🌟 收藏至目录" : undefined);
        overlay.id = "bgshFavoriteModal";
        document.body.appendChild(overlay);
        var _e = overlay._elements;
        var close = function() { overlay.remove(); };
        var confirm = async function() {
            var folder = _e.input.value.trim();
            if (folder) {
                folder = normalizeFolderName(folder);
                if (!folders.includes(folder)) { folders.push(folder); setJSONValue(favKeys.folders, folders); }
            } else { folder = _e.select.value || "/"; }
            _e.confirmButton.disabled = true;
            _e.confirmButton.textContent = "请求中...";
            var success = await requestFavorite(requestURL, tid, folder, customTitle || "");
            if (success && typeof onSuccess === "function") onSuccess();
            close();
        };
        addSafeEventListener(_e.closeButton, "click", close);
        addSafeEventListener(_e.cancelButton, "click", close);
        addSafeEventListener(_e.confirmButton, "click", confirm);
        addSafeEventListener(overlay, "click", function(event) { if (event.target === overlay) close(); });
        addSafeEventListener(_e.input, "keydown", function(event) {
            if (event.key === "Enter") { event.preventDefault(); confirm(); }
            if (event.key === "Escape") { close(); }
        });
        _e.input.focus();
    }

    // 新版 star - 显示收藏弹窗
    async function star(onSuccess) {
        var tid = extractTid(location.href);
        var formhash = getFormHash();
        if (!tid || !formhash) { showToast("无法获取收藏参数", "error"); return; }
        var params = new URLSearchParams({ mod: "spacecp", ac: "favorite", type: "thread", id: tid, formhash: formhash });
        showFavModal("/home.php?" + params.toString(), tid, onSuccess || renderThreadFavoriteState);
    }

    // ===== 帖子页收藏增强 =====
    function getCurrentThreadFavorite() {
        var tid = extractTid(location.href);
        if (!tid) return null;
        var entries = getFavoriteEntries();
        for (var i = 0; i < entries.length; i++) {
            if (getFavoriteTid(entries[i][1]) === String(tid)) return entries[i];
        }
        return null;
    }

    function removeThreadFavoriteUI() {
        qsa("#bgshThreadUnfavorite, #bgshThreadFavoriteFloat").forEach(function(el) { el.remove(); });
    }

    function renderThreadFavoriteState() {
        var favoriteButton = qs("#k_favorite");
        if (!favKeys) return;
        removeThreadFavoriteUI();
        var current = getCurrentThreadFavorite();
        if (favoriteButton) favoriteButton.style.display = "none";

        var toolbarButton = qs("#quickStarButton");
        if (!toolbarButton) return;
        if (current) {
            var folder = formatFolderName(current[1].folder);
            toolbarButton.textContent = "⭐ 已收藏";
            toolbarButton.title = "已收藏至：" + folder + "；点击取消收藏";
            toolbarButton.dataset.favorited = "1";
        } else {
            toolbarButton.textContent = "☆ 收藏主题";
            toolbarButton.title = "收藏当前主题至指定目录";
            toolbarButton.dataset.favorited = "0";
        }
    }

    function initThreadFavorite() {
        if (!favKeys || !isPageType("post")) return;
        if (!qs("#k_favorite")) return;
        loadFavoriteData();
        renderThreadFavoriteState();
        if (typeof GM_addValueChangeListener === "function" && !BGSH.initialized.has("threadFavoriteListener")) {
            BGSH.initialized.add("threadFavoriteListener");
            var listenerID = GM_addValueChangeListener(favKeys.favs, function(key, oldValue, newValue, remote) {
                if (!remote) return;
                favCache = newValue && typeof newValue === "object" ? newValue : {};
                renderThreadFavoriteState();
            });
            BGSH.listeners.add(function() { if (typeof GM_removeValueChangeListener === "function") GM_removeValueChangeListener(listenerID); });
        }
    }

    // ===== 主题列表快捷收藏 =====
    function getSearchThreadItems() {
        var selectors = [
            "#threadlisttableid a.xst",
            "#threadlist a.xst",
            ".tl a.xst",
            ".searchresult h3.xs3 a",
            "ul.searchresult li.pbw h3 a",
            "#delform a.xst",
            ".threadlist a.xst",
            ".slst a.xst"
        ];
        return Array.from(new Set(qsa(selectors.join(", "))));
    }

    function getThreadItemData(item) {
        if (!item) return null;
        var link = item.tagName === "A"
            ? item
            : qs("h3.xs3 a", item) || qs("a.xst", item) || qs("a[href*='thread-']", item) || qs("a[href*='tid=']", item);
        if (!link) return null;
        var tid = extractTid(link.href);
        if (!tid) return null;
        return { item: item, link: link, tid: tid, title: link.textContent.trim() };
    }

    function renderSearchFavoriteButtons() {
        if (!favKeys || !GM_getValue("showQuickStar", true)) return;
        if (isPageType("post") || isPageType("favorite") || isPageType("newThread")) return;
        loadFavoriteData();
        var formhash = getFormHash();
        var items = getSearchThreadItems();
        for (var i = 0; i < items.length; i++) {
            (function(item) {
                var data = getThreadItemData(item);
                if (!data) return;
                var host = data.link.parentElement;
                if (!host) return;
                var old = qs(".bgsh-list-favorite, .bgsh-search-favorite", host);
                if (old) old.remove();
                var entries = getFavoriteEntries();
                var current = null;
                for (var j = 0; j < entries.length; j++) {
                    if (getFavoriteTid(entries[j][1]) === data.tid) { current = entries[j]; break; }
                }
                var button = createElement("button", { className: "bgsh-list-favorite", text: current ? "★" : "☆", title: current ? "已收藏，点击取消" : "快速收藏主题", attrs: { type: "button", "data-tid": data.tid } });
                Object.assign(button.style, { marginRight: "5px", padding: "0 2px", border: "0", background: "transparent", color: current ? "#ff6600" : "#aaa", cursor: "pointer", fontSize: "17px", lineHeight: "1", verticalAlign: "middle" });
                if (current) {
                    (function(favid) {
                        addSafeEventListener(button, "click", async function(event) {
                            event.preventDefault(); event.stopPropagation();
                            button.textContent = "⏳";
                            if (await executeDeleteRequest(favid)) { delete favCache[favid]; saveFavoriteData(); showToast("已取消收藏", "success"); renderSearchFavoriteButtons(); }
                            else { showToast("取消失败", "error"); renderSearchFavoriteButtons(); }
                        });
                    })(current[0]);
                } else {
                    addSafeEventListener(button, "click", function(event) {
                        event.preventDefault(); event.stopPropagation();
                        var requestURL = formhash ? "/home.php?mod=spacecp&ac=favorite&type=thread&id=" + encodeURIComponent(data.tid) + "&formhash=" + encodeURIComponent(formhash) : "/home.php?mod=spacecp&ac=favorite&type=thread&id=" + encodeURIComponent(data.tid);
                        showFavModal(requestURL, data.tid, renderSearchFavoriteButtons, data.title);
                    });
                }
                host.insertBefore(button, data.link);
            })(items[i]);
        }
    }

    function initSearchFavorite() {
        if (!favKeys || !GM_getValue("showQuickStar", true)) return;
        if (isPageType("post") || isPageType("favorite") || isPageType("newThread")) return;
        renderSearchFavoriteButtons();
        if (BGSH.initialized.has("listFavoriteObserver")) return;
        BGSH.initialized.add("listFavoriteObserver");
        var root = qs("#threadlist") || qs(".searchresult") || qs("#delform") || document.body;
        var run = debounce(renderSearchFavoriteButtons, 250);
        var observer = new MutationObserver(function(mutations) {
            for (var m = 0; m < mutations.length; m++) {
                if (mutations[m].addedNodes.length > 0) { run(); break; }
            }
        });
        observer.observe(root, { childList: true, subtree: true });
        BGSH.listeners.add(function() { observer.disconnect(); });
    }

    // ===== 收藏夹同步与作者提取 =====
    function extractAuthorFromFavoriteItem(item) {
        var selectors = ["a[href*='uid=']", "a[href*='username=']", ".author a", ".by a", ".mg_i em a", "em a"];
        var ignored = new Set(["删除", "编辑", "管理", "取消", "收藏", "移入", "移至", "移出"]);
        for (var s = 0; s < selectors.length; s++) {
            var el = qs(selectors[s], item);
            var text = el ? el.textContent.trim() : "";
            if (text && text.length < 40 && !ignored.has(text)) return text;
        }
        var match = (item.textContent || "").match(/作者\s*[：:]\s*([^-\s【】]+)/i);
        return match ? match[1] : "";
    }

    function extractFavoriteItems(doc) {
        var result = [];
        qsa("#favorite_ul li, #delform li, .favorite li, [id^='favorite_']", doc).forEach(function(item) {
            var link = qs("a[target='_blank'][href*='thread'], a[href*='thread-'], a[href*='tid='], a[href*='viewthread']", item);
            if (!link) return;
            var checkbox = qs("input[type='checkbox']", item);
            var tid = (checkbox && checkbox.getAttribute("vid")) || extractTid(link.href) || "";
            var favid = checkbox && (checkbox.value || checkbox.getAttribute("data-favid"));
            if (favid && !/^\d+$/.test(String(favid))) favid = "";
            if (!favid) {
                var source = (item.id || "") + " " + (item.innerHTML || "");
                var favMatch = source.match(/(?:favorite_|favid[=:\"']+)(\d+)/i);
                favid = favMatch ? favMatch[1] : "";
            }
            // 某些模板不输出收藏 ID，仍以主题 ID 建立稳定的本地记录。
            if (!favid && tid) favid = "tid:" + tid;
            if (!favid) return;
            result.push({ favid: String(favid), tid: tid, title: link.textContent.trim(), url: normalizeURL(link.href), author: extractAuthorFromFavoriteItem(item) });
        });
        return result;
    }

    async function syncFavoritePages(pages, onProgress) {
        if (!currentUid || !favKeys) throw new Error("无法识别当前用户");
        loadFavoriteData();
        var added = 0, updated = 0, completed = 0, total = pages.length;
        var pageQueue = pages.slice();
        var worker = async function() {
            while (pageQueue.length > 0) {
                var page = pageQueue.shift();
                try {
                    var params = new URLSearchParams({ mod: "space", do: "favorite", view: "me", type: "thread", page: String(page) });
                    var html = await fetchText("/home.php?" + params.toString(), {}, 12000);
                    var doc = new DOMParser().parseFromString(html, "text/html");
                    var items = extractFavoriteItems(doc);
                    for (var ii = 0; ii < items.length; ii++) {
                        var item = items[ii];
                        var old = favCache[item.favid];
                        if (!old) {
                            favCache[item.favid] = { tid: item.tid, title: item.title, url: item.url, folder: "/", processed: false, author: item.author };
                            added++;
                        } else {
                            var changed = false;
                            if (!old.title && item.title) { old.title = item.title; changed = true; }
                            if (!old.url && item.url) { old.url = item.url; changed = true; }
                            if (!old.author && item.author) { old.author = item.author; changed = true; }
                            if (changed) updated++;
                        }
                    }
                } catch(e) {}
                completed++;
                if (typeof onProgress === "function") onProgress(completed, total);
            }
        };
        var currentPool = Math.min(poolSize, total);
        var workers = [];
        for (var w = 0; w < currentPool; w++) workers.push(worker());
        await Promise.all(workers);
        saveFavoriteData();
        return { added: added, updated: updated };
    }

    async function getFavoriteTotalPages(firstDoc) {
        var title = qs(".pg span", firstDoc)?.getAttribute("title") || qs(".pg", firstDoc)?.textContent || "";
        var numbers = title.match(/\d+/g);
        if (!numbers || !numbers.length) return 1;
        return Math.max(1, Number(numbers[numbers.length - 1]));
    }

    async function syncAllFavorites(onProgress) {
        if (!currentUid) throw new Error("无法识别当前用户");
        var firstParams = new URLSearchParams({ mod: "space", do: "favorite", view: "me", type: "thread", page: "1" });
        var firstHTML = await fetchText("/home.php?" + firstParams.toString(), {}, 12000);
        var firstDoc = new DOMParser().parseFromString(firstHTML, "text/html");
        var totalPages = await getFavoriteTotalPages(firstDoc);
        var pageArr = [];
        for (var p = 1; p <= totalPages; p++) pageArr.push(p);
        return syncFavoritePages(pageArr, onProgress);
    }

    function isSuspiciousAuthor(name) {
        if (!name) return false;
        return name.length > 20 || /--|【|】/.test(name);
    }

    async function fillMissingAuthors(onProgress) {
        if (!favKeys) return 0;
        loadFavoriteData();
        var entries = getFavoriteEntries().filter(function(e) {
            var author = getFavoriteAuthor(e[1]);
            return (!author || isSuspiciousAuthor(author)) && e[1].url;
        });
        if (!entries.length) return 0;
        var updated2 = 0, completed = 0, total = entries.length;
        var processEntry = async function(entry) {
            var favid = entry[0], data = entry[1];
            try {
                var url = normalizeURL(data.url);
                if (!url) return false;
                var response = await fetch(url, { credentials: "include" });
                if (!response.ok) return false;
                var html = await response.text();
                var doc = new DOMParser().parseFromString(html, "text/html");
                var author = qs(".pls .authi a.xw1, .pls .authi a", doc)?.textContent?.trim() || "";
                if (author) { favCache[favid].author = author; return true; }
            } catch (error) { debugLog("补齐作者失败:", favid, error); }
            return false;
        };
        var worker = async function() {
            while (entries.length > 0) {
                var entry = entries.shift();
                var result = await processEntry(entry);
                if (result) updated2++;
                completed++;
                if (typeof onProgress === "function") onProgress(completed, total);
            }
        };
        var currentPool = Math.min(poolSize, total);
        var workers = [];
        for (var w = 0; w < currentPool; w++) workers.push(worker());
        await Promise.all(workers);
        saveFavoriteData();
        return updated2;
    }

    function cleanEmptyFolders() {
        var usedFolders = new Set();
        for (var k in favCache) {
            if (!favCache.hasOwnProperty(k)) continue;
            var f = favCache[k].folder;
            if (f && f !== "/") usedFolders.add(f);
        }
        var before = folders.length;
        folders = ["/"].concat(folders.filter(function(f) { return f === "/" || usedFolders.has(f); }).filter(function(f, i, arr) { return arr.indexOf(f) === i; }));
        setJSONValue(favKeys.folders, folders);
        return before - folders.length;
    }

    async function autoCategorizeByAuthor(onProgress) {
        if (!favKeys) return 0;
        loadFavoriteData();
        var allEntries = getFavoriteEntries();
        if (!allEntries.length) return 0;
        var missingAuthorEntries = allEntries.filter(function(e) { return !getFavoriteAuthor(e[1]) && e[1].url; });
        if (missingAuthorEntries.length > 0) {
            if (typeof onProgress === "function") onProgress(0, 1, "正在补全作者信息...");
            await fillMissingAuthors(function(current, total) {
                if (typeof onProgress === "function") onProgress(current, total, "补全作者 " + current + "/" + total);
            });
            loadFavoriteData();
        }
        var entriesWithAuthor = getFavoriteEntries();
        var authorGroups = new Map();
        for (var i2 = 0; i2 < entriesWithAuthor.length; i2++) {
            var _entry = entriesWithAuthor[i2];
            var author = getFavoriteAuthor(_entry[1]);
            if (!author) continue;
            if (!authorGroups.has(author)) authorGroups.set(author, []);
            authorGroups.get(author).push(_entry);
        }
        if (!authorGroups.size) return 0;
        var moved = 0, processed = 0, totalGroups = authorGroups.size;
        for (var _entries2 of authorGroups.entries()) {
            var _author = _entries2[0], items = _entries2[1];
            var authorFolder = normalizeFolderName(_author);
            if (!folders.includes(authorFolder)) folders.push(authorFolder);
            for (var i3 = 0; i3 < items.length; i3++) {
                var __entry = items[i3];
                if (__entry[1].folder !== authorFolder) { favCache[__entry[0]].folder = authorFolder; moved++; }
            }
            processed++;
            if (typeof onProgress === "function") onProgress(processed, totalGroups, "分类: " + _author + " (" + items.length + "条)");
        }
        saveFavoriteData();
        var cleaned = cleanEmptyFolders();
        if (cleaned > 0 && typeof onProgress === "function") onProgress(processed, totalGroups, "已清理 " + cleaned + " 个空文件夹");
        return { moved: moved, cleaned: cleaned };
    }

    // ===== 收藏夹图片预览 =====
    function isUsablePreviewImage(url) {
        if (!url) return false;
        var source = safeURL(url, "");
        if (!source) return false;
        try { if (!/^https?:$/i.test(new URL(source).protocol)) return false; } catch(e) { return false; }
        return !["static/image", "avatar", "smiley", "none.gif", "/common/", "common/loading", "common/logo"]
            .some(function(keyword) { return source.toLowerCase().includes(keyword); });
    }

    function extractImageURLs(root, maxCount) {
        if (maxCount === undefined) maxCount = 3;
        if (!root) return [];
        var result = [];
        var matched = new Set();
        var addSource = function(url) {
            if (!url || matched.has(url)) return;
            var absoluteURL = safeURL(url, "");
            if (absoluteURL && result.indexOf(absoluteURL) === -1) { result.push(absoluteURL); matched.add(url); }
        };
        var addImage = function(image) {
            if (result.length >= maxCount) return;
            var src = image.getAttribute("file") || image.getAttribute("zoomfile") || image.getAttribute("data-src") || image.getAttribute("data-original") || image.getAttribute("src") || image.currentSrc;
            if (!src) return;
            if (!isUsablePreviewImage(src)) return;
            addSource(src);
        };
        qsa("img[file], img[zoomfile], img.zoom", root).forEach(addImage);
        if (result.length < maxCount) {
            qsa("img", root).forEach(function(image) {
                if (result.length >= maxCount) return;
                if (image.hasAttribute("file") || image.hasAttribute("zoomfile")) return;
                addImage(image);
            });
        }
        return result;
    }

    async function fetchFavoritePreview(data) {
        var url = normalizeURL(data ? data.url : null);
        if (!url) return [];
        var tid = getFavoriteTid(data);
        var sharedCache = {};
        try { sharedCache = JSON.parse(GM_getValue('bgsh_preview_cache', '{}')); } catch(e) {}
        if (tid && sharedCache[tid] && Array.isArray(sharedCache[tid].imgs) && sharedCache[tid].imgs.length &&
            ((sharedCache[tid].limit || 3) >= previewCount || sharedCache[tid].imgs.length >= previewCount)) {
            return sharedCache[tid].imgs.slice(0, previewCount);
        }
        try {
            var html = await fetchText(url, {}, 10000);
            var doc = new DOMParser().parseFromString(html, "text/html");
            var urls = extractImageURLs(doc.body || doc, Math.max(previewCount, 12));
            if (tid) {
                sharedCache[tid] = {
                    imgs: urls,
                    ts: Date.now(),
                    limit: Math.max(previewCount, 12)
                };
                GM_setValue('bgsh_preview_cache', JSON.stringify(sharedCache));
            }
            return urls;
        } catch (error) { debugLog("收藏夹图片预览失败:", error); return []; }
    }

    function createFavoritePreview(container, urls) {
        clearElement(container);
        var allUrls = Array.isArray(urls) ? urls : [];
        if (!allUrls.length) { container.dataset.loaded = "1"; return; }
        var columns = getPreviewColumnCount(Math.min(previewCount, allUrls.length));
        Object.assign(container.style, {
            display: "grid",
            gridTemplateColumns: "repeat(" + columns + ", var(--bgsh-effective-preview-size, var(--bgsh-preview-size, 180px)))",
            gridAutoFlow: "row dense",
            justifyContent: "start",
            alignItems: "start",
            gap: "4px",
            width: "100%",
            marginTop: "6px",
            paddingLeft: "28px",
            boxSizing: "border-box"
        });
        var imageEls = [];
        var slotCount = Math.min(previewCount, allUrls.length);
        for (var i = 0; i < slotCount; i++) {
            var img = createElement("img");
            Object.assign(img.style, { display: "block", width: "var(--bgsh-preview-size, 180px)", height: "var(--bgsh-preview-height, 135px)", margin: "0", padding: "0", border: "1px solid #eaeaea", borderRadius: "6px", objectFit: "cover", cursor: "zoom-in", boxSizing: "border-box" });
            container.appendChild(img);
            imageEls.push(img);
        }
        var loaded = 0, urlIdx = 0;
        var done = function() {
            for (var i4 = loaded; i4 < imageEls.length; i4++) imageEls[i4].style.display = "none";
            var cols = getPreviewColumnCount(loaded || 1);
            container.style.gridTemplateColumns = "repeat(" + cols + ", var(--bgsh-effective-preview-size, var(--bgsh-preview-size, 180px)))";
            container.dataset.bgshPreviewColumns = String(cols);
            container.dataset.loaded = "1";
            requestAnimationFrame(function() {
                syncPreviewBoxSize(container, getPreviewSize());
            });
        };
        var loadSlot = function(slot) {
            if (loaded >= previewCount || urlIdx >= allUrls.length) { done(); return; }
            var _url = allUrls[urlIdx++];
            if (!_url) { loadSlot(slot); return; }
            var img = imageEls[slot];
            var settled = false;
            var onLoad = function() { if (settled) return; settled = true; loaded++; loadSlot(slot + 1); };
            var onError = function() { if (settled) return; settled = true; loadSlot(slot); };
            img.addEventListener("load", onLoad);
            img.addEventListener("error", onError);
            (function(url) { img.onclick = function(event) { event.stopPropagation(); window.open(url, '_blank'); }; })(_url);
            img.alt = "";
            img.src = _url;
            if (img.complete) { if (img.naturalWidth > 0) onLoad(); else onError(); }
        };
        loadSlot(0);
    }

    function extractFavoriteReplyState(html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var posts = getPostContainers(doc);
        var latestPid = posts.length ? getPostPid(posts[0]) : "";
        var pids = Array.from(new Set(posts.map(getPostPid).filter(Boolean)));
        var maxFloor = 0;
        doc.querySelectorAll(".pi strong a em, .pi strong em, .pi .floor, [id^='postnum']").forEach(function(node) {
            var match = String(node.textContent || "").match(/(\d+)/);
            if (match) maxFloor = Math.max(maxFloor, parseInt(match[1], 10) || 0);
        });
        var replyCount = maxFloor > 0 ? Math.max(0, maxFloor - 1) : 0;
        if (!replyCount) {
            var pageText = String(doc.body ? doc.body.textContent : "");
            var replyMatch = pageText.match(/回复\s*[:：]\s*(\d+)/);
            if (replyMatch) replyCount = parseInt(replyMatch[1], 10) || 0;
        }
        return { replyCount: replyCount, latestPid: latestPid, pids: pids };
    }

    async function fetchFavoriteReplyState(data) {
        var tid = getFavoriteTid(data);
        if (!tid) throw new Error("缺少主题编号");
        var url = baseURL + "/forum.php?mod=viewthread&tid=" + encodeURIComponent(tid) + "&ordertype=1&page=1";
        var html = await fetchText(url, { cache: "no-store" }, 12000);
        if (/过于?频繁|间隔.*秒|请稍后/i.test(html)) throw new Error("网站限制访问频率");
        return extractFavoriteReplyState(html);
    }

    async function checkFavoriteReplyUpdates(entries, onProgress) {
        var queue = (entries || []).slice();
        var total = queue.length;
        var completed = 0;
        var updated = 0;
        var failed = 0;
        var worker = async function() {
            while (queue.length) {
                var entry = queue.shift();
                var data = entry && entry[1];
                if (!data) continue;
                try {
                    var state = await fetchFavoriteReplyState(data);
                    var previousBaseline = Number(data.replyBaseline);
                    var hasBaseline = data.replyBaseline !== undefined && data.replyBaseline !== null && Number.isFinite(previousBaseline);
                    if (!hasBaseline) {
                        data.replyBaseline = state.replyCount;
                        data.newReplyCount = 0;
                    } else {
                        var countDifference = Math.max(0, state.replyCount - previousBaseline);
                        var previousPids = Array.isArray(data.replySnapshotPids) ? data.replySnapshotPids : [];
                        var newlySeenPids = state.pids.filter(function(pid) { return previousPids.indexOf(pid) === -1; }).length;
                        data.newReplyCount = countDifference > 0
                            ? countDifference
                            : Math.max(0, Number(data.newReplyCount) || 0) + newlySeenPids;
                        if (data.newReplyCount > 0) updated++;
                    }
                    data.latestReplyCount = state.replyCount;
                    data.latestReplyPid = state.latestPid;
                    data.replySnapshotPids = state.pids.slice(0, 50);
                    data.replyCheckedAt = Date.now();
                } catch (error) {
                    failed++;
                    debugLog("检查收藏追更失败", getFavoriteTid(data), error);
                }
                completed++;
                if (typeof onProgress === "function") onProgress(completed, total, updated, failed);
                if (queue.length) await new Promise(function(resolve) { setTimeout(resolve, 180); });
            }
        };
        var workers = [];
        var concurrency = Math.max(1, Math.min(3, poolSize, total));
        for (var i = 0; i < concurrency; i++) workers.push(worker());
        await Promise.all(workers);
        saveFavoriteData();
        return { total: total, updated: updated, failed: failed };
    }

    function markFavoriteReplyUpdatesSeen(data) {
        if (!data) return;
        var latest = Number(data.latestReplyCount);
        if (Number.isFinite(latest)) data.replyBaseline = latest;
        data.newReplyCount = 0;
        saveFavoriteData();
    }

    function findFavoriteThreadPostContent(doc) {
        return doc && doc.querySelector(
            "#postlist [id^='postmessage_'], #postlist .pcb .t_f, " +
            "#postlist .plc .t_f, div[id^='postmessage_'], .pcb .t_f, .plc .t_f"
        );
    }

    function extractStandardEd2kLinks(sourceDocumentOrHtml) {
        var doc = sourceDocumentOrHtml && sourceDocumentOrHtml.nodeType === 9
            ? sourceDocumentOrHtml
            : new DOMParser().parseFromString(String(sourceDocumentOrHtml || ""), "text/html");
        var mainPostContent = findFavoriteThreadPostContent(doc);
        if (!mainPostContent && doc.body) mainPostContent = doc.body;
        if (!mainPostContent) return [];

        var links = [];
        var seen = new Set();

        // 第一步：精准定位帖子正文里带 ed2k 行的代码容器
        var allCodeContainers = mainPostContent.querySelectorAll(
            ".blockcode, .blockcode li, pre, code, textarea, .showhide, .locked, .quote"
        );
        var ed2kContainers = [];
        for (var i = 0; i < allCodeContainers.length; i++) {
            var container = allCodeContainers[i];
            var containerText = container.textContent || container.innerHTML || "";
            if (/ed2k:\/\/\|file\|/i.test(containerText)) {
                ed2kContainers.push(container);
            }
        }

        // 第二步：只从带 ed2k 的代码容器提取；找不到时才回退到正文整体
        var searchTargets = ed2kContainers.length > 0 ? ed2kContainers : [mainPostContent];

        // 兼容：全小写/大写(i标志)、带中英文括号包裹、ed2k标准三段格式
        // 标准格式: ed2k://|file|文件名|大小|哈希|/
        var pattern = /(?:[（(]\s*)?(ed2k:\/\/\|file\|[^<>"'\r\n|]*\|[^<>"'\r\n|]*\|[^<>"'\r\n|]*\|\/)(?:\s*[)）])?/gi;

        searchTargets.forEach(function(target) {
            // 同时读取文本内容和HTML，确保多行链接都能抓到
            var rawParts = [
                target.textContent || "",
                target.innerHTML || ""
            ];
            // 如果是textarea或input，额外读取value
            if (target.value) rawParts.push(target.value);
            // 如果是a标签，额外读取href
            if (target.getAttribute && target.getAttribute("href")) rawParts.push(target.getAttribute("href"));

            rawParts.forEach(function(rawText) {
                // 先解码HTML实体，避免 &amp; &lt; 等破坏链接匹配
                var text = String(rawText || "")
                    .replace(/&amp;/g, "&")
                    .replace(/&lt;/g, "<")
                    .replace(/&gt;/g, ">")
                    .replace(/&quot;/g, '"')
                    .replace(/&#39;/g, "'")
                    .replace(/&nbsp;/g, " ");
                pattern.lastIndex = 0;
                var match;
                while ((match = pattern.exec(text)) !== null) {
                    var link = String(match[1] || match[0]).trim();
                    // 清理链接两端可能残留的括号、空白和HTML标签
                    link = link.replace(/^[（(\s]+|[）)\s]+$/g, "").replace(/<[^>]+>/g, "");
                    var key = link.toLocaleLowerCase();
                    if (!seen.has(key) && /^ed2k:\/\/\|file\|.+\|.+\|.+\|\/$/i.test(link)) {
                        seen.add(key);
                        links.push(link);
                    }
                }
            });
        });
        return links;
    }

    function openFavoriteThreadAndWaitForPost(threadUrl) {
        var openedWindow = window.open(threadUrl, "_blank");
        if (!openedWindow) return Promise.reject(new Error("浏览器阻止了帖子页面弹出"));

        return new Promise(function(resolve, reject) {
            var startedAt = Date.now();
            var contentReadyAt = 0;
            var timer = setInterval(function() {
                if (openedWindow.closed) {
                    clearInterval(timer);
                    reject(new Error("帖子页面已关闭"));
                    return;
                }
                var openedDocument;
                try {
                    openedDocument = openedWindow.document;
                } catch (error) {
                    clearInterval(timer);
                    reject(new Error("帖子页面与当前页面不同域，无法读取正文"));
                    return;
                }

                var postContent = findFavoriteThreadPostContent(openedDocument);
                var pageLoaded = openedDocument.readyState === "complete";
                if (pageLoaded && postContent) {
                    if (!contentReadyAt) contentReadyAt = Date.now();
                    // 直接检测正文中是否已出现 ed2k 链接，出现就立即返回
                    var contentHtml = postContent.innerHTML || postContent.textContent || "";
                    var hasEd2k = /ed2k:\/\/\|file\|/i.test(contentHtml);
                    var codeBlock = postContent.querySelector(
                        ".blockcode, pre, code, a[href^='ed2k:' i], textarea, .showhide, .locked"
                    );
                    // 找到ed2k链接立即返回；有代码块也返回；正文就绪超过3秒也返回（给动态内容足够时间）
                    if (hasEd2k || codeBlock || Date.now() - contentReadyAt >= 3000) {
                        clearInterval(timer);
                        resolve(openedDocument);
                        return;
                    }
                }
                if (Date.now() - startedAt >= 25000) {
                    clearInterval(timer);
                    if (postContent) resolve(openedDocument);
                    else reject(new Error("等待帖子正文加载超时"));
                }
            }, 200);
        });
    }

    function sanitizeFavoriteEd2kFilename(title, tid) {
        var safeTitle = String(title || "")
            .replace(/[\\/:*?"<>|\x00-\x1f]/g, "_")
            .replace(/[.\s]+$/g, "")
            .trim()
            .slice(0, 100);
        return (safeTitle || ("98T-ED2K-" + (tid || "export"))) + ".txt";
    }

    function downloadFavoriteEd2kText(title, tid, links) {
        // 指定格式：第一行标题，下一行开始逐条写入链接。
        var lineTitle = String(title || "").replace(/[\r\n\t]+/g, " ").trim();
        var textContent = [lineTitle].concat(links).join("\r\n") + "\r\n";
        var blob = new Blob(["\uFEFF", textContent], { type: "text/plain;charset=utf-8" });
        var objectUrl = URL.createObjectURL(blob);
        var downloadLink = document.createElement("a");
        var filename = sanitizeFavoriteEd2kFilename(title, tid);
        downloadLink.href = objectUrl;
        downloadLink.download = filename;
        downloadLink.style.display = "none";
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
        setTimeout(function() { URL.revokeObjectURL(objectUrl); }, 1000);
        return filename;
    }

    // 批量导出：多个帖子的标题+链接合并到同一个 TXT
    function downloadFavoriteEd2kBatchText(entries) {
        // entries: [{title: "标题", links: ["ed2k://...", ...]}, ...]
        var lines = [];
        entries.forEach(function(entry, index) {
            if (index > 0) lines.push(""); // 帖子之间空一行分隔
            lines.push(String(entry.title || "").replace(/[\r\n\t]+/g, " ").trim());
            (entry.links || []).forEach(function(link) {
                lines.push(link);
            });
        });
        var textContent = lines.join("\r\n") + "\r\n";
        var blob = new Blob(["\uFEFF", textContent], { type: "text/plain;charset=utf-8" });
        var objectUrl = URL.createObjectURL(blob);
        var downloadLink = document.createElement("a");
        var dateStr = new Date().toISOString().slice(0, 10);
        var filename = "98T-ED2K批量导出-" + dateStr + ".txt";
        downloadLink.href = objectUrl;
        downloadLink.download = filename;
        downloadLink.style.display = "none";
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
        setTimeout(function() { URL.revokeObjectURL(objectUrl); }, 1000);
        return filename;
    }

    async function exportFavoriteLinks(data) {
        if (!data) return { count: 0 };
        // 用勾选行的正确 tid 拼接帖子链接，避免 data.url 有误导致串到其他帖子
        var tid = getFavoriteTid(data);
        var threadUrl = tid
            ? baseURL + "/forum.php?mod=viewthread&tid=" + encodeURIComponent(tid)
            : normalizeURL(data.url);
        if (!threadUrl) {
            showToast("当前收藏条目缺少主题编号", "warning");
            return { count: 0 };
        }

        // 后台 fetch 请求帖子页面 HTML，不跳转、不弹窗
        var htmlText;
        try {
            showToast("正在后台提取链接，请稍候...", "info", 2500);
            htmlText = await fetchText(threadUrl, { cache: "no-store" }, 15000);
        } catch (fetchError) {
            debugLog("提取收藏帖 ED2K 链接失败", tid, fetchError);
            showToast("读取帖子页面失败，请检查网络或登录状态", "error");
            return { count: 0 };
        }

        // 从 HTML 文本中精准定位代码容器，提取 ed2k 链接
        var links = extractStandardEd2kLinks(htmlText);
        if (!links.length) {
            showToast("没有找到有效的 ED2K 下载链接，请确认帖子已解锁且包含资源链接", "warning", 4500);
            return { count: 0 };
        }

        // 拼好内容生成 Blob，触发下载，留在当前收藏列表页
        var title = String(getFavoriteTitle(data) || ("主题 " + tid)).trim();
        var filename = downloadFavoriteEd2kText(title, tid, links);
        return { count: links.length, filename: filename };
    }

    // ===== 收藏夹页面 UI =====
    function createFavoritePageSkeleton() {
        var root = createElement("div", { id: "bgshFavoriteApp" });
        Object.assign(root.style, { display: "flex", width: "100%", height: "750px", overflow: "hidden", border: "1px solid #ddd", borderRadius: "8px", background: "#fff", boxSizing: "border-box" });
        var sidebar = createElement("aside", { id: "bgshFavoriteSidebar" });
        Object.assign(sidebar.style, { display: "flex", width: "230px", flexShrink: "0", flexDirection: "column", borderRight: "1px solid #eee", background: "#f9f9f9", transition: "width .2s" });
        var sidebarTitle = createElement("div", { text: "📁 目录导航" });
        Object.assign(sidebarTitle.style, { padding: "15px", borderBottom: "1px solid #eee", background: "#eee", fontWeight: "bold" });
        var tree = createElement("div", { id: "bgshFavoriteTree" });
        Object.assign(tree.style, { flex: "1", overflowY: "auto", padding: "10px 0" });
        var toolbox = createElement("div", { id: "bgshFavoriteToolbox" });
        Object.assign(toolbox.style, { flexShrink: "0", padding: "12px", borderTop: "1px solid #eee", background: "#fbfbfb" });
        var addInput = createElement("input", { id: "bgshFavoriteFolderInput", attrs: { type: "text", placeholder: "输入目录名..." } });
        Object.assign(addInput.style, { boxSizing: "border-box", width: "100%", marginBottom: "8px", padding: "7px", border: "1px solid #ccc", borderRadius: "4px" });
        var addButton = createElement("button", { className: "bgsh-customBtn", text: "➕ 创建目录", id: "bgshFavoriteAddFolder" });
        addButton.style.margin = "0 0 10px"; addButton.style.background = "linear-gradient(135deg,#ff6600,#ff9900)"; addButton.style.color = "#fff";
        var autoPreviewLabel = createElement("label", { text: "🖼️ 图片预览（同步显示设置）" });
        var autoPreview = createElement("input", { id: "bgshFavoriteAutoPreview", attrs: { type: "checkbox" } });
        autoPreviewLabel.prepend(autoPreview);
        var countWrapper = createElement("div", { text: "🖼️ 预览数量：" });
        var countInput = createElement("input", { id: "bgshFavoritePreviewCount", attrs: { type: "number", min: "1", max: "20" } });
        countInput.style.width = "50px"; countInput.style.marginLeft = "5px"; countWrapper.appendChild(countInput);
        var poolWrapper = createElement("div", { text: "⏳ 并发请求数：" });
        var poolInput = createElement("input", { id: "bgshFavoritePoolSize", attrs: { type: "number", min: "1", max: "20" } });
        poolInput.style.width = "50px"; poolInput.style.marginLeft = "5px"; poolInput.value = poolSize; poolInput.title = "同步全部收藏夹和补齐作者的并发请求数"; poolWrapper.appendChild(poolInput);
        var syncInput = createElement("input", { id: "bgshFavoriteSyncPages", attrs: { type: "text", placeholder: "页码，如 1 或 1-3" } });
        Object.assign(syncInput.style, { boxSizing: "border-box", width: "100%", marginTop: "10px", padding: "6px", border: "1px solid #66bb6a", borderRadius: "4px" });
        var syncPageButton = createElement("button", { className: "bgsh-customBtn", text: "📄 同步指定页", id: "bgshFavoriteSyncPagesButton" });
        var syncAllButton = createElement("button", { className: "bgsh-customBtn", text: "🔄 同步全部收藏夹", id: "bgshFavoriteSyncAllButton" });
        var authorButton = createElement("button", { className: "bgsh-customBtn", text: "🖊️ 补齐作者", id: "bgshFavoriteFillAuthors" });
        var categorizeButton = createElement("button", { className: "bgsh-customBtn", text: "📂 自动分类", id: "bgshFavoriteCategorize" });
        var resetButton = createElement("button", { className: "bgsh-customBtn", text: "🧹 清空本地数据", id: "bgshFavoriteReset" });
        var buttons = [syncPageButton, syncAllButton, authorButton, categorizeButton, resetButton];
        for (var b = 0; b < buttons.length; b++) { buttons[b].style.margin = "8px 0 0"; buttons[b].style.fontSize = "12px"; }
        resetButton.style.background = "linear-gradient(135deg,#ff6b6b,#ee5a24)"; resetButton.style.color = "#fff";
        toolbox.append(addInput, addButton, autoPreviewLabel, countWrapper, poolWrapper, syncInput, syncPageButton, syncAllButton, authorButton, categorizeButton, resetButton);
        sidebar.append(sidebarTitle, tree, toolbox);
        var main = createElement("main", { id: "bgshFavoriteMain" });
        Object.assign(main.style, { display: "flex", minWidth: "0", flex: "1", flexDirection: "column" });
        var toolbar = createElement("div", { id: "bgshFavoriteToolbar" });
        Object.assign(toolbar.style, { display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px", flexShrink: "0", padding: "10px 14px", borderBottom: "1px solid #eee", background: "#fcfcfc" });
        var toggleSidebar = createElement("button", { className: "bgsh-customBtn", text: "≡", id: "bgshFavoriteToggleSidebar" });
        toggleSidebar.style.width = "auto"; toggleSidebar.style.margin = "0";
        var path = createElement("strong", { id: "bgshFavoritePath", text: "🏠 全部记录" });
        Object.assign(path.style, { flex: "1", overflow: "hidden", color: "#ff6600", textOverflow: "ellipsis", whiteSpace: "nowrap" });
        var sort = createElement("select", { id: "bgshFavoriteSort" });
        sort.innerHTML = '<option value="favid">⏱️ 按收藏时间</option><option value="tid">📝 按发帖时间</option><option value="updates">🔴 按新回复</option>';
        var mode = createElement("select", { id: "bgshFavoriteSearchMode" });
        mode.innerHTML = '<option value="all">🔍 全部</option><option value="title">📄 标题</option><option value="author">👤 作者</option>';
        var search = createElement("input", { id: "bgshFavoriteSearch", attrs: { type: "search", placeholder: "🔍 关键词过滤：空格分词，-词排除" } });
        Object.assign(search.style, { width: "240px", flex: "1 1 220px", padding: "6px 10px", border: "1px solid #ccc", borderRadius: "18px" });
        var updateButton = createElement("button", { className: "bgsh-customBtn", text: "🔔 检查收藏追更", id: "bgshFavoriteCheckUpdates" });
        var exportButton = createElement("button", { className: "bgsh-customBtn", text: "💾 保存 ED2K 到 TXT", id: "bgshFavoriteExportLinks" });
        updateButton.title = "首次检查会建立回复数基线，之后检查时标红显示新增回复";
        exportButton.title = "将最近悬浮或高亮激活收藏帖的标题和有效 ED2K 链接直接保存为 TXT";
        [updateButton, exportButton].forEach(function(button) {
            button.style.width = "auto";
            button.style.margin = "0";
            button.style.padding = "5px 10px";
            button.style.fontSize = "12px";
        });
        toolbar.append(toggleSidebar, path, sort, mode, search, updateButton, exportButton);
        var list = createElement("div", { id: "bgshFavoriteList" });
        Object.assign(list.style, { flex: "1", overflowY: "auto" });
        main.append(toolbar, list);
        root.append(sidebar, main);
        return { root: root, sidebar: sidebar, tree: tree, toolbox: toolbox, list: list, path: path, addInput: addInput, addButton: addButton, autoPreview: autoPreview, countInput: countInput, poolInput: poolInput, syncInput: syncInput, syncPageButton: syncPageButton, syncAllButton: syncAllButton, authorButton: authorButton, categorizeButton: categorizeButton, resetButton: resetButton, toggleSidebar: toggleSidebar, sort: sort, mode: mode, search: search, updateButton: updateButton, exportButton: exportButton };
    }

    function renderFavoriteTree(ui, renderList2, refreshTree) {
        clearElement(ui.tree);
        var counts = { ALL: 0, "/": 0 };
        for (var f = 0; f < folders.length; f++) counts[folders[f]] = 0;
        var entries = getFavoriteEntries();
        for (var i = 0; i < entries.length; i++) {
            var data = entries[i][1];
            counts.ALL++;
            var folder2 = folders.includes(data.folder) ? data.folder : "/";
            counts[folder2] = (counts[folder2] || 0) + 1;
        }
        var createNode = function(folder2, label, icon, system) {
            var item = createElement("div");
            Object.assign(item.style, { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderLeft: currentFolder === folder2 ? "4px solid #ff6600" : "4px solid transparent", background: currentFolder === folder2 ? "#fff" : "transparent", color: currentFolder === folder2 ? "#ff6600" : "#333", cursor: "pointer", fontWeight: currentFolder === folder2 ? "bold" : "normal" });
            var name = createElement("span", { text: icon + " " + label + " (" + (counts[folder2] || 0) + ")" });
            name.style.flex = "1";
            addSafeEventListener(item, "click", function(event) {
                if (event.target !== item && event.target.parentElement !== item) return;
                currentFolder = folder2;
                needsPageReset = true;
                try { if (typeof refreshTree === "function") refreshTree(); renderList2(); } catch (error) { errorLog("切换文件夹失败:", error, "folder:", folder2); showToast("切换文件夹失败", "error"); }
            });
            item.appendChild(name);
            if (!system) {
                var actions = createElement("span");
                (function(folderName) {
                    var rename = createElement("button", { className: "bgsh-customBtn", text: "✏️" });
                    rename.style.width = "auto"; rename.style.margin = "0"; rename.style.padding = "2px 4px"; rename.style.background = "transparent"; rename.style.boxShadow = "none";
                    addSafeEventListener(rename, "click", function(event) {
                        event.stopPropagation();
                        showRenameFolderModal(folderName, typeof refreshTree === "function" ? refreshTree : renderList2, renderList2);
                    });
                    var remove = createElement("button", { className: "bgsh-customBtn", text: "🗑️" });
                    remove.style.width = "auto"; remove.style.margin = "0"; remove.style.padding = "2px 4px"; remove.style.background = "transparent"; remove.style.boxShadow = "none";
                    addSafeEventListener(remove, "click", function(event) {
                        event.stopPropagation();
                        showDeleteFolderModal(folderName, typeof refreshTree === "function" ? refreshTree : renderList2, renderList2);
                    });
                    actions.append(rename, remove);
                })(folder2);
                item.appendChild(actions);
            }
            ui.tree.appendChild(item);
        };
        createNode("ALL", "全部记录", "🏠", true);
        createNode("/", "未分类", "📦", true);
        folders.filter(function(f) { return f !== "/"; }).sort(function(a, b) { return a.localeCompare(b); }).forEach(function(f) { createNode(f, formatFolderName(f), "📂", false); });
    }

    function getFilteredFavoriteEntries(ui) {
        var query = ui.search.value.trim().toLowerCase();
        var modeVal = ui.mode.value;
        var terms = query ? query.split(/\s+/).filter(Boolean) : [];
        var entries = getFavoriteEntries();
        var result = [];
        for (var i = 0; i < entries.length; i++) {
            var entry = entries[i], data = entry[1];
            if (currentFolder !== "ALL" && data.folder !== currentFolder) continue;
            if (terms.length) {
                var title = getFavoriteTitle(data).toLowerCase();
                var author = getFavoriteAuthor(data).toLowerCase();
                var text = modeVal === "title" ? title : modeVal === "author" ? author : title + " " + author;
                var match = true;
                for (var t = 0; t < terms.length; t++) {
                    if (terms[t].startsWith("-")) { if (text.includes(terms[t].slice(1))) { match = false; break; } }
                    else { if (!text.includes(terms[t])) { match = false; break; } }
                }
                if (!match) continue;
            }
            result.push(entry);
        }
        result.sort(function(a, b) {
            if (currentSort === "updates") {
                var updateDiff = Number(b[1].newReplyCount || 0) - Number(a[1].newReplyCount || 0);
                if (updateDiff) return updateDiff;
                var checkedDiff = Number(b[1].replyCheckedAt || 0) - Number(a[1].replyCheckedAt || 0);
                if (checkedDiff) return checkedDiff;
            }
            if (currentSort === "tid") return Number(getFavoriteTid(b[1])) - Number(getFavoriteTid(a[1]));
            return Number(b[0]) - Number(a[0]);
        });
        return result;
    }

    function renderFavoriteList(ui) {
        if (needsPageReset) { renderLimit = PAGE_SIZE; needsPageReset = false; }
        clearElement(ui.list);
        var entries = getFilteredFavoriteEntries(ui);
        if (!entries.length) {
            var totalCount = Object.keys(favCache).length;
            var empty = createElement("div", { text: totalCount ? "没有找到匹配的内容~" : "📭 暂无数据，请点击左侧「同步」按钮拉取收藏" });
            Object.assign(empty.style, { padding: "50px", color: "#999", textAlign: "center" });
            ui.list.appendChild(empty);
            return;
        }
        var showEntries = renderLimit > 0 ? entries.slice(0, renderLimit) : entries;
        for (var i = 0; i < showEntries.length; i++) {
            (function() {
                var entry = showEntries[i];
                var favid = entry[0], data = entry[1];
                var newReplyCount = Math.max(0, Number(data.newReplyCount) || 0);
                var item = createElement("div", { className: "bgsh-favorite-item" });
                item.dataset.favid = favid;
                Object.assign(item.style, {
                    padding: "12px 18px",
                    borderBottom: "1px solid #eee",
                    borderLeft: newReplyCount > 0 ? "4px solid #ff3b30" : "4px solid transparent",
                    background: newReplyCount > 0 ? "rgba(255,59,48,.07)" : "transparent"
                });
                var activateForExport = function() {
                    ui.list.querySelectorAll(".bgsh-favorite-export-active").forEach(function(activeItem) {
                        activeItem.classList.remove("bgsh-favorite-export-active");
                        activeItem.removeAttribute("aria-selected");
                        activeItem.style.removeProperty("box-shadow");
                    });
                    activeFavoriteExportFavid = String(favid);
                    item.classList.add("bgsh-favorite-export-active");
                    item.setAttribute("aria-selected", "true");
                    item.style.boxShadow = "inset 4px 0 0 #ff7a00, inset 0 0 0 1px rgba(255,122,0,.35)";
                };
                addSafeEventListener(item, "mouseenter", activateForExport);
                addSafeEventListener(item, "pointerdown", activateForExport);
                if (String(activeFavoriteExportFavid) === String(favid)) activateForExport();
                var row = createElement("div");
                Object.assign(row.style, { display: "flex", alignItems: "center", gap: "8px" });
                var processed = createElement("input", { attrs: { type: "checkbox" } });
                processed.checked = isFavoriteProcessed(data);
                var titleLink = createElement("a", { text: getFavoriteTitle(data), attrs: { href: normalizeURL(data.url) || "#", target: "_blank", rel: "noopener noreferrer" } });
                Object.assign(titleLink.style, { flex: "1", minWidth: "0", overflow: "hidden", color: processed.checked ? "#aaa" : newReplyCount > 0 ? "#d93025" : "#333", textDecoration: processed.checked ? "line-through" : "none", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: "bold" });
                var updateBadge = null;
                if (newReplyCount > 0) {
                    updateBadge = createElement("span", { text: "+" + newReplyCount + " 新回复", title: "打开主题后标记为已读" });
                    Object.assign(updateBadge.style, { flexShrink: "0", padding: "2px 7px", borderRadius: "10px", background: "#ff3b30", color: "#fff", fontSize: "11px", fontWeight: "700" });
                }
                var folderSelect = createElement("select", { className: "bgsh-favorite-move" });
                Object.assign(folderSelect.style, { maxWidth: "150px", minWidth: "80px", flexShrink: "0" });
                var folderOpts = [["/", "📦 未分类"]];
                folders.filter(function(f) { return f !== "/"; }).forEach(function(f) { folderOpts.push([f, "📁 " + formatFolderName(f)]); });
                for (var o = 0; o < folderOpts.length; o++) {
                    var opt2 = createElement("option", { text: folderOpts[o][1], attrs: { value: folderOpts[o][0] } });
                    opt2.selected = folderOpts[o][0] === data.folder;
                    folderSelect.appendChild(opt2);
                }
                folderSelect.title = "当前: " + formatFolderName(data.folder) + " → 选择移动至...";
                var deleteButton = createElement("button", { className: "bgsh-customBtn", text: "❌ 移除" });
                deleteButton.style.width = "auto"; deleteButton.style.margin = "0"; deleteButton.style.padding = "4px 6px"; deleteButton.style.background = "transparent"; deleteButton.style.boxShadow = "none"; deleteButton.style.color = "#d9534f";
                row.append(processed, titleLink);
                if (updateBadge) row.appendChild(updateBadge);
                row.append(folderSelect, deleteButton);
                var author = getFavoriteAuthor(data);
                if (author) {
                    var authorElement = createElement("div", { text: "👤 作者: " + author });
                    Object.assign(authorElement.style, { marginTop: "4px", marginLeft: "28px", color: "#999", fontSize: "12px" });
                    item.appendChild(row);
                    item.appendChild(authorElement);
                } else { item.appendChild(row); }
                var preview = createElement("div", { className: "bgsh-favorite-preview" });
                preview.style.display = "none";
                item.appendChild(preview);
                addSafeEventListener(processed, "change", function() {
                    favCache[favid].processed = processed.checked;
                    saveFavoriteData();
                    titleLink.style.color = processed.checked ? "#aaa" : newReplyCount > 0 ? "#d93025" : "#333";
                    titleLink.style.textDecoration = processed.checked ? "line-through" : "none";
                });
                addSafeEventListener(titleLink, "click", function() {
                    if (newReplyCount <= 0) return;
                    markFavoriteReplyUpdatesSeen(data);
                    newReplyCount = 0;
                    item.style.borderLeftColor = "transparent";
                    item.style.background = "transparent";
                    titleLink.style.color = processed.checked ? "#aaa" : "#333";
                    if (updateBadge) updateBadge.remove();
                });
                addSafeEventListener(folderSelect, "change", function() {
                    favCache[favid].folder = folderSelect.value;
                    saveFavoriteData();
                    showToast("移动成功", "success");
                    renderFavoriteTree(ui, function() { renderFavoriteList(ui); });
                    if (currentFolder !== "ALL" && favCache[favid].folder !== currentFolder) item.remove();
                });
                addSafeEventListener(deleteButton, "click", async function() {
                    deleteButton.disabled = true;
                    deleteButton.textContent = "删除中...";
                    if (await executeDeleteRequest(favid)) {
                        if (String(activeFavoriteExportFavid) === String(favid)) activeFavoriteExportFavid = "";
                        delete favCache[favid]; saveFavoriteData(); item.remove(); showToast("移除成功", "success");
                    }
                    else { deleteButton.disabled = false; deleteButton.textContent = "❌ 移除"; showToast("移除失败", "error"); }
                });
                if (isAutoPreview) {
                    preview.style.display = "block";
                    if (data.imagePreview && Array.isArray(data.imagePreview.urls)) {
                        createFavoritePreview(preview, data.imagePreview.urls);
                    } else {
                        preview.dataset.loading = "1";
                        fetchFavoritePreview(data).then(function(urls) {
                            if (!item.isConnected) return;
                            data.imagePreview = { urls: urls, ts: Date.now() };
                            createFavoritePreview(preview, urls);
                        });
                    }
                }
                ui.list.appendChild(item);
            })();
        }
        if (entries.length > renderLimit) {
            var remaining = entries.length - renderLimit;
            var loadMore = createElement("div", { text: "▼ 加载更多 (剩余 " + remaining + " 条)" });
            Object.assign(loadMore.style, { padding: "14px", textAlign: "center", color: "#ff6600", cursor: "pointer", fontSize: "14px", fontWeight: "bold", borderBottom: "1px solid #eee", userSelect: "none" });
            loadMore.onclick = function() { needsPageReset = false; renderLimit += PAGE_SIZE; renderFavoriteList(ui); };
            ui.list.appendChild(loadMore);
        }
    }

    function parsePageRange(value) {
        var input = String(value || "").trim();
        if (/^\d+$/.test(input)) { var page = Number(input); return page > 0 ? [page] : []; }
        var match = input.match(/^(\d+)\s*-\s*(\d+)$/);
        if (!match) return [];
        var start = Math.max(1, Number(match[1])), end = Math.max(start, Number(match[2]));
        var pages = [];
        for (var p2 = start; p2 <= end; p2++) pages.push(p2);
        return pages.slice(0, 100);
    }

    // ===== 目录操作弹窗 =====
    function showRenameFolderModal(oldFolder, renderTree, renderList2) {
        var overlay = createElement("div", { className: "bgsh-dialog-overlay" });
        var dialog = createElement("div", { className: "bgsh-dialog" });
        dialog.style.width = "360px";
        var header = createElement("div", { className: "bgsh-dialog-header" });
        var title = createElement("div", { className: "bgsh-dialog-title", text: "✏️ 重命名目录" });
        var close = createElement("button", { className: "bgsh-dialog-close", text: "×" });
        addSafeEventListener(close, "click", function() { overlay.remove(); });
        header.append(title, close);
        var body = createElement("div", { className: "bgsh-dialog-body" });
        var input = createElement("input", { attrs: { type: "text", value: formatFolderName(oldFolder) } });
        Object.assign(input.style, { boxSizing: "border-box", width: "100%", padding: "8px", border: "1px solid #ccc", borderRadius: "8px" });
        body.appendChild(input);
        var footer = createElement("div", { className: "bgsh-dialog-footer" });
        var cancel = createElement("button", { className: "bgsh-customBtn", text: "取消" });
        cancel.style.width = "auto";
        addSafeEventListener(cancel, "click", function() { overlay.remove(); });
        var confirm = createElement("button", { className: "bgsh-customBtn", text: "确定" });
        confirm.style.width = "auto";
        addSafeEventListener(confirm, "click", function() {
            var name = normalizeFolderName(input.value);
            if (name === "/") { showToast("目录名不能为空", "warning"); return; }
            if (folders.includes(name) && name !== oldFolder) { showToast("该目录已存在", "warning"); return; }
            var index = folders.indexOf(oldFolder);
            if (index >= 0) folders[index] = name;
            for (var k in favCache) {
                if (!favCache.hasOwnProperty(k)) continue;
                if (favCache[k].folder === oldFolder) favCache[k].folder = name;
            }
            if (currentFolder === oldFolder) currentFolder = name;
            if (lastFolder === oldFolder) { lastFolder = name; GM_setValue(favKeys.lastFolder, lastFolder); }
            saveFavoriteData();
            overlay.remove();
            showToast("重命名成功", "success");
            renderTree();
            renderList2();
        });
        footer.append(cancel, confirm);
        dialog.append(header, body, footer);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
        input.focus();
        input.select();
    }

    function showDeleteFolderModal(folder2, renderTree, renderList2) {
        var overlay2 = createElement("div", { className: "bgsh-dialog-overlay" });
        var dialog2 = createElement("div", { className: "bgsh-dialog" });
        dialog2.style.width = "420px";
        var header2 = createElement("div", { className: "bgsh-dialog-header" });
        var title2 = createElement("div", { className: "bgsh-dialog-title", text: "🗑️ 删除目录：" + formatFolderName(folder2) });
        var close2 = createElement("button", { className: "bgsh-dialog-close", text: "×" });
        addSafeEventListener(close2, "click", function() { overlay2.remove(); });
        header2.append(title2, close2);
        var body2 = createElement("div", { className: "bgsh-dialog-body" });
        body2.appendChild(createElement("p", { text: "请选择该目录下收藏的处理方式：" }));
        var moveButton = createElement("button", { className: "bgsh-customBtn", text: "📦 删除目录，帖子退回未分类" });
        moveButton.style.background = "linear-gradient(135deg,#eeeeee,#dddddd)"; moveButton.style.color = "#555";
        addSafeEventListener(moveButton, "click", function() {
            folders = folders.filter(function(item) { return item !== folder2; });
            for (var k2 in favCache) {
                if (!favCache.hasOwnProperty(k2)) continue;
                if (favCache[k2].folder === folder2) favCache[k2].folder = "/";
            }
            if (currentFolder === folder2) currentFolder = "ALL";
            if (lastFolder === folder2) { lastFolder = "/"; GM_setValue(favKeys.lastFolder, "/"); }
            saveFavoriteData();
            overlay2.remove();
            showToast("目录已删除", "success");
            renderTree();
            renderList2();
        });
        var deleteAllButton = createElement("button", { className: "bgsh-customBtn", text: "❌ 删除目录并取消其中所有收藏" });
        deleteAllButton.style.background = "linear-gradient(135deg,#ff6b6b,#ee5a24)"; deleteAllButton.style.color = "#fff";
        addSafeEventListener(deleteAllButton, "click", async function() {
            var entries3 = getFavoriteEntries().filter(function(e) { return e[1].folder === folder2; });
            deleteAllButton.disabled = true;
            deleteAllButton.textContent = "正在取消收藏...";
            var successCount = 0;
            for (var e2 = 0; e2 < entries3.length; e2++) {
                if (await executeDeleteRequest(entries3[e2][0])) { delete favCache[entries3[e2][0]]; successCount++; }
                await new Promise(function(r) { setTimeout(r, 250); });
            }
            folders = folders.filter(function(item) { return item !== folder2; });
            currentFolder = "ALL"; lastFolder = "/";
            GM_setValue(favKeys.lastFolder, "/");
            saveFavoriteData();
            overlay2.remove();
            showToast("已取消 " + successCount + " 个收藏", "success");
            renderTree();
            renderList2();
        });
        body2.append(moveButton, deleteAllButton);
        dialog2.append(header2, body2);
        overlay2.appendChild(dialog2);
        document.body.appendChild(overlay2);
    }

    // ===== 收藏夹主页 =====
    function initFavoritePage() {
        if (!favKeys || !isFavoritePageURL(location.href)) return;
        var mainContent = qs(".mn") || qs("#ct") || qs("#wrap");
        if (!mainContent) return;

        // 必须在替换原收藏页面之前读取服务器已渲染的收藏条目。
        var visibleFavorites = extractFavoriteItems(document);
        var importedFavorites = 0;
        visibleFavorites.forEach(function(item) {
            var old = favCache[item.favid];
            if (!old) {
                favCache[item.favid] = {
                    tid: item.tid,
                    title: item.title,
                    url: item.url,
                    folder: "/",
                    processed: false,
                    author: item.author
                };
                importedFavorites++;
            } else {
                if (item.tid) old.tid = item.tid;
                if (item.title) old.title = item.title;
                if (item.url) old.url = item.url;
                if (item.author) old.author = item.author;
            }
        });
        if (visibleFavorites.length) saveFavoriteData();

        var oldApp = qs("#bgshFavoriteApp");
        if (oldApp) oldApp.remove();
        for (var key in favCache) {
            if (favCache.hasOwnProperty(key)) delete favCache[key].imagePreview;
        }
        var ui = createFavoritePageSkeleton();
        clearElement(mainContent);
        mainContent.appendChild(ui.root);
        mainContent.style.overflow = "visible";
        ui.sort.value = currentSort;
        ui.autoPreview.checked = isAutoPreview;
        ui.countInput.value = previewCount;
        ui.toolbox.style.display = isToolboxHidden ? "none" : "";
        var renderTree = function() {
            renderFavoriteTree(ui, function() { renderList(); }, renderTree);
        };
        var renderList = function() {
            ui.path.textContent = currentFolder === "ALL" ? "🏠 全部记录" : currentFolder === "/" ? "📦 未分类" : "📂 " + formatFolderName(currentFolder);
            needsPageReset = true;
            renderFavoriteList(ui);
        };
        addSafeEventListener(ui.toggleSidebar, "click", function() {
            isSidebarCollapsed = !isSidebarCollapsed;
            GM_setValue(favKeys.sidebar, isSidebarCollapsed);
            ui.sidebar.style.display = isSidebarCollapsed ? "none" : "flex";
        });
        ui.sidebar.style.display = isSidebarCollapsed ? "none" : "flex";
        addSafeEventListener(ui.addButton, "click", function() {
            var value = normalizeFolderName(ui.addInput.value);
            if (value === "/") { showToast("请输入目录名", "warning"); return; }
            if (folders.includes(value)) { showToast("该目录已存在", "warning"); return; }
            folders.push(value);
            ui.addInput.value = "";
            saveFavoriteData();
            renderTree();
            renderList();
            showToast("目录创建成功", "success");
        });
        addSafeEventListener(ui.addInput, "keydown", function(event) { if (event.key === "Enter") ui.addButton.click(); });
        addSafeEventListener(ui.autoPreview, "change", function() {
            isAutoPreview = ui.autoPreview.checked;
            GM_setValue(favKeys.autoPreview, isAutoPreview);
            GM_setValue("displayThreadImages", isAutoPreview);
            renderList();
        });
        addSafeEventListener(ui.countInput, "change", function() {
            previewCount = clampNumber(ui.countInput.value, 1, 20, 4);
            ui.countInput.value = previewCount;
            GM_setValue(favKeys.previewCount, previewCount);
            if (isAutoPreview) renderList();
        });
        addSafeEventListener(ui.poolInput, "change", function() {
            poolSize = clampNumber(ui.poolInput.value, 1, 20, 5);
            ui.poolInput.value = poolSize;
            GM_setValue(favKeys.poolSize, poolSize);
        });
        addSafeEventListener(ui.sort, "change", function() {
            currentSort = ui.sort.value;
            GM_setValue(favKeys.sort, currentSort);
            needsPageReset = true;
            renderList();
        });
        addSafeEventListener(ui.search, "input", debounce(function() { needsPageReset = true; renderList(); }, 180));
        addSafeEventListener(ui.mode, "change", renderList);
        addSafeEventListener(ui.exportButton, "click", async function() {
            // 获取所有勾选的收藏行（支持多选批量导出）
            var checkedItems = Array.from(ui.list.querySelectorAll(".bgsh-favorite-item input[type='checkbox']:checked"))
                .map(function(cb) { return cb.closest(".bgsh-favorite-item"); })
                .filter(Boolean);
            // 没有勾选时，回退到鼠标悬停激活的单条
            if (!checkedItems.length) {
                var activeItem = ui.list.querySelector(".bgsh-favorite-item.bgsh-favorite-export-active");
                if (activeItem) checkedItems.push(activeItem);
            }
            if (!checkedItems.length) {
                showToast("请先勾选要导出的收藏条目（可多选），或将鼠标移到目标条目上", "warning");
                return;
            }
            var originalText = ui.exportButton.textContent;
            ui.exportButton.disabled = true;

            var allEntries = [];
            var totalLinks = 0;
            var successCount = 0;

            // 逐个 fetch 每个选中帖子，提取 ed2k 链接
            for (var i = 0; i < checkedItems.length; i++) {
                var item = checkedItems[i];
                var favid = String(item.dataset.favid || "");
                var data = favid ? favCache[favid] : null;
                if (!data) continue;

                ui.exportButton.textContent = "⏳ 提取中 " + (i + 1) + "/" + checkedItems.length;

                try {
                    var tid = getFavoriteTid(data);
                    var threadUrl = tid
                        ? baseURL + "/forum.php?mod=viewthread&tid=" + encodeURIComponent(tid)
                        : normalizeURL(data.url);
                    if (!threadUrl) continue;

                    var htmlText = await fetchText(threadUrl, { cache: "no-store" }, 15000);
                    var links = extractStandardEd2kLinks(htmlText);

                    if (links.length) {
                        allEntries.push({ title: getFavoriteTitle(data), links: links });
                        totalLinks += links.length;
                        successCount++;
                    }
                } catch (e) {
                    debugLog("批量提取ED2K失败", favid, e);
                }
                // 请求间隔，避免触发频率限制
                if (i < checkedItems.length - 1) {
                    await new Promise(function(r) { setTimeout(r, 600); });
                }
            }

            ui.exportButton.disabled = false;
            ui.exportButton.textContent = originalText;

            if (!allEntries.length) {
                showToast("没有找到任何有效的 ED2K 链接，请确认帖子已解锁", "warning", 4500);
                return;
            }

            // 所有标题+链接合并到同一个 TXT，一次性下载
            var filename = downloadFavoriteEd2kBatchText(allEntries);
            showToast("💾 已保存 " + filename + "（" + successCount + " 个帖子，" + totalLinks + " 条链接）", "success", 4000);
        });
        addSafeEventListener(ui.updateButton, "click", async function() {
            var entries = getFilteredFavoriteEntries(ui);
            if (!entries.length) { showToast("当前筛选下没有可检查的收藏", "warning"); return; }
            ui.updateButton.disabled = true;
            try {
                var result = await checkFavoriteReplyUpdates(entries, function(current, total, updated) {
                    ui.updateButton.textContent = "⏳ " + current + "/" + total + " · 更新 " + updated;
                });
                renderList();
                var message = result.updated > 0
                    ? "🔴 发现 " + result.updated + " 个收藏有新回复"
                    : "✅ 追更检查完成，暂无新回复";
                if (result.failed > 0) message += "，" + result.failed + " 个检查失败";
                showToast(message, result.updated > 0 ? "warning" : "success", 5000);
            } catch (error) {
                errorLog("检查收藏追更失败", error);
                showToast("收藏追更检查失败", "error");
            } finally {
                ui.updateButton.disabled = false;
                ui.updateButton.textContent = "🔔 检查收藏追更";
            }
        });
        var runAutoFavoriteUpdateCheck = async function() {
            if (ui.updateButton.disabled || !ui.root.isConnected) return;
            var now = Date.now();
            var tracked = getFavoriteEntries().filter(function(entry) {
                var data = entry[1];
                return data.replyBaseline !== undefined && data.replyBaseline !== null &&
                    Number.isFinite(Number(data.replyBaseline)) &&
                    now - Number(data.replyCheckedAt || 0) >= 15 * 60 * 1000;
            }).sort(function(a, b) {
                return Number(a[1].replyCheckedAt || 0) - Number(b[1].replyCheckedAt || 0);
            }).slice(0, 30);
            if (!tracked.length) return;
            ui.updateButton.disabled = true;
            ui.updateButton.textContent = "⏳ 自动检查 0/" + tracked.length;
            try {
                var result = await checkFavoriteReplyUpdates(tracked, function(current, total) {
                    ui.updateButton.textContent = "⏳ 自动检查 " + current + "/" + total;
                });
                renderList();
                if (result.updated > 0) showToast("🔴 收藏追更：" + result.updated + " 个主题有新回复", "warning", 6000);
            } finally {
                ui.updateButton.disabled = false;
                ui.updateButton.textContent = "🔔 检查收藏追更";
            }
        };
        setTimeout(runAutoFavoriteUpdateCheck, 3500);
        var favoriteUpdateTimer = setInterval(runAutoFavoriteUpdateCheck, 15 * 60 * 1000);
        BGSH.listeners.add(function() { clearInterval(favoriteUpdateTimer); });
        addSafeEventListener(ui.syncPageButton, "click", async function() {
            var pages = parsePageRange(ui.syncInput.value);
            if (!pages.length) { showToast("请输入有效页码，如 1 或 1-3", "warning"); return; }
            ui.syncPageButton.disabled = true;
            try {
                var result = await syncFavoritePages(pages, function(current, total) { ui.syncPageButton.textContent = "⏳ " + current + "/" + total + " 页"; });
                showToast("同步完成，新增 " + result.added + " 条，更新 " + result.updated + " 条", "success");
                renderTree();
                renderList();
            } catch (error) { errorLog("同步收藏失败:", error); showToast("同步失败", "error"); }
            finally { ui.syncPageButton.disabled = false; ui.syncPageButton.textContent = "📄 同步指定页"; }
        });
        addSafeEventListener(ui.syncAllButton, "click", async function() {
            ui.syncAllButton.disabled = true;
            try {
                var result = await syncAllFavorites(function(current, total) { ui.syncAllButton.textContent = "⏳ 同步 " + current + "/" + total + " 页"; });
                showToast("同步完成，新增 " + result.added + " 条，更新 " + result.updated + " 条", "success");
                renderTree();
                renderList();
            } catch (error) { errorLog("同步全部收藏失败:", error); showToast("同步失败", "error"); }
            finally { ui.syncAllButton.disabled = false; ui.syncAllButton.textContent = "🔄 同步全部收藏夹"; }
        });
        addSafeEventListener(ui.authorButton, "click", async function() {
            ui.authorButton.disabled = true;
            try {
                var count = await fillMissingAuthors(function(current, total) { ui.authorButton.textContent = "⏳ " + current + "/" + total; });
                showToast("作者补全完成，更新 " + count + " 条", "success");
                renderList();
            } catch (error) { errorLog("补齐作者失败:", error); showToast("补齐作者失败", "error"); }
            finally { ui.authorButton.disabled = false; ui.authorButton.textContent = "🖊️ 补齐作者"; }
        });
        addSafeEventListener(ui.categorizeButton, "click", async function() {
            ui.categorizeButton.disabled = true;
            try {
                var result = await autoCategorizeByAuthor(function(current, total, status) { ui.categorizeButton.textContent = "⏳ " + (status || current + "/" + total); });
                var msg = "自动分类完成，移动 " + result.moved + " 条帖子";
                if (result.cleaned > 0) msg += "，清理 " + result.cleaned + " 个空白文件夹";
                showToast(msg, "success");
                renderTree();
                renderList();
            } catch (error) { errorLog("自动分类失败:", error); showToast("自动分类失败", "error"); }
            finally { ui.categorizeButton.disabled = false; ui.categorizeButton.textContent = "📂 自动分类"; }
        });
        addSafeEventListener(ui.resetButton, "click", function() {
            if (!window.confirm("确定清空本地收藏数据吗？此操作不会取消服务器收藏。")) return;
            favCache = {}; folders = ["/"]; currentFolder = "ALL"; lastFolder = "/";
            GM_setValue(favKeys.lastFolder, "/");
            saveFavoriteData();
            renderTree(); renderList();
            showToast("本地数据已清空，可重新同步", "warning");
        });
        if (typeof GM_addValueChangeListener === "function" && !BGSH.initialized.has("favoritePageListener")) {
            BGSH.initialized.add("favoritePageListener");
            var favListener = GM_addValueChangeListener(favKeys.favs, function(key, oldValue, newValue, remote) {
                if (!remote) return;
                favCache = newValue && typeof newValue === "object" ? newValue : {};
                renderTree(); renderList();
            });
            var folderListener = GM_addValueChangeListener(favKeys.folders, function(key, oldValue, newValue, remote) {
                if (!remote) return;
                folders = Array.isArray(newValue) ? newValue : ["/"];
                renderTree(); renderList();
            });
            var previewSettingListener = GM_addValueChangeListener("displayThreadImages", function(key, oldValue, newValue, remote) {
                if (!remote) return;
                isAutoPreview = newValue === true;
                ui.autoPreview.checked = isAutoPreview;
                GM_setValue(favKeys.autoPreview, isAutoPreview);
                renderList();
            });
            BGSH.listeners.add(function() {
                if (typeof GM_removeValueChangeListener === "function") {
                    GM_removeValueChangeListener(favListener);
                    GM_removeValueChangeListener(folderListener);
                    GM_removeValueChangeListener(previewSettingListener);
                }
            });
        }
        renderTree();
        renderList();
        if (importedFavorites > 0) {
            showToast("已识别并导入 " + importedFavorites + " 条网站收藏", "success");
        }
    }

    function initFavorites() {
        if (!initFavoriteStorage()) return;
        if (isPageType("post")) initThreadFavorite();
        initSearchFavorite();
        if (isPageType("favorite")) initFavoritePage();
    }
    // #endregion

    // #region 帖子评分 (保持原样)
    async function getRateInfo(pid, tid, timestamp) {
        const infoDefaults = { state: false, max: 0, left: 0, formHash: "", referer: "", handleKey: "", error: "" };

        try {
            const url = `/forum.php?mod=misc&action=rate&tid=${tid}&pid=${pid}&infloat=yes&handlekey=rate&t=${timestamp}&inajax=1&ajaxtarget=fwin_content_rate`;
            const response = await fetch(url);
            if (!response.ok) throw new Error("Failed to fetch rate info");

            const text = await response.text();
            const xml = new DOMParser().parseFromString(text, "text/xml");
            const htmlContent = xml.querySelector("root").textContent;
            const doc = new DOMParser().parseFromString(htmlContent, "text/html");

            if (htmlContent.includes("alert_error")) {
                const alertErrorElement = doc.querySelector(".alert_error");
                const scriptElements = alertErrorElement.querySelectorAll("script");
                scriptElements.forEach((script) => script.remove());
                const errorMessage = alertErrorElement.textContent.trim();
                return { ...infoDefaults, error: errorMessage };
            }

            const maxElement = doc.querySelector("#scoreoption8 li");
            if (!maxElement) {
                return { ...infoDefaults, error: "评分不足啦!" };
            }

            const max = parseInt(maxElement.textContent.replace("+", ""), 10);
            const left = parseInt(doc.querySelector(".dt.mbm td:last-child").textContent, 10);
            const formHash = doc.querySelector('input[name="formhash"]').value;
            const referer = doc.querySelector('input[name="referer"]').value;
            const handleKey = doc.querySelector('input[name="handlekey"]').value;

            return { state: true, max: Math.min(max, left), left, formHash, referer, handleKey, error: "" };
        } catch (error) {
            showToast("❌ " + error.message, "error");
            return infoDefaults;
        }
    }

    async function gradeManual(tid, pid) {
        showWindow("rate", "forum.php?mod=misc&action=rate&tid=" + tid + "&pid=" + pid, "get", -1);
        return false;
    }

    async function grade(pid) {
        const tid = extractTid(window.location.href);
        const timestamp = new Date().getTime();
        const rateInfo = await getRateInfo(pid, tid, timestamp);

        if (!rateInfo.state) {
            showToast("❌ " + rateInfo.error, "error");
            return;
        }

        var settings = getSettings();
        var maxGradeThread = settings.maxGradeThread;
        rateInfo.max = parseInt(rateInfo.max) < parseInt(maxGradeThread) ? rateInfo.max : maxGradeThread;

        const rateUrl = "/forum.php?mod=misc&action=rate&ratesubmit=yes&infloat=yes&inajax=1";
        const data = new URLSearchParams();
        data.append("formhash", rateInfo.formHash);
        data.append("tid", tid);
        data.append("pid", pid);
        data.append("referer", rateInfo.referer);
        data.append("handlekey", rateInfo.handleKey);
        data.append("score8", "1");
        data.append("reason", settings.logoText);
        data.append("sendreasonpm", "on");

        const request = new Request(rateUrl, {
            method: "post",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: data,
        });

        try {
            const responseText = await fetch(request).then((r) => r.text());
            if (responseText.includes("感谢您的参与，现在将转入评分前页面")) {
                showToast("✅ +1 评分成功，并通知了楼主!", "success");
            } else {
                showToast("❌ 评分失败", "error");
                console.error(responseText);
            }
        } catch (error) {
            showToast("❌ 评分请求失败", "error");
            console.error(error);
        }
    }
    // #endregion

    // #region 一键二连 (保持原样)
    function gradeAndStar() {
        let firstPobClElement = document.querySelector(".po.hin");
        let pid = getTableIdFromElement(firstPobClElement);
        grade(pid);
        star();
    }
    // #endregion

    // #region 获取购买记录
    const purchaseInfoMemoryCache = new Map();
    const purchaseInfoPendingRequests = new Map();
    const PURCHASE_INFO_CACHE_TTL = 5 * 60 * 1000;
    const PURCHASED_THREAD_RECORD_PREFIX = "bgshPurchasedThreadIds:";

    function getPurchasedThreadRecordKey() {
        var uid = getUid();
        return uid ? PURCHASED_THREAD_RECORD_PREFIX + uid : "";
    }

    function parsePurchasedThreadRecord(value) {
        if (typeof value === "string") {
            try { value = JSON.parse(value); }
            catch (error) { value = {}; }
        }
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    }

    function getPurchasedThreadRecord() {
        var key = getPurchasedThreadRecordKey();
        return key ? parsePurchasedThreadRecord(GM_getValue(key, {})) : {};
    }

    function hasPurchasedThreadRecord(tid) {
        return Boolean(getPurchasedThreadRecord()[String(tid || "")]);
    }

    function rememberPurchasedThread(tid, source) {
        tid = String(tid || "").trim();
        var key = getPurchasedThreadRecordKey();
        if (!key || !/^\d+$/.test(tid)) return false;
        var record = getPurchasedThreadRecord();
        if (record[tid]) return true;
        record[tid] = { timestamp: Date.now(), source: source || "detected" };
        var trimmed = Object.entries(record).sort(function(left, right) {
            return Number(right[1] && right[1].timestamp || 0) -
                Number(left[1] && left[1].timestamp || 0);
        }).slice(0, 3000);
        GM_setValue(key, Object.fromEntries(trimmed));
        return true;
    }

    function purchaseRowsContainCurrentUser(rows) {
        var currentUid = String(getUid() || "");
        if (!currentUid) return false;
        return Array.from(rows || []).some(function(row) {
            return Array.from(row.querySelectorAll('a[href*="uid="], a[href*="space-uid-"]'))
                .some(function(link) {
                    var href = link.getAttribute("href") || link.href || "";
                    var match = href.match(/[?&]uid=(\d+)|space-uid-(\d+)/i);
                    return Boolean(match && String(match[1] || match[2]) === currentUid);
                });
        });
    }

    async function getViewpayments(tid, silent) {
        const infoDefaults = {
            state: false,
            dataRowCount: 0,
            currentUserPurchased: hasPurchasedThreadRecord(tid),
            error: ""
        };

        try {
            const url = `/forum.php?mod=misc&action=viewpayments&tid=${tid}&infloat=yes&handlekey=pay&inajax=1&ajaxtarget=fwin_content_pay`;
            const response = await fetch(url);
            if (!response.ok) throw new Error("Failed to fetch Viewpayments info");

            const text = await response.text();
            const xml = new DOMParser().parseFromString(text, "text/xml");
            const htmlContent = xml.querySelector("root").textContent;
            const doc = new DOMParser().parseFromString(htmlContent, "text/html");

            if (htmlContent.includes("alert_error")) {
                const alertErrorElement = doc.querySelector(".alert_error");
                const scriptElements = alertErrorElement.querySelectorAll("script");
                scriptElements.forEach((script) => script.remove());
                const errorMessage = alertErrorElement.textContent.trim();
                return { ...infoDefaults, error: errorMessage };
            }

            if (htmlContent.includes("目前没有用户购买此主题")) {
                return { ...infoDefaults, state: true, dataRowCount: 0, error: "" };
            }

            var table = doc.querySelector("table.list");
            if (!table) {
                return { ...infoDefaults, state: true, dataRowCount: 0, error: "" };
            }
            var rows = table.querySelectorAll("tr");
            var dataRowCount = rows.length - 1;
            var currentUserPurchased = infoDefaults.currentUserPurchased ||
                purchaseRowsContainCurrentUser(Array.from(rows).slice(1));
            if (currentUserPurchased) rememberPurchasedThread(tid, "viewpayments");
            return {
                state: true,
                dataRowCount: dataRowCount,
                currentUserPurchased: currentUserPurchased,
                error: ""
            };
        } catch (error) {
            if (!silent) showToast("❌ " + error.message, "error");
            return infoDefaults;
        }
    }

    async function getCachedViewpayments(tid, forceRefresh, silent) {
        tid = String(tid || "").trim();
        if (!/^\d+$/.test(tid)) return { state: false, dataRowCount: 0, error: "主题编号无效" };

        var cached = purchaseInfoMemoryCache.get(tid);
        if (!forceRefresh && cached && Date.now() - cached.timestamp < PURCHASE_INFO_CACHE_TTL) {
            return cached.value;
        }
        if (purchaseInfoPendingRequests.has(tid)) return purchaseInfoPendingRequests.get(tid);

        var request = getViewpayments(tid, silent).then(function(result) {
            if (result.state) {
                purchaseInfoMemoryCache.set(tid, { value: result, timestamp: Date.now() });
            }
            return result;
        }).finally(function() {
            purchaseInfoPendingRequests.delete(tid);
        });
        purchaseInfoPendingRequests.set(tid, request);
        return request;
    }

    function styleSalesBadge(badge, besidePurchaseButton) {
        badge.classList.add("bgsh-sales-badge");
        badge.style.cssText = [
            "display:inline-flex", "align-items:center", "white-space:nowrap",
            "margin-left:6px", "padding:2px 7px", "border-radius:999px",
            "font-size:11px", "line-height:1.5", "font-weight:700",
            "color:#9a4b00", "background:linear-gradient(135deg,#fff1cf,#ffd88a)",
            "border:1px solid rgba(247,151,30,.45)", "vertical-align:middle",
            besidePurchaseButton ? "box-shadow:0 2px 8px rgba(247,151,30,.18)" : ""
        ].filter(Boolean).join(";");
    }

    function stylePurchasedBadge(badge) {
        badge.classList.add("bgsh-purchased-badge");
        badge.style.cssText = [
            "display:inline-flex", "align-items:center", "white-space:nowrap",
            "margin-left:5px", "padding:2px 8px", "border-radius:999px",
            "font-size:11px", "line-height:1.5", "font-weight:800",
            "color:#fff", "background:linear-gradient(135deg,#20bf6b,#079447)",
            "border:1px solid rgba(0,110,55,.55)", "vertical-align:middle",
            "box-shadow:0 2px 8px rgba(7,148,71,.32)"
        ].join(";");
    }

    function renderPurchasedBadgeAfter(salesBadge, tid, purchased) {
        if (!salesBadge || !salesBadge.parentNode) return null;
        var place = salesBadge.dataset.bgshSalesPlace || "unknown";
        var selector = '.bgsh-purchased-badge[data-bgsh-purchased-tid="' + tid + '"]' +
            '[data-bgsh-purchased-place="' + place + '"]';
        var badge = salesBadge.parentNode.querySelector(selector);
        if (!purchased) {
            if (badge) badge.remove();
            return null;
        }
        if (!badge) {
            badge = document.createElement("span");
            badge.dataset.bgshPurchasedTid = String(tid);
            badge.dataset.bgshPurchasedPlace = place;
            badge.textContent = "✓ 已购买";
            badge.title = "当前用户已购买该主题";
            stylePurchasedBadge(badge);
        }
        if (salesBadge.nextElementSibling !== badge) {
            salesBadge.insertAdjacentElement("afterend", badge);
        }
        return badge;
    }

    function refreshPurchasedBadgesForTid(tid, apiConfirmed) {
        tid = String(tid || "").trim();
        if (!/^\d+$/.test(tid)) return false;
        var isCurrentThread = String(extractTid(window.location.href) || "") === tid;
        var pageConfirmed = isCurrentThread && isCurrentThreadConfirmedPurchased();
        if (apiConfirmed || pageConfirmed) {
            rememberPurchasedThread(tid, apiConfirmed ? "viewpayments" : "unlocked-ed2k");
        }
        var purchased = Boolean(apiConfirmed || pageConfirmed || hasPurchasedThreadRecord(tid));
        document.querySelectorAll(
            '.bgsh-sales-badge[data-bgsh-sales-tid="' + tid + '"]'
        ).forEach(function(salesBadge) {
            renderPurchasedBadgeAfter(salesBadge, tid, purchased);
        });
        return purchased;
    }

    function setupPurchasedThreadRecordListener() {
        if (window.__bgshPurchasedThreadRecordListener ||
            typeof GM_addValueChangeListener !== "function") return;
        var key = getPurchasedThreadRecordKey();
        if (!key) return;
        window.__bgshPurchasedThreadRecordListener = GM_addValueChangeListener(
            key,
            function(name, oldValue, newValue) {
                var record = parsePurchasedThreadRecord(newValue);
                document.querySelectorAll(".bgsh-sales-badge[data-bgsh-sales-tid]")
                    .forEach(function(salesBadge) {
                        var tid = salesBadge.dataset.bgshSalesTid;
                        renderPurchasedBadgeAfter(salesBadge, tid, Boolean(record[tid]));
                    });
            }
        );
    }

    function renderThreadListSalesBadge(link, tid, count, currentUserPurchased) {
        if (!link || !link.parentNode) return;
        var selector = '.bgsh-sales-badge[data-bgsh-sales-tid="' + tid + '"][data-bgsh-sales-place="list"]';
        var badge = link.parentNode.querySelector(selector);
        if (!badge) {
            badge = document.createElement("span");
            badge.dataset.bgshSalesTid = tid;
            badge.dataset.bgshSalesPlace = "list";
            styleSalesBadge(badge, false);
            link.insertAdjacentElement("afterend", badge);
        }
        badge.textContent = "已售 " + count + " 份";
        badge.title = "该主题已有 " + count + " 人购买";
        renderPurchasedBadgeAfter(
            badge,
            tid,
            Boolean(currentUserPurchased || hasPurchasedThreadRecord(tid))
        );
        return badge;
    }

    function findThreadPurchaseControls() {
        var selectors = [
            'a[href*="action=pay"]', 'a[onclick*="action=pay"]',
            'button[onclick*="action=pay"]', 'input[onclick*="action=pay"]'
        ].join(',');
        var candidates = Array.from(document.querySelectorAll(selectors));
        document.querySelectorAll("a, button, input[type='button'], input[type='submit']").forEach(function(element) {
            var text = (element.textContent || element.value || "").trim();
            if (/购买主题|购买此主题|立即购买/.test(text)) candidates.push(element);
        });
        return Array.from(new Set(candidates)).filter(function(element) {
            if (element.closest(".bgsh-toolbar, #settingsUIContainer")) return false;
            var href = element.getAttribute("href") || "";
            return !/action=viewpayments/i.test(href);
        });
    }

    function isVisiblePurchaseStateElement(element) {
        if (!element || !element.isConnected) return false;
        if (element.closest("[hidden], [aria-hidden='true'], .attach_nopermission")) return false;
        var current = element;
        while (current && current.nodeType === 1) {
            var style = getComputedStyle(current);
            if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return false;
            current = current.parentElement;
        }
        return true;
    }

    function containsStandardEd2kLink(value) {
        return /ed2k:\/\/\|file\|[^|\r\n<>"']+\|\d+\|[a-f0-9]{32}\|(?:[^<>"'\r\n]*?\|)?\//i.test(String(value || ""));
    }

    function hasUnlockedVisibleEd2kInPost() {
        var firstPost = getPostContainers(document)[0];
        var scope = firstPost || document.querySelector("#postlist");
        if (!scope) return false;
        var contentRoots = Array.from(scope.querySelectorAll("[id^='postmessage_'], .pcb .t_f, .plc .t_f, .t_f"));
        if (!contentRoots.length && scope.matches && scope.matches("[id^='postmessage_'], .t_f")) contentRoots.push(scope);
        return contentRoots.some(function(contentRoot) {
            if (!isVisiblePurchaseStateElement(contentRoot) || contentRoot.closest(".locked, .attach_nopermission")) return false;
            var valueElements = Array.from(contentRoot.querySelectorAll("a[href], .blockcode, pre, code, textarea, input[value]"));
            if (valueElements.some(function(element) {
                if (!isVisiblePurchaseStateElement(element) || element.closest(".locked, .attach_nopermission")) return false;
                return containsStandardEd2kLink(
                    element.getAttribute("href") || element.value || element.textContent || ""
                );
            })) return true;

            var walker = document.createTreeWalker(contentRoot, NodeFilter.SHOW_TEXT);
            var textNode;
            while ((textNode = walker.nextNode())) {
                var parent = textNode.parentElement;
                if (parent && isVisiblePurchaseStateElement(parent) &&
                    !parent.closest(".locked, .attach_nopermission") &&
                    containsStandardEd2kLink(textNode.nodeValue)) return true;
            }
            return false;
        });
    }

    function isCurrentThreadConfirmedPurchased() {
        var hasVisiblePurchaseButton = findThreadPurchaseControls().some(isVisiblePurchaseStateElement);
        return !hasVisiblePurchaseButton && hasUnlockedVisibleEd2kInPost();
    }

    function setupRememberedSalePriceObserver(tid) {
        window.__bgshRememberedSalePriceTid = String(tid || "");
        if (window.__bgshRememberedSalePriceObserver || !document.body) return;
        var timer = null;
        window.__bgshRememberedSalePriceObserver = new MutationObserver(function() {
            clearTimeout(timer);
            timer = setTimeout(function() {
                var currentTid = window.__bgshRememberedSalePriceTid;
                renderRememberedSalePrice(currentTid);
                refreshPurchasedBadgesForTid(currentTid, false);
            }, 100);
        });
        window.__bgshRememberedSalePriceObserver.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["class", "style", "hidden", "aria-hidden"]
        });
    }

    function renderPurchaseButtonSalesBadge(tid, count) {
        var controls = findThreadPurchaseControls();
        controls.forEach(function(control) {
            var anchor = control.closest('a[href*="action=pay"], a[onclick*="action=pay"]');
            var placement = anchor || control;
            var next = placement.nextElementSibling;
            var badge = next && next.matches && next.matches(
                '.bgsh-sales-badge[data-bgsh-sales-place="purchase-button"]'
            ) ? next : null;
            if (!badge) {
                badge = document.createElement("span");
                badge.dataset.bgshSalesPlace = "purchase-button";
                badge.dataset.bgshSalesTid = tid;
                styleSalesBadge(badge, true);
                placement.insertAdjacentElement("afterend", badge);
            }
            badge.textContent = "已售 " + count + " 份";
            badge.title = "该主题已有 " + count + " 人购买";
            refreshPurchasedBadgesForTid(tid, false);
        });
        return controls.length;
    }

    function setupPurchaseButtonSalesBadge(tid, count) {
        window.__bgshPurchaseSalesBadgeState = { tid: String(tid), count: count };
        renderPurchaseButtonSalesBadge(tid, count);
        if (window.__bgshPurchaseSalesBadgeObserver) return;

        var renderTimer = null;
        window.__bgshPurchaseSalesBadgeObserver = new MutationObserver(function(mutations) {
            var mayContainPurchaseControl = mutations.some(function(mutation) {
                return mutation.addedNodes && mutation.addedNodes.length > 0;
            });
            if (!mayContainPurchaseControl || renderTimer) return;
            renderTimer = setTimeout(function() {
                renderTimer = null;
                var state = window.__bgshPurchaseSalesBadgeState;
                if (state) renderPurchaseButtonSalesBadge(state.tid, state.count);
            }, 80);
        });
        window.__bgshPurchaseSalesBadgeObserver.observe(document.body, { childList: true, subtree: true });
    }

    function getThreadSaleMarkerContainer(link) {
        if (!link || !link.closest) return null;
        return link.closest(
            'tbody[id^="normalthread_"], tbody[id^="stickthread_"], ' +
            'tr, li, dl, .thread-item, .thread, .pbw, .content'
        );
    }

    const SALE_THREAD_META_KEY = "bgshSaleThreadMeta";
    let saleThreadMetaCache = null;

    function getSaleThreadMetaMap() {
        if (saleThreadMetaCache) return saleThreadMetaCache;
        var stored = GM_getValue(SALE_THREAD_META_KEY, {});
        saleThreadMetaCache = stored && typeof stored === "object" && !Array.isArray(stored)
            ? stored : {};
        return saleThreadMetaCache;
    }

    function extractSalePriceLabel(root) {
        if (!root) return "";
        var text = String(root.textContent || "").replace(/\s+/g, " ");
        var match = text.match(
            /售\s*价\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(金币|金钱|积分|威望|贡献|铜币|论坛币|色币|点券|点|分)?/i
        );
        if (!match) return "";
        return "售价 " + match[1] + (match[2] ? " " + match[2] : "");
    }

    function rememberSaleThreadInfo(tid, root) {
        tid = String(tid || "").trim();
        if (!/^\d+$/.test(tid)) return null;
        var map = getSaleThreadMetaMap();
        var previous = map[tid] || {};
        var priceLabel = extractSalePriceLabel(root) || previous.priceLabel || "";
        var now = Date.now();
        var shouldSave = !previous.knownSale ||
            (priceLabel && priceLabel !== previous.priceLabel) ||
            !previous.updatedAt || now - previous.updatedAt > 24 * 60 * 60 * 1000;
        map[tid] = { knownSale: true, priceLabel: priceLabel, updatedAt: now };
        if (shouldSave) {
            var entries = Object.entries(map).sort(function(left, right) {
                return (right[1].updatedAt || 0) - (left[1].updatedAt || 0);
            }).slice(0, 1000);
            saleThreadMetaCache = Object.fromEntries(entries);
            GM_setValue(SALE_THREAD_META_KEY, saleThreadMetaCache);
        }
        return map[tid];
    }

    function getRememberedSaleThreadInfo(tid) {
        return getSaleThreadMetaMap()[String(tid || "")] || null;
    }

    function renderRememberedSalePrice(tid) {
        var badge = document.getElementById("bgshRememberedSalePrice");
        if (!isCurrentThreadConfirmedPurchased()) {
            if (badge) badge.remove();
            return false;
        }
        var info = getRememberedSaleThreadInfo(tid);
        if (!info || !info.priceLabel) {
            if (badge) badge.remove();
            return false;
        }
        var subject = document.getElementById("thread_subject");
        if (!subject || !subject.parentNode) return false;
        if (!badge) {
            badge = document.createElement("span");
            badge.id = "bgshRememberedSalePrice";
            badge.dataset.bgshSalesTid = String(tid);
            styleSalesBadge(badge, false);
            subject.insertAdjacentElement("afterend", badge);
        }
        var badgeText = info.priceLabel + "（已购买）";
        if (badge.textContent !== badgeText) badge.textContent = badgeText;
        badge.title = "购买按钮已消失，且正文已解锁显示 ED2K 链接";
        return true;
    }

    function hasSalePriceMarker(root) {
        if (!root) return false;
        var text = String(root.textContent || "").replace(/\s+/g, " ");
        if (/售\s*价/i.test(text)) return true;
        return Array.from(root.querySelectorAll ? root.querySelectorAll('[title], [alt], [data-title]') : [])
            .some(function(element) {
                var marker = [element.title, element.alt, element.dataset && element.dataset.title]
                    .filter(Boolean).join(" ");
                return /售\s*价/i.test(marker);
            });
    }

    function isPaidThreadLink(link) {
        return hasSalePriceMarker(getThreadSaleMarkerContainer(link));
    }

    function isCurrentPaidThreadPage() {
        var tid = extractTid(window.location.href);
        var controls = findThreadPurchaseControls();
        var firstPost = getPostContainers(document)[0];
        var root = firstPost || document.querySelector("#postlist, .pcb, .locked");
        var text = String(root && root.textContent || "").replace(/\s+/g, " ");
        var detected = controls.length > 0 || hasSalePriceMarker(root) ||
            /本主题需.*支付|购买主题|购买此主题/.test(text);
        if (detected) rememberSaleThreadInfo(tid, root || document);
        return detected || Boolean(getRememberedSaleThreadInfo(tid));
    }

    function getLoadedSaleThreadLinks() {
        var unique = new Map();
        document.querySelectorAll(
            "a.s.xst, a[href*='/thread-'], a[href*='mod=viewthread']"
        ).forEach(function(link) {
            var tid = extractTid(link.href || "");
            if (!tid || !isPaidThreadLink(link)) return;
            rememberSaleThreadInfo(tid, getThreadSaleMarkerContainer(link));
            var key = String(tid);
            var existing = unique.get(key);
            var isPreferredTitle = link.matches("a.s.xst") || Boolean(link.closest("th, h2, h3"));
            var existingIsPreferred = existing &&
                (existing.matches("a.s.xst") || Boolean(existing.closest("th, h2, h3")));
            if (!existing || (isPreferredTitle && !existingIsPreferred)) {
                unique.set(key, link);
            }
        });
        return Array.from(unique.entries());
    }

    async function syncLoadedSaleThreadBuyInfo(settings, options) {
        options = options || {};
        if (!settings.displayThreadBuyInfo && !options.forceRefresh) return { total: 0, updated: 0, failed: 0 };
        var entries = getLoadedSaleThreadLinks();
        var cursor = 0;
        var completed = 0;
        var updated = 0;
        var failed = 0;

        async function worker() {
            while (cursor < entries.length) {
                var entry = entries[cursor++];
                var tid = entry[0];
                var link = entry[1];
                var buyInfo = await getCachedViewpayments(tid, Boolean(options.forceRefresh), true);
                if (buyInfo.state) {
                    renderThreadListSalesBadge(
                        link,
                        tid,
                        buyInfo.dataRowCount,
                        buyInfo.currentUserPurchased
                    );
                    updated++;
                } else {
                    failed++;
                }
                completed++;
                if (typeof options.onProgress === "function") {
                    options.onProgress(completed, entries.length, updated, failed);
                }
                if (cursor < entries.length) await new Promise(function(resolve) { setTimeout(resolve, 100); });
            }
        }

        var workerCount = Math.min(3, entries.length);
        await Promise.all(Array.from({ length: workerCount }, worker));
        return { total: entries.length, updated: updated, failed: failed };
    }

    function createSyncSaleThreadsButton(settings) {
        var button = createButton("syncSaleThreadBuyInfo", "🔄 同步所有出售主题", async function() {
            if (button.disabled) return;
            button.disabled = true;
            var originalText = button.textContent;
            try {
                var result = await syncLoadedSaleThreadBuyInfo(settings, {
                    forceRefresh: true,
                    onProgress: function(done, total) {
                        button.textContent = "⏳ 同步 " + done + "/" + total;
                    }
                });
                if (!result.total) {
                    showToast("当前页面没有可同步的出售主题", "warning");
                } else if (result.failed) {
                    showToast("已同步 " + result.updated + " 个主题，" + result.failed + " 个失败", "warning", 3500);
                } else {
                    showToast("✅ 已同步当前已加载的全部 " + result.updated + " 个出售主题", "success", 3000);
                }
            } finally {
                button.disabled = false;
                button.textContent = originalText;
            }
        });
        button.title = "刷新当前页面已加载的全部出售主题购买人数";
        button.classList.add("bgsh-settings-only-action");
        return button;
    }

    function removeExternalSyncSaleThreadsButton() {
        var existing = document.getElementById("syncSaleThreadBuyInfo");
        if (existing && !existing.closest("#settingsUIContainer")) existing.remove();
        var oldRail = document.getElementById("bgshPersistentSideRail");
        if (oldRail) oldRail.remove();
    }

    function mountSyncSaleThreadsButtonInSettings(settings, settingsContainer) {
        var target = settingsContainer &&
            settingsContainer.querySelector("#bgshSyncSaleThreadsSettingsMount");
        if (!target) return null;
        removeExternalSyncSaleThreadsButton();
        var existing = document.getElementById("syncSaleThreadBuyInfo");
        if (existing) existing.remove();
        var button = createSyncSaleThreadsButton(settings);
        target.appendChild(button);
        return button;
    }
    // #endregion

    // #region 帖子置顶 (保持原样)
    async function getTopicadmin(fid, tid, pid) {
        const infoDefaults = { state: false, action: "", formhash: "", page: "", handlekey: "", error: "" };

        try {
            const formhash = getFormHash();
            const url = `/forum.php?mod=topicadmin&action=stickreply&fid=${fid}&tid=${tid}&handlekey=mods&infloat=yes&nopost=yes&inajax=1`;
            const data = new URLSearchParams();
            data.append("formhash", formhash);
            data.append("optgroup", "");
            data.append("operation", "");
            data.append("listextra", "");
            data.append("page", 1);
            data.append("topiclist[]", pid);

            const request = new Request(url, {
                method: "post",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: data,
            });

            const text = await fetch(request).then((r) => r.text());
            const xml = new DOMParser().parseFromString(text, "text/xml");
            const htmlContent = xml.querySelector("root").textContent;
            const doc = new DOMParser().parseFromString(htmlContent, "text/html");

            if (htmlContent.includes("alert_error")) {
                const alertErrorElement = doc.querySelector(".alert_error");
                const scriptElements = alertErrorElement.querySelectorAll("script");
                scriptElements.forEach((script) => script.remove());
                const errorMessage = alertErrorElement.textContent.trim();
                return { ...infoDefaults, error: errorMessage };
            }

            const element = doc.querySelector("#topicadminform");
            if (!element) {
                return { ...infoDefaults, error: "提取置顶信息失败拉!" };
            }

            const action = element.getAttribute("action").replace(/amp;/g, "") + "&inajax=1";
            const newformhash = element.querySelector('input[name="formhash"]').value;
            const page = element.querySelector('input[name="page"]').value;
            const handlekey = element.querySelector('input[name="handlekey"]').value;

            return { state: true, action, formhash: newformhash, page, handlekey, error: "" };
        } catch (error) {
            showToast("❌ " + error.message, "error");
            return infoDefaults;
        }
    }

    async function topicadmin(pid, stickreply) {
        const tid = extractTid(window.location.href);
        let fid = getFidFromElement();

        if (!fid) {
            showToast("❌ 获取板块ID失败", "error");
            return;
        }

        const topicadminInfo = await getTopicadmin(fid, tid, pid);
        if (!topicadminInfo.state) {
            showToast("❌ " + topicadminInfo.error, "error");
            return;
        }

        const settings = getSettings();
        const topicadminUrl = `/${topicadminInfo.action}`;
        const data = new URLSearchParams();
        data.append("formhash", topicadminInfo.formhash);
        data.append("fid", fid);
        data.append("tid", tid);
        data.append("topiclist[]", pid);
        data.append("page", topicadminInfo.page);
        data.append("handlekey", topicadminInfo.handlekey);
        data.append("stickreply", stickreply);
        data.append("reason", settings.logoText);
        data.append("sendreasonpm", "on");

        const request = new Request(topicadminUrl, {
            method: "post",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: data,
        });

        try {
            const responseText = await fetch(request).then((r) => r.text());
            if (responseText.includes("操作成功 ")) {
                showToast(stickreply == "1" ? "✅ 置顶成功!" : "✅ 取消置顶成功!", "success");
            } else {
                showToast("❌ 置顶失败", "error");
                console.error(responseText);
            }
        } catch (error) {
            showToast("❌ 置顶请求失败", "error");
            console.error(error);
        }
    }
    // #endregion

    // #region 帖子内容页功能 (保持原样)
    function createFastCopyButton() {
        return createButton("fastCopyButton", "📋 复制帖子", function () {
            var content = document.querySelector(".t_f");
            var secondContent = document.querySelectorAll(".t_f")[1];
            var resultHtml = "";
            if (content) {
                resultHtml += processContent(content);
            }
            if (secondContent && secondContent.querySelectorAll("img").length > 3) {
                resultHtml += processContent(secondContent);
            }
            if (resultHtml !== "") {
                copyToClipboard(resultHtml, () => showToast("✅ 内容已复制!", "success"));
            } else {
                showToast("❌ 复制失败: 没有找到相应内容", "error");
            }
        });
    }

    function processContent(content) {
        var html = content.innerHTML;
        var cleanedHtml = removeElementsByClass(html, ["pstatus", "tip_4"],
            ["font", "div", "ignore_js_op", "br", "ol", "li", "strong", "a", "i", "table", "tbody", "tr", "td", "blockquote"],
            ["em"]);
        cleanedHtml = removeNbspAndNewlines(cleanedHtml);
        cleanedHtml = removeElementsByIdPrefix(cleanedHtml, "attach_");
        return cleanedHtml;
    }

    function removeNbspAndNewlines(htmlString) {
        var stringWithoutNbsp = htmlString.replace(/&nbsp;/g, "");
        stringWithoutNbsp = stringWithoutNbsp.replace(/&amp;/g, "");
        stringWithoutNbsp = stringWithoutNbsp.replace(/\n+/g, "\n");
        stringWithoutNbsp = stringWithoutNbsp.replace(/\\t98t/g, "\n");
        return stringWithoutNbsp;
    }

    function removeElementsByClass(htmlString, classList, tagsToRemove, tagsToAllRemove) {
        var parser = new DOMParser();
        var doc = parser.parseFromString(htmlString, "text/html");

        classList.forEach(function (className) {
            var elements = doc.querySelectorAll("." + className);
            elements.forEach(function (element) {
                element.parentNode.removeChild(element);
            });
        });

        tagsToRemove.forEach(function (tagName) {
            var elements = doc.querySelectorAll(tagName);
            elements.forEach(function (element) {
                while (element.firstChild) {
                    element.parentNode.insertBefore(element.firstChild, element);
                }
                element.parentNode.removeChild(element);
            });
        });

        tagsToAllRemove.forEach(function (tagName) {
            var elements = doc.querySelectorAll(tagName);
            elements.forEach(function (element) {
                element.parentNode.removeChild(element);
            });
        });

        var imgElements = doc.querySelectorAll("img");
        imgElements.forEach(function (img) {
            var fileAttr = img.getAttribute("file");
            if (fileAttr) {
                var fileText = (fileAttr.includes("static/image") ? "" : fileAttr) + "\\t98t";
                var textNode = document.createTextNode(fileText);
                img.parentNode.replaceChild(textNode, img);
            } else {
                var srcAttr = img.getAttribute("src");
                if (srcAttr) {
                    var srcText = (srcAttr.includes("static/image") ? "" : srcAttr) + "\\t98t";
                    var textNode1 = document.createTextNode(srcText);
                    img.parentNode.replaceChild(textNode1, img);
                }
            }
        });

        return doc.body.innerHTML;
    }

    function removeElementsByIdPrefix(html, idPrefix) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");
        const elements = doc.querySelectorAll(`[id^="${idPrefix}"]`);
        elements.forEach((element) => element.remove());
        return doc.body.innerHTML;
    }

    // 向 Discuz 回复窗体的编辑器写入文本。scope 可为 document 或元素。
    function applyTextToReplyEditor(scope, text) {
        if (!scope || !scope.querySelector) return false;
        // WYSIWYG 编辑器：消息正文位于 iframe 内可编辑 body（Discuz: #e_iframe / .area iframe）
        var editFrame = scope.querySelector("#e_iframe, .area iframe");
        if (editFrame) {
            var editDoc = null;
            try { editDoc = editFrame.contentDocument; } catch (error) { editDoc = null; }
            if (editDoc && editDoc.body) {
                editDoc.body.innerHTML = text;
                // 通知 Discuz 编辑器同步隐藏域，便于正常提交
                try {
                    if (editDoc.body.dispatchEvent) {
                        editDoc.body.dispatchEvent(new Event("input", { bubbles: true }));
                    }
                    var syncFn = editFrame.contentWindow && editFrame.contentWindow.sync;
                    if (typeof syncFn === "function") syncFn();
                } catch (error) {}
                return true;
            }
        }
        // 简易编辑器：原生 textarea
        var textarea = scope.querySelector("#e_textarea, textarea[name='message'], #fastpostmessage");
        if (textarea) {
            textarea.value = text;
            textarea.dispatchEvent(new Event("input", { bubbles: true }));
            textarea.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
        }
        return false;
    }

    // 「快速回复」点击后轮询回复窗体，把设置中的文本填入文本框
    function fillReplyWindowText() {
        var text = String(getSettings().quickReplyText || "").trim();
        if (!text) return;

        var attempts = 0;
        var timer = setInterval(function() {
            attempts++;
            // Discuz showWindow 生成的对话框容器 id 形如 fwin_reply，内容可能是 iframe 或同文档结构
            var containers = document.querySelectorAll('[id^="fwin_"]');
            for (var i = 0; i < containers.length; i++) {
                var iframe = containers[i].querySelector("iframe");
                var scope = containers[i];
                if (iframe) {
                    try {
                        if (iframe.contentDocument && iframe.contentDocument.body) scope = iframe.contentDocument;
                    } catch (error) { continue; }
                }
                if (applyTextToReplyEditor(scope, text)) {
                    clearInterval(timer);
                    return;
                }
            }
            if (attempts >= 20) clearInterval(timer);   // 约 6 秒后放弃
        }, 300);
    }

    function createFastReplyButton() {
        return createButton("fastReplyButton", "📝 快速回复", function () {
            let fid = getFidFromElement();
            const tid = extractTid(window.location.href);
            showWindow("reply", `forum.php?mod=post&action=reply&fid=${fid}&tid=${tid}`);
            fillReplyWindowText();
        }, "bgsh-quickReplyToPostBtn");
    }

    function createFastPMButton(pid, touid) {
        return createButton("fastPMButton", "💬 快速私信", function () {
            let fid = getFidFromElement();
            const tid = extractTid(window.location.href);
            showWindow("sendpm",
                `home.php?mod=spacecp&ac=pm&op=showmsg&handlekey=showmsg_${touid}&touid=${touid}&pmid=0&daterange=2&pid=${pid}&tid=${tid}`);
        }, "bgsh-fastPMButtonBtn");
    }

    function createViewRatingsButton(pid) {
        return createButton("viewRatingsButton", "⭐ 查看评分", function () {
            let fid = getFidFromElement();
            const tid = extractTid(window.location.href);
            showWindow("viewratings", `forum.php?mod=misc&action=viewratings&tid=${tid}&pid=${pid}`);
        });
    }

    function createPayLogButton(pid) {
        return createButton("payLogButton", "💰 购买记录", function () {
            let fid = getFidFromElement();
            const tid = extractTid(window.location.href);
            showWindow("pay", `forum.php?mod=misc&action=viewpayments&tid=${tid}&pid=${pid}`);
        });
    }

    function createDownButton() {
        return createButton("downButton", "📥 下载附件", function () {
            if (document.getElementById("customModal")) return;

            const spans = document.querySelectorAll('span[id*="attach_"]');
            const lockedDivs = Array.from(document.querySelectorAll("div.locked"))
                .filter((div) => div.textContent.includes("购买"));
            const dls = Array.from(document.querySelectorAll("dl.tattl"))
                .filter((dl) => dl.querySelector("p.attnm"));

            const elements = [...spans, ...dls, ...lockedDivs];

            if (elements.length === 0) {
                showToast("ℹ️ 没有找到任何附件", "info");
                return;
            }

            const result = elements.map((el) => el.outerHTML).join("<br>");

            const modal = document.createElement("div");
            modal.id = "customModal";
            modal.style.cssText = `
                position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%);
                background: rgba(255,248,235,0.92); backdrop-filter: blur(20px);
                padding: 24px; border-radius: 16px;
                box-shadow: 0 32px 80px rgba(0,0,0,0.25);
                width: 80%; max-width: 600px; max-height: 80vh; overflow-y: auto;
                z-index: 100;
                border: 1px solid rgba(255,200,150,0.3);
            `;

            modal.innerHTML = `
                <div style="margin-bottom: 20px;">${result}</div>
                <button id="closeModal" style="padding: 8px 20px; background: linear-gradient(135deg, #ff6b6b, #ee5a24); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500;">关闭</button>
            `;

            document.body.appendChild(modal);
            document.getElementById("closeModal").addEventListener("click", () => modal.remove());
        });
    }

    const BGSH_ED2K_REGEX = /ed2k:\/\/\|file\|[^|\r\n"'<>]+\|\d+\|[a-fA-F0-9]{32}\|(?:(?!\/?ed2k:\/\/)[^|\r\n"'<>]+\|)*\/?/gi;

    function isIOSDevice() {
        return /iPhone|iPod|iPad/i.test(navigator.userAgent) ||
            (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    }

    function decodeEd2kHtmlText(raw) {
        return String(raw || "")
            .replace(/[\u200B-\u200D\uFEFF]/g, "")
            .replace(/&amp;/gi, "&")
            .replace(/&lt;/gi, "<")
            .replace(/&gt;/gi, ">")
            .replace(/&quot;/gi, '"')
            .replace(/&#39;|&apos;/gi, "'")
            .replace(/&nbsp;/gi, " ")
            .replace(/&#(\d+);/g, function(_, dec) {
                var code = parseInt(dec, 10);
                return Number.isFinite(code) ? String.fromCharCode(code) : _;
            })
            .replace(/&#x([0-9a-fA-F]+);/g, function(_, hex) {
                var code = parseInt(hex, 16);
                return Number.isFinite(code) ? String.fromCharCode(code) : _;
            });
    }

    function normalizeExtractedEd2kLink(rawLink) {
        var link = decodeEd2kHtmlText(rawLink).trim();
        link = link.replace(/^[（(【\[\s]+|[）)】\]\s，。；、]+$/g, "");
        if (!link) return "";
        if (link.endsWith("|")) link += "/";
        if (!/^ed2k:\/\/\|file\|[^|\r\n"'<>]+\|\d+\|[a-fA-F0-9]{32}\|(?:[^|\r\n"'<>]+\|)*\/$/i.test(link)) {
            return "";
        }
        return link;
    }

    function getEd2kDedupKey(link) {
        var parts = String(link || "").split("|");
        if (parts.length >= 5 && /^\d+$/.test(parts[3]) && /^[a-fA-F0-9]{32}$/.test(parts[4])) {
            return parts[3] + "|" + parts[4].toLowerCase();
        }
        return String(link || "").toLowerCase();
    }

    function extractEd2kLinksFromText(rawText, targetList, seenSet) {
        var links = targetList || [];
        var seen = seenSet || new Set();
        var decoded = decodeEd2kHtmlText(rawText);
        if (!decoded) return links;
        BGSH_ED2K_REGEX.lastIndex = 0;
        var match;
        while ((match = BGSH_ED2K_REGEX.exec(decoded)) !== null) {
            var normalized = normalizeExtractedEd2kLink(match[0]);
            if (!normalized) continue;
            var key = getEd2kDedupKey(normalized);
            if (!seen.has(key)) {
                seen.add(key);
                links.push(normalized);
            }
        }
        return links;
    }

    function extractEd2kLinksFromDocument(doc) {
        var rootDoc = doc || document;
        var links = [];
        var seen = new Set();

        var containers = rootDoc.querySelectorAll(
            '.blockcode li, .blockcode, [id^="postmessage_"], .t_f, .pcb, .showhide, .quote, pre, code, textarea, a[href^="ed2k:" i]'
        );
        containers.forEach(function(el) {
            if (el.closest && el.closest("#settingsUIContainer, #customModal, #tm115_archive_card, .tm115-modal-mask")) {
                return;
            }
            if (el.value) extractEd2kLinksFromText(el.value, links, seen);
            if (el.innerHTML) {
                var lineSeparated = el.innerHTML
                    .replace(/<br\s*\/?>|<\/(?:li|p|div|tr|blockquote|pre)>/gi, "\n")
                    .replace(/<[^>]+>/g, "");
                extractEd2kLinksFromText(lineSeparated, links, seen);
            }
            if (el.textContent) extractEd2kLinksFromText(el.textContent, links, seen);
            if (el.getAttribute) {
                var href = el.getAttribute("href");
                if (href) extractEd2kLinksFromText(href, links, seen);
            }
        });

        var htmlSource = rootDoc.documentElement ? rootDoc.documentElement.outerHTML : (rootDoc.body ? rootDoc.body.innerHTML : "");
        if (htmlSource) {
            extractEd2kLinksFromText(htmlSource, links, seen);
        }

        return links;
    }

    function cleanPostAttachmentUrl(url, baseUrl) {
        try {
            var u = new URL(url, baseUrl || window.location.href);
            if (/mod=attachment/i.test(u.search)) {
                u.searchParams.delete("mobile");
            }
            return u.href;
        } catch (e) {
            return url || "";
        }
    }

    function findPostTxtAttachmentUrls(doc, baseUrl) {
        var rootDoc = doc || document;
        var base = baseUrl || window.location.href;
        var urls = [];
        var seen = new Set();
        Array.from(rootDoc.querySelectorAll("a[href]")).forEach(function(a) {
            if (a.closest && a.closest("#settingsUIContainer, #customModal, #tm115_archive_card, .tm115-modal-mask")) {
                return;
            }
            var href = a.getAttribute("href") || "";
            if (!href || /^(?:javascript:|#)/i.test(href)) return;
            var textContent = (a.textContent || "").toLowerCase();
            var nearText = (a.parentElement && a.parentElement.textContent ? a.parentElement.textContent : "").toLowerCase();
            var isTxt = (href.indexOf("mod=attachment") !== -1 && (textContent.indexOf(".txt") !== -1 || nearText.indexOf(".txt") !== -1)) ||
                href.toLowerCase().endsWith(".txt");
            if (!isTxt) return;
            var cleaned = cleanPostAttachmentUrl(href, base);
            if (cleaned && !seen.has(cleaned)) {
                seen.add(cleaned);
                urls.push(cleaned);
            }
        });
        return urls;
    }

    async function fetchPostTxtAttachmentContent(url, refererUrl) {
        var controller = new AbortController();
        var timer = setTimeout(function() { controller.abort(); }, 12000);
        try {
            var opts = {
                method: "GET",
                credentials: "include",
                signal: controller.signal
            };
            if (refererUrl) {
                try {
                    var ref = new URL(refererUrl, window.location.href);
                    if (ref.origin === window.location.origin) {
                        opts.referrer = ref.href;
                    }
                } catch (e) {}
            }
            var res = await fetch(url, opts);
            if (!res.ok) throw new Error("HTTP " + res.status);
            var buf = await res.arrayBuffer();
            try {
                return new TextDecoder("utf-8", { fatal: true }).decode(buf);
            } catch (e) {
                return new TextDecoder("gb18030").decode(buf);
            }
        } finally {
            clearTimeout(timer);
        }
    }

    function syncExecCommandCopy(content) {
        var ta = document.createElement("textarea");
        ta.value = content;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;font-size:16px;border:0;padding:0;margin:0;";
        (document.body || document.documentElement).appendChild(ta);
        ta.focus({ preventScroll: true });
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = false;
        try {
            ok = document.execCommand("copy");
        } catch (e) {
            ok = false;
        }
        ta.remove();
        return ok;
    }

    async function copyEd2kTextToClipboard(content) {
        var syncOk = syncExecCommandCopy(content);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            try {
                await navigator.clipboard.writeText(content);
                return true;
            } catch (e) {}
        }
        if (syncOk) return true;
        if (typeof GM_setClipboard === "function") {
            try {
                await GM_setClipboard(content);
                if (!isIOSDevice()) return true;
            } catch (e) {}
        }
        throw new Error("clipboard unavailable");
    }

    function createCopyCodeButton() {
        var pendingManualCopy = null;
        var defaultBtnText = "📋 复制代码";
        var btn = createButton("copyCodeButton", defaultBtnText, async function () {
            if (pendingManualCopy) {
                var manualPayload = pendingManualCopy;
                pendingManualCopy = null;
                btn.textContent = defaultBtnText;
                var syncCopied = syncExecCommandCopy(manualPayload.text);
                if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
                    navigator.clipboard.writeText(manualPayload.text).catch(function() {});
                }
                if (!isIOSDevice() && typeof GM_setClipboard === "function") {
                    try { GM_setClipboard(manualPayload.text); } catch (e) {}
                }
                if (syncCopied || (navigator.clipboard && typeof navigator.clipboard.writeText === "function")) {
                    showToast("✅ 已复制 " + manualPayload.count + " 条 ED2K 链接!", "success");
                } else {
                    showToast("❌ 复制失败，请检查剪贴板权限", "error");
                }
                return;
            }

            var pageEd2kLinks = extractEd2kLinksFromDocument(document);
            var txtUrls = findPostTxtAttachmentUrls(document, window.location.href);

            // 1) 无 TXT 附件时走 0 延迟同步通道（100% 保留 iOS Safari 点击手势剪贴板权限）
            if (txtUrls.length === 0) {
                if (pageEd2kLinks.length === 0) {
                    showToast("⚠️ 当前帖子未找到 ED2K 链接", "warning");
                    return;
                }
                var directText = pageEd2kLinks.join("\n");
                try {
                    await copyEd2kTextToClipboard(directText);
                    showToast("✅ 已复制 " + pageEd2kLinks.length + " 条 ED2K 链接!", "success");
                } catch (err) {
                    errorLog("复制 ED2K 链接失败:", err);
                    showToast("❌ 复制失败，请检查剪贴板权限", "error");
                }
                return;
            }

            // 2) 含 TXT 附件时：在首个 await 前同步注册 ClipboardItem Promise，保留 iOS Safari 剪贴板授权
            var resolveClipBlob = null;
            var rejectClipBlob = null;
            var asyncClipboardTask = null;

            if (typeof ClipboardItem !== "undefined" && navigator.clipboard && typeof navigator.clipboard.write === "function") {
                var blobPromise = new Promise(function(resolve, reject) {
                    resolveClipBlob = resolve;
                    rejectClipBlob = reject;
                });
                blobPromise.catch(function() {});
                try {
                    asyncClipboardTask = navigator.clipboard.write([
                        new ClipboardItem({ "text/plain": blobPromise })
                    ]);
                    asyncClipboardTask.catch(function() {});
                } catch (e) {
                    asyncClipboardTask = null;
                    resolveClipBlob = null;
                    rejectClipBlob = null;
                }
            }

            btn.disabled = true;
            btn.textContent = "⏳ 提取中...";

            var allLinks = [];
            var seen = new Set();
            pageEd2kLinks.forEach(function(link) {
                var key = getEd2kDedupKey(link);
                if (!seen.has(key)) {
                    seen.add(key);
                    allLinks.push(link);
                }
            });

            for (var i = 0; i < txtUrls.length; i++) {
                var txtUrl = txtUrls[i];
                try {
                    var txtContent = await fetchPostTxtAttachmentContent(txtUrl, window.location.href);
                    var beforeCount = allLinks.length;
                    extractEd2kLinksFromText(txtContent, allLinks, seen);

                    var checkLower = String(txtContent || "").trim().toLowerCase();
                    if (allLinks.length === beforeCount && (checkLower.startsWith("<!doctype") || checkLower.startsWith("<html"))) {
                        var subDoc = new DOMParser().parseFromString(txtContent, "text/html");
                        var subLink = Array.from(subDoc.querySelectorAll("a[href]")).find(function(a) {
                            var h = a.getAttribute("href") || "";
                            return h.indexOf("mod=attachment") !== -1 || h.toLowerCase().endsWith(".txt");
                        });
                        if (subLink) {
                            var realUrl = cleanPostAttachmentUrl(subLink.getAttribute("href"), txtUrl);
                            if (realUrl && realUrl !== txtUrl) {
                                var realContent = await fetchPostTxtAttachmentContent(realUrl, txtUrl);
                                extractEd2kLinksFromText(realContent, allLinks, seen);
                            }
                        }
                    }
                } catch (err) {
                    debugLog("TXT 附件提取 ED2K 失败:", txtUrl, err);
                }
            }

            btn.disabled = false;
            btn.textContent = defaultBtnText;

            if (allLinks.length === 0) {
                if (rejectClipBlob) rejectClipBlob(new Error("empty"));
                showToast("⚠️ 当前帖子未找到 ED2K 链接", "warning");
                return;
            }

            var resultText = allLinks.join("\n");
            var copied = false;

            if (asyncClipboardTask && resolveClipBlob) {
                try {
                    resolveClipBlob(new Blob([resultText], { type: "text/plain" }));
                    await asyncClipboardTask;
                    copied = true;
                } catch (e) {
                    debugLog("ClipboardItem 异步复制未通过:", e);
                }
            }

            if (!copied) {
                if (syncExecCommandCopy(resultText)) {
                    copied = true;
                } else if (typeof GM_setClipboard === "function") {
                    try {
                        await GM_setClipboard(resultText);
                        if (!isIOSDevice()) copied = true;
                    } catch (e) {}
                }
            }

            if (copied) {
                showToast("✅ 已复制 " + allLinks.length + " 条 ED2K 链接!", "success");
            } else if (isIOSDevice()) {
                pendingManualCopy = { text: resultText, count: allLinks.length };
                btn.textContent = "📋 点此复制(" + allLinks.length + ")";
                showToast("ℹ️ 已提取 " + allLinks.length + " 条 ED2K，请再点一次「复制代码」写入剪贴板", "info");
            } else {
                showToast("❌ 复制失败，请检查剪贴板权限", "error");
            }
        });
        return btn;
    }

    function createQuickGradeButton(tid, pid) {
        return createButton("quickGradeButton", "⭐ 一键评分", () => gradeManual(tid, pid), "bgsh-quickGradeToPostBtn");
    }

    function createQuickStarButton() {
        var button = createButton("quickStarButton", "☆ 收藏主题", async function() {
            var current = getCurrentThreadFavorite();
            if (!current) {
                star(renderThreadFavoriteState);
                return;
            }
            var favid = current[0];
            if (!/^\d+$/.test(String(favid))) {
                showToast("该收藏缺少服务器编号，请在收藏夹页面取消", "warning");
                return;
            }
            button.disabled = true;
            button.textContent = "⏳ 取消中";
            if (await executeDeleteRequest(favid)) {
                delete favCache[favid];
                saveFavoriteData();
                showToast("已取消收藏", "success");
            } else {
                showToast("取消收藏失败", "error");
            }
            button.disabled = false;
            renderThreadFavoriteState();
        });
        setTimeout(renderThreadFavoriteState, 0);
        return button;
    }

    function getFollowedAuthors() {
        var value = GM_getValue("followedAuthors", []);
        if (typeof value === "string") {
            try { value = JSON.parse(value); }
            catch (error) { value = value.split(/\r?\n/); }
        }
        if (!Array.isArray(value)) value = [];
        return Array.from(new Set(value.map(function(name) {
            return String(name || "").trim();
        }).filter(Boolean)));
    }

    const FOLLOW_AUTHOR_GROUPS_KEY = "bgshFollowAuthorGroups";
    const FOLLOW_AUTHOR_CUSTOM_GROUPS_KEY = "bgshFollowAuthorCustomGroups";
    const FOLLOW_AUTHOR_GROUP_DEFINITIONS = [
        { id: "premium", name: "优质资源作者", icon: "🏆" },
        { id: "regular", name: "常规关注作者", icon: "👤" }
    ];

    function getFollowAuthorCustomGroups() {
        var stored = GM_getValue(FOLLOW_AUTHOR_CUSTOM_GROUPS_KEY, []);
        if (!Array.isArray(stored)) stored = [];
        var seenIds = new Set();
        var seenNames = new Set(FOLLOW_AUTHOR_GROUP_DEFINITIONS.map(function(group) {
            return group.name.toLocaleLowerCase();
        }));
        return stored.map(function(group) {
            var id = String(group && group.id || "").trim();
            var name = String(group && group.name || "").replace(/\s+/g, " ").trim().slice(0, 30);
            var normalizedName = name.toLocaleLowerCase();
            if (!/^custom_[a-z0-9_]+$/i.test(id) || !name || seenIds.has(id) || seenNames.has(normalizedName)) return null;
            seenIds.add(id);
            seenNames.add(normalizedName);
            return { id: id, name: name, icon: "📁", custom: true };
        }).filter(Boolean);
    }

    function saveFollowAuthorCustomGroups(groups) {
        GM_setValue(FOLLOW_AUTHOR_CUSTOM_GROUPS_KEY, (groups || []).map(function(group) {
            return { id: group.id, name: group.name };
        }));
    }

    function getFollowAuthorGroupDefinitions() {
        return FOLLOW_AUTHOR_GROUP_DEFINITIONS.concat(getFollowAuthorCustomGroups());
    }

    function createFollowAuthorCustomGroup(groupName) {
        var name = String(groupName || "").replace(/\s+/g, " ").trim().slice(0, 30);
        if (!name) return { group: null, reason: "empty" };
        var definitions = getFollowAuthorGroupDefinitions();
        var duplicate = definitions.find(function(group) {
            return group.name.toLocaleLowerCase() === name.toLocaleLowerCase();
        });
        if (duplicate) return { group: duplicate, reason: "duplicate" };
        var customGroups = getFollowAuthorCustomGroups();
        var id = "custom_" + Date.now().toString(36);
        while (definitions.some(function(group) { return group.id === id; })) id += "_1";
        var group = { id: id, name: name, icon: "📁", custom: true };
        customGroups.push(group);
        saveFollowAuthorCustomGroups(customGroups);
        return { group: group, reason: "created" };
    }

    function removeFollowAuthorCustomGroup(groupId) {
        var customGroups = getFollowAuthorCustomGroups();
        var target = customGroups.find(function(group) { return group.id === groupId; });
        if (!target) return null;
        saveFollowAuthorCustomGroups(customGroups.filter(function(group) { return group.id !== groupId; }));
        return target;
    }

    function getFollowAuthorGroupAssignments(authors) {
        var stored = GM_getValue(FOLLOW_AUTHOR_GROUPS_KEY, {});
        if (!stored || typeof stored !== "object" || Array.isArray(stored)) stored = {};
        var validGroupIds = new Set(getFollowAuthorGroupDefinitions().map(function(group) { return group.id; }));
        var validAuthors = new Set((authors || getFollowedAuthors()).map(function(author) {
            return author.toLocaleLowerCase();
        }));
        var normalized = {};
        validAuthors.forEach(function(key) {
            normalized[key] = validGroupIds.has(stored[key]) ? stored[key] : "regular";
        });
        return normalized;
    }

    function saveFollowAuthorGroupAssignments(assignments) {
        GM_setValue(FOLLOW_AUTHOR_GROUPS_KEY, assignments || {});
    }

    function syncFollowAuthorGroupAssignments(authors) {
        var normalized = getFollowAuthorGroupAssignments(authors);
        saveFollowAuthorGroupAssignments(normalized);
        return normalized;
    }

    function setFollowAuthorGroup(author, groupId, assignments) {
        var map = assignments || getFollowAuthorGroupAssignments();
        var validGroupIds = new Set(getFollowAuthorGroupDefinitions().map(function(group) { return group.id; }));
        map[String(author || "").toLocaleLowerCase()] = validGroupIds.has(groupId) ? groupId : "regular";
        saveFollowAuthorGroupAssignments(map);
        return map;
    }

    function removeFollowAuthorGroup(author, assignments) {
        var map = assignments || getFollowAuthorGroupAssignments();
        delete map[String(author || "").toLocaleLowerCase()];
        saveFollowAuthorGroupAssignments(map);
        return map;
    }

    function getAuthorThreadsURL(author) {
        var url = new URL(baseURL + "/home.php");
        url.searchParams.set("mod", "space");
        url.searchParams.set("username", author);
        url.searchParams.set("do", "thread");
        url.searchParams.set("view", "me");
        url.searchParams.set("type", "thread");
        url.searchParams.set("from", "space");
        return url.href;
    }

    function getLocalDateKey(date) {
        var value = date || new Date();
        return value.getFullYear() + "-" +
            String(value.getMonth() + 1).padStart(2, "0") + "-" +
            String(value.getDate()).padStart(2, "0");
    }

    function isTodayForumDate(value) {
        var text = String(value || "").trim();
        if (!text) return false;
        var now = new Date();
        var start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        var end = start + 86400000;
        if (/今天|刚刚/.test(text)) return true;
        var relative = text.match(/(\d+)\s*(秒|分钟|小时)前/);
        if (relative) {
            var unit = relative[2] === "秒" ? 1000 : relative[2] === "分钟" ? 60000 : 3600000;
            var relativeTime = Date.now() - parseInt(relative[1], 10) * unit;
            return relativeTime >= start && relativeTime < end;
        }
        var fullDate = text.match(/(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
        if (fullDate) {
            return Number(fullDate[1]) === now.getFullYear() &&
                Number(fullDate[2]) === now.getMonth() + 1 &&
                Number(fullDate[3]) === now.getDate();
        }
        var shortDate = text.match(/(?:^|\s)(\d{1,2})[-/.月](\d{1,2})(?:日|\s|$)/);
        return Boolean(shortDate &&
            Number(shortDate[1]) === now.getMonth() + 1 &&
            Number(shortDate[2]) === now.getDate());
    }

    function countTodayAuthorThreads(html) {
        return extractTodayAuthorThreadInfo(html).length;
    }

    function parseAuthorThreadTime(value) {
        var text = String(value || "").trim();
        var now = new Date();
        if (/刚刚/.test(text)) return Date.now();
        var relative = text.match(/(\d+)\s*(秒|分钟|小时)前/);
        if (relative) {
            var unit = relative[2] === "秒" ? 1000 : relative[2] === "分钟" ? 60000 : 3600000;
            return Date.now() - parseInt(relative[1], 10) * unit;
        }
        var clock = text.match(/(?:今天|刚刚)?\s*(\d{1,2}):(\d{2})/);
        if (clock && /(?:今天|刚刚)/.test(text)) {
            return new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(clock[1]), Number(clock[2])).getTime();
        }
        var normalized = text.replace(/[年\/]/g, "-").replace(/月/g, "-").replace(/日/g, " ").replace(/\./g, "-");
        var parsed = Date.parse(normalized);
        return Number.isFinite(parsed) ? parsed : 0;
    }

    function extractTodayAuthorThreadInfo(html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var links = Array.from(doc.querySelectorAll(
            "#delform a.xst, #threadlisttableid a.xst, #threadlist a.xst, " +
            ".tl a.xst, .threadlist a.xst"
        ));
        var seen = new Set();
        var result = [];
        links.forEach(function(link) {
            // 只接受主题列表的标题链接；回帖定位、评论和跳转链接一律不计数。
            var rawHref = link.getAttribute("href") || "";
            if (!rawHref || /(?:[?&]pid=|[?&]goto=findpost|[?&]mod=redirect|#pid)/i.test(rawHref)) return;
            var tid = extractTid(link.href);
            if (!tid || seen.has(tid)) return;
            var row = link.closest(
                "tr, tbody[id^='normalthread_'], tbody[id^='stickthread_'], " +
                "tbody[id^='thread_'], li.thread-item, .thread-item"
            );
            if (!row) return;
            var byCells = row.querySelectorAll("td.by");
            // Discuz 主题列表中第一个 td.by 是发帖作者/发布时间，后一个是最后回复。
            // 找不到发布时间栏时不使用整行文字兜底，避免把回复时间误算成发帖时间。
            if (!byCells.length) return;
            var dateHost = byCells[0];
            var dateNode = dateHost.querySelector("span[title], time[datetime], em span, em, time");
            var dateText = dateNode
                ? dateNode.getAttribute("title") || dateNode.getAttribute("datetime") || dateNode.textContent
                : dateHost.textContent;
            if (isTodayForumDate(dateText)) {
                seen.add(tid);
                result.push({
                    tid: String(tid),
                    title: String(link.textContent || "").replace(/\s+/g, " ").trim() || "无标题",
                    url: normalizeURL(link.href),
                    timeText: String(dateText || "").trim(),
                    timestamp: parseAuthorThreadTime(dateText)
                });
            }
        });
        result.sort(function(a, b) { return b.timestamp - a.timestamp; });
        return result;
    }

    async function getAuthorTodayUpdateInfo(author) {
        var cache = getJSONValue("bgshAuthorTodayThreadInfoCacheV3", {});
        if (!cache || typeof cache !== "object" || Array.isArray(cache)) cache = {};
        var key = "author:" + author.toLocaleLowerCase();
        var today = getLocalDateKey();
        var cached = cache[key];
        if (cached && cached.date === today && Date.now() - Number(cached.time || 0) < 15 * 60 * 1000) {
            return {
                count: Number(cached.count) || 0,
                latestTime: Number(cached.latestTime) || 0,
                latestTitles: Array.isArray(cached.latestTitles) ? cached.latestTitles : [],
                latestTids: Array.isArray(cached.latestTids) ? cached.latestTids : []
            };
        }
        var html = await fetchText(getAuthorThreadsURL(author), {}, 10000);
        if (/过于?频繁|间隔.*秒|请稍后/i.test(html)) throw new Error("网站限制访问频率");
        var items = extractTodayAuthorThreadInfo(html);
        var info = {
            count: items.length,
            latestTime: items.length ? items[0].timestamp : 0,
            latestTitles: items.slice(0, 5).map(function(item) { return item.title; }),
            latestTids: items.slice(0, 20).map(function(item) { return item.tid; })
        };
        // 并发统计时重新读取最新缓存，避免不同作者的结果互相覆盖。
        cache = getJSONValue("bgshAuthorTodayThreadInfoCacheV3", {});
        if (!cache || typeof cache !== "object" || Array.isArray(cache)) cache = {};
        cache[key] = { date: today, time: Date.now(), count: info.count, latestTime: info.latestTime, latestTitles: info.latestTitles, latestTids: info.latestTids };
        setJSONValue("bgshAuthorTodayThreadInfoCacheV3", cache);
        return info;
    }

    async function getAuthorTodayUpdateCount(author) {
        return (await getAuthorTodayUpdateInfo(author)).count;
    }

    const FOLLOWED_AUTHOR_SEEN_KEY = "bgshFollowAuthorSeenUpdatesV1";

    function getFollowedAuthorUpdateSignature(info) {
        if (!info || Number(info.count || 0) <= 0) return "";
        var latestTids = Array.isArray(info.latestTids) ? info.latestTids.filter(Boolean) : [];
        var latestTitle = Array.isArray(info.latestTitles) && info.latestTitles.length
            ? String(info.latestTitles[0])
            : "";
        return [
            getLocalDateKey(),
            Number(info.count || 0),
            latestTids.length ? latestTids.join(",") : latestTitle
        ].join("|");
    }

    function getFollowedAuthorSeenUpdates() {
        var value = getJSONValue(FOLLOWED_AUTHOR_SEEN_KEY, {});
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    }

    function isFollowedAuthorUpdateUnread(author, info) {
        var signature = getFollowedAuthorUpdateSignature(info);
        if (!signature) return false;
        var seen = getFollowedAuthorSeenUpdates();
        return seen[String(author || "").toLocaleLowerCase()] !== signature;
    }

    function markFollowedAuthorUpdateSeen(author, info) {
        var signature = getFollowedAuthorUpdateSignature(info);
        if (!signature) return;
        var seen = getFollowedAuthorSeenUpdates();
        seen[String(author || "").toLocaleLowerCase()] = signature;
        setJSONValue(FOLLOWED_AUTHOR_SEEN_KEY, seen);
    }

    function clearFollowedAuthorSeenUpdate(author) {
        var seen = getFollowedAuthorSeenUpdates();
        var key = String(author || "").toLocaleLowerCase();
        if (!Object.prototype.hasOwnProperty.call(seen, key)) return;
        delete seen[key];
        setJSONValue(FOLLOWED_AUTHOR_SEEN_KEY, seen);
    }

    function renderFollowedAuthorBadge(badge, author, info, unread) {
        if (!badge) return;
        var count = Number(info && info.count || 0);
        badge.textContent = String(count);
        badge.style.display = "inline-flex";
        badge.style.opacity = count > 0 ? "1" : ".58";
        badge.style.background = unread ? "#e52424" : (count > 0 ? "#f7971e" : "#9b8b7a");
        badge.style.color = "#fff";
        badge.style.boxShadow = unread ? "0 0 0 3px rgba(229,36,36,.16), 0 2px 8px rgba(229,36,36,.38)" : "none";
        badge.dataset.unread = unread ? "1" : "0";
        var titlePreview = info && info.latestTitles && info.latestTitles.length
            ? "\n最新主题：\n" + info.latestTitles.map(function(title, index) { return (index + 1) + ". " + title; }).join("\n")
            : "\n今日暂无新主题";
        badge.title = author + " 今天新发 " + count + " 个主题" +
            (unread ? "（有未读更新，点击作者查看后标记已读）" : "") + titlePreview;
    }

    async function loadFollowedAuthorTodayCounts(authors, badgeMap, itemMap, onUpdated) {
        var queue = authors.slice();
        var worker = async function() {
            while (queue.length) {
                var author = queue.shift();
                var badge = badgeMap.get(author);
                try {
                    var info = await getAuthorTodayUpdateInfo(author);
                    if (!badge || !badge.isConnected) continue;
                    var unread = isFollowedAuthorUpdateUnread(author, info);
                    renderFollowedAuthorBadge(badge, author, info, unread);
                    var item = itemMap && itemMap.get(author);
                    if (item) {
                        item.dataset.updateTime = String(info.latestTime || 0);
                        item.dataset.updateCount = String(info.count || 0);
                        item.dataset.updateUnread = unread ? "1" : "0";
                        item.__bgshAuthorUpdateInfo = info;
                        item.title = badge.title;
                        var authorLink = item.querySelector ? item.querySelector("a") : null;
                        if (authorLink) authorLink.title = badge.title;
                    }
                    if (typeof onUpdated === "function") onUpdated(author, info);
                } catch (error) {
                    if (badge && badge.isConnected) { badge.textContent = "!"; badge.title = "统计失败，请稍后重试"; }
                    debugLog("统计作者今日更新失败:", author, error);
                }
            }
        };
        var workers = [];
        for (var i = 0; i < Math.min(3, authors.length); i++) workers.push(worker());
        await Promise.all(workers);
    }

    function showFollowedAuthorsDialog() {
        var old = document.getElementById("bgshFollowAuthorsDialog");
        if (old) old.remove();

        var authors = getFollowedAuthors();
        var groupDefinitions = getFollowAuthorGroupDefinitions();
        var assignments = syncFollowAuthorGroupAssignments(authors);
        var sortByUpdate = GM_getValue("bgshFollowAuthorsSortByUpdate", false) === true;
        var expandedGroups = GM_getValue("bgshFollowAuthorExpandedGroups", { premium: true, regular: true });
        if (!expandedGroups || typeof expandedGroups !== "object") expandedGroups = { premium: true, regular: true };

        var overlay = createElement("div", { id: "bgshFollowAuthorsDialog", className: "bgsh-dialog-overlay" });
        var dialog = createElement("div", { className: "bgsh-dialog" });
        dialog.style.width = "560px";
        dialog.style.maxWidth = "94vw";

        var header = createElement("div", { className: "bgsh-dialog-header" });
        var title = createElement("div", { className: "bgsh-dialog-title", text: "👥 关注作者（" + authors.length + "）" });
        var closeButton = createElement("button", { className: "bgsh-dialog-close", text: "×", attrs: { type: "button" } });
        header.append(title, closeButton);

        var body = createElement("div", { className: "bgsh-dialog-body" });
        var actions = createElement("div");
        Object.assign(actions.style, { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "10px" });
        var dragHint = createElement("span", { text: "拖动作者卡片可切换分组" });
        Object.assign(dragHint.style, { color: "#9a6a35", fontSize: "12px" });
        var actionButtons = createElement("div");
        Object.assign(actionButtons.style, { display: "flex", gap: "8px" });
        var sortButton = createElement("button", { className: "bgsh-customBtn", text: sortByUpdate ? "✓ 已按更新时间" : "⏱️ 按更新时间排序" });
        var clearButton = createElement("button", { className: "bgsh-customBtn", text: "🧹 清空关注" });
        [sortButton, clearButton].forEach(function(button) {
            Object.assign(button.style, { width: "auto", margin: "0", padding: "5px 10px", fontSize: "12px" });
        });
        clearButton.style.background = "linear-gradient(135deg,#ff5a36,#d93025)";
        clearButton.style.color = "#fff";
        actionButtons.append(sortButton, clearButton);
        actions.append(dragHint, actionButtons);
        body.appendChild(actions);

        var groupCreator = createElement("div");
        Object.assign(groupCreator.style, { display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" });
        var groupNameInput = createElement("input", {
            attrs: { type: "text", maxlength: "30", placeholder: "输入自定义分组名" }
        });
        Object.assign(groupNameInput.style, { flex: "1", minWidth: "0", padding: "7px 10px", border: "1px solid rgba(247,151,30,.38)", borderRadius: "8px", outline: "none" });
        var createGroupButton = createElement("button", { className: "bgsh-customBtn", text: "➕ 新建分组", attrs: { type: "button" } });
        Object.assign(createGroupButton.style, { width: "auto", margin: "0", padding: "7px 12px", fontSize: "12px", flexShrink: "0" });
        groupCreator.append(groupNameInput, createGroupButton);
        body.appendChild(groupCreator);

        var groupContainer = createElement("div");
        Object.assign(groupContainer.style, { display: "flex", flexDirection: "column", gap: "10px", maxHeight: "460px", overflowY: "auto", paddingRight: "2px" });
        var groupListMap = new Map();
        var groupCountMap = new Map();
        var groupEmptyMap = new Map();
        var badgeMap = new Map();
        var itemMap = new Map();
        var emptyAll = createElement("div", { text: "暂无关注作者，请在设置 → 功能中添加作者名字。" });
        Object.assign(emptyAll.style, { display: "none", padding: "28px 10px", textAlign: "center", color: "#999" });
        body.append(emptyAll, groupContainer);

        function saveExpandedGroups() {
            GM_setValue("bgshFollowAuthorExpandedGroups", expandedGroups);
        }

        function handleGroupDrop(event, groupId) {
            event.preventDefault();
            var author = event.dataTransfer.getData("text/bgsh-follow-author") || event.dataTransfer.getData("text/plain");
            if (!author || !itemMap.has(author)) return;
            var previous = assignments[author.toLocaleLowerCase()] || "regular";
            if (previous === groupId) return;
            assignments = setFollowAuthorGroup(author, groupId, assignments);
            sortAuthorElements();
            var group = groupDefinitions.find(function(item) { return item.id === groupId; });
            showToast("已将 " + author + " 移至“" + group.name + "”", "success", 1800);
        }

        function renderGroupSection(group) {
            if (!group || groupListMap.has(group.id)) return;
            var section = createElement("section");
            section.dataset.groupId = group.id;
            Object.assign(section.style, { border: "1px solid rgba(247,151,30,.26)", borderRadius: "11px", background: "rgba(255,248,235,.18)", overflow: "hidden" });
            var groupHeader = createElement("div");
            Object.assign(groupHeader.style, { display: "flex", alignItems: "stretch", width: "100%", color: "#7a4615", background: "linear-gradient(135deg,rgba(255,106,0,.15),rgba(255,157,0,.08))", fontWeight: "800" });
            var groupToggle = createElement("button", { attrs: { type: "button" } });
            Object.assign(groupToggle.style, { display: "flex", alignItems: "center", justifyContent: "space-between", flex: "1", minWidth: "0", padding: "9px 11px", border: "0", cursor: "pointer", color: "inherit", background: "transparent", fontWeight: "inherit" });
            var groupName = createElement("span", { text: group.icon + " " + group.name });
            var groupMeta = createElement("span");
            groupToggle.append(groupName, groupMeta);
            groupHeader.appendChild(groupToggle);
            var memberList = createElement("div");
            Object.assign(memberList.style, { display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "8px", padding: "9px" });
            var empty = createElement("div", { text: "暂无成员，可将作者拖到这里" });
            Object.assign(empty.style, { gridColumn: "1 / -1", padding: "12px", textAlign: "center", color: "#aaa", fontSize: "12px" });
            memberList.appendChild(empty);
            groupListMap.set(group.id, memberList);
            groupCountMap.set(group.id, groupMeta);
            groupEmptyMap.set(group.id, empty);

            function updateExpandedState() {
                var expanded = expandedGroups[group.id] !== false;
                memberList.style.display = expanded ? "grid" : "none";
                groupMeta.dataset.expanded = expanded ? "1" : "0";
            }
            groupToggle.addEventListener("click", function() {
                expandedGroups[group.id] = expandedGroups[group.id] === false;
                saveExpandedGroups();
                updateExpandedState();
                renderGroupCounts();
            });
            if (group.custom) {
                var deleteGroupButton = createElement("button", {
                    text: "🗑️",
                    title: "删除分组“" + group.name + "”",
                    attrs: { type: "button", "aria-label": "删除分组“" + group.name + "”" }
                });
                Object.assign(deleteGroupButton.style, { flex: "0 0 auto", width: "38px", padding: "0", border: "0", borderLeft: "1px solid rgba(247,151,30,.22)", cursor: "pointer", color: "#c4472d", background: "rgba(255,255,255,.18)", fontSize: "14px" });
                deleteGroupButton.addEventListener("click", function(event) {
                    event.preventDefault();
                    event.stopPropagation();
                    var affectedAuthors = authors.filter(function(author) {
                        return (assignments[author.toLocaleLowerCase()] || "regular") === group.id;
                    });
                    var message = "确定删除分组“" + group.name + "”吗？";
                    if (affectedAuthors.length) message += "\n该组的 " + affectedAuthors.length + " 位作者将移回“常规关注作者”。";
                    if (!window.confirm(message)) return;

                    affectedAuthors.forEach(function(author) {
                        assignments[author.toLocaleLowerCase()] = "regular";
                    });
                    saveFollowAuthorGroupAssignments(assignments);
                    if (!removeFollowAuthorCustomGroup(group.id)) return;
                    groupDefinitions = groupDefinitions.filter(function(item) { return item.id !== group.id; });
                    delete expandedGroups[group.id];
                    saveExpandedGroups();
                    groupListMap.delete(group.id);
                    groupCountMap.delete(group.id);
                    groupEmptyMap.delete(group.id);
                    section.remove();
                    sortAuthorElements();
                    showToast("已删除分组“" + group.name + "”，成员已移回常规关注", "success", 2600);
                });
                groupHeader.appendChild(deleteGroupButton);
            }
            [section, memberList].forEach(function(dropTarget) {
                dropTarget.addEventListener("dragover", function(event) {
                    event.preventDefault();
                    section.style.boxShadow = "0 0 0 2px rgba(255,106,0,.5)";
                });
                dropTarget.addEventListener("dragleave", function(event) {
                    if (!section.contains(event.relatedTarget)) section.style.boxShadow = "none";
                });
                dropTarget.addEventListener("drop", function(event) {
                    section.style.boxShadow = "none";
                    handleGroupDrop(event, group.id);
                });
            });
            section.append(groupHeader, memberList);
            groupContainer.appendChild(section);
            updateExpandedState();
        }

        groupDefinitions.forEach(renderGroupSection);

        function createCustomGroupFromInput() {
            var result = createFollowAuthorCustomGroup(groupNameInput.value);
            if (!result.group) {
                showToast("请输入分组名称", "warning");
                groupNameInput.focus();
                return;
            }
            if (result.reason === "duplicate") {
                showToast("分组“" + result.group.name + "”已存在", "warning");
                groupNameInput.select();
                return;
            }
            groupDefinitions.push(result.group);
            expandedGroups[result.group.id] = true;
            saveExpandedGroups();
            renderGroupSection(result.group);
            groupNameInput.value = "";
            sortAuthorElements();
            showToast("已新建分组：“" + result.group.name + "”", "success", 1800);
        }
        createGroupButton.addEventListener("click", createCustomGroupFromInput);
        groupNameInput.addEventListener("keydown", function(event) {
            if (event.key !== "Enter") return;
            event.preventDefault();
            createCustomGroupFromInput();
        });

        function renderGroupCounts() {
            groupDefinitions.forEach(function(group) {
                var count = authors.filter(function(author) {
                    return (assignments[author.toLocaleLowerCase()] || "regular") === group.id;
                }).length;
                var meta = groupCountMap.get(group.id);
                var expanded = expandedGroups[group.id] !== false;
                if (meta) meta.textContent = (expanded ? "▲" : "▼") + " " + count + " 人";
                var empty = groupEmptyMap.get(group.id);
                if (empty) empty.style.display = count ? "none" : "block";
            });
            emptyAll.style.display = authors.length ? "none" : "block";
            groupContainer.style.display = authors.length ? "flex" : "none";
            title.textContent = "👥 关注作者（" + authors.length + "）";
            clearButton.disabled = !authors.length;
        }

        function compareAuthorItems(left, right) {
            var timeDiff = Number(right.dataset.updateTime || 0) - Number(left.dataset.updateTime || 0);
            if (timeDiff) return timeDiff;
            var countDiff = Number(right.dataset.updateCount || 0) - Number(left.dataset.updateCount || 0);
            if (countDiff) return countDiff;
            return String(left.dataset.author || "").localeCompare(String(right.dataset.author || ""), "zh-CN");
        }

        function sortAuthorElements() {
            groupDefinitions.forEach(function(group) {
                var groupAuthors = authors.filter(function(author) {
                    return (assignments[author.toLocaleLowerCase()] || "regular") === group.id;
                });
                var items = groupAuthors.map(function(author) { return itemMap.get(author); }).filter(Boolean);
                if (sortByUpdate) items.sort(compareAuthorItems);
                var memberList = groupListMap.get(group.id);
                items.forEach(function(item) { memberList.appendChild(item); });
            });
            renderGroupCounts();
        }

        sortButton.addEventListener("click", function() {
            sortByUpdate = !sortByUpdate;
            GM_setValue("bgshFollowAuthorsSortByUpdate", sortByUpdate);
            sortButton.textContent = sortByUpdate ? "✓ 已按更新时间" : "⏱️ 按更新时间排序";
            sortAuthorElements();
        });

        clearButton.addEventListener("click", function() {
            if (!authors.length) return;
            if (!window.confirm("确定清空全部 " + authors.length + " 个关注作者吗？")) return;
            GM_setValue("followedAuthors", []);
            authors.forEach(clearFollowedAuthorSeenUpdate);
            authors = [];
            assignments = {};
            saveFollowAuthorGroupAssignments(assignments);
            itemMap.forEach(function(item) { item.remove(); });
            badgeMap.clear();
            itemMap.clear();
            renderGroupCounts();
            showToast("🧹 已清空全部关注作者", "success");
        });

        authors.forEach(function(author) {
            var item = createElement("div");
            item.dataset.author = author;
            item.dataset.updateTime = "0";
            item.dataset.updateCount = "0";
            item.dataset.updateUnread = "0";
            item.draggable = true;
            Object.assign(item.style, { display: "flex", alignItems: "center", gap: "4px", padding: "4px", border: "1px solid rgba(247,151,30,.22)", borderRadius: "8px", background: "rgba(247,151,30,.08)", overflow: "hidden", whiteSpace: "nowrap", cursor: "grab" });
            var link = createElement("a", { attrs: { href: getAuthorThreadsURL(author), target: "_blank", rel: "noopener noreferrer" }, title: "查看 " + author + " 发表的主题" });
            link.draggable = false;
            Object.assign(link.style, { display: "flex", alignItems: "center", justifyContent: "space-between", flex: "1 1 auto", minWidth: "0", gap: "6px", padding: "5px 6px", color: "#8a5419", textDecoration: "none", overflow: "hidden" });
            var name = createElement("span", { text: "👤 " + author });
            Object.assign(name.style, { minWidth: "0", overflow: "hidden", textOverflow: "ellipsis" });
            var badge = createElement("span", { text: "…", title: "正在统计今日更新" });
            Object.assign(badge.style, { display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: "0", minWidth: "18px", height: "18px", padding: "0 4px", borderRadius: "9px", background: "#9b8b7a", color: "#fff", fontSize: "11px", fontWeight: "700", boxSizing: "border-box", opacity: ".58" });
            var removeButton = createElement("button", { text: "×", title: "取消关注 " + author, attrs: { type: "button", "aria-label": "取消关注 " + author } });
            Object.assign(removeButton.style, { display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto", width: "20px", height: "20px", padding: "0", border: "0", borderRadius: "6px", background: "transparent", color: "#b35a45", cursor: "pointer", fontSize: "17px", lineHeight: "1" });
            badgeMap.set(author, badge);
            itemMap.set(author, item);
            link.append(name, badge);

            item.addEventListener("dragstart", function(event) {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/bgsh-follow-author", author);
                event.dataTransfer.setData("text/plain", author);
                item.style.opacity = ".55";
            });
            item.addEventListener("dragend", function() { item.style.opacity = "1"; });
            link.addEventListener("click", function() {
                var info = item.__bgshAuthorUpdateInfo;
                if (info) {
                    markFollowedAuthorUpdateSeen(author, info);
                    renderFollowedAuthorBadge(badge, author, info, false);
                    item.dataset.updateUnread = "0";
                } else {
                    getAuthorTodayUpdateInfo(author).then(function(latestInfo) {
                        markFollowedAuthorUpdateSeen(author, latestInfo);
                    }).catch(function(error) {
                        debugLog("记录作者更新已读状态失败:", author, error);
                    });
                }
                overlay.remove();
            });
            removeButton.addEventListener("click", function(event) {
                event.preventDefault();
                event.stopPropagation();
                var targetName = author.toLocaleLowerCase();
                authors = authors.filter(function(value) { return value.toLocaleLowerCase() !== targetName; });
                GM_setValue("followedAuthors", authors);
                assignments = removeFollowAuthorGroup(author, assignments);
                clearFollowedAuthorSeenUpdate(author);
                badgeMap.delete(author);
                itemMap.delete(author);
                item.remove();
                sortAuthorElements();
                showToast("已取消关注作者：" + author, "info", 1800);
            });
            item.append(link, removeButton);
        });

        sortAuthorElements();
        if (authors.length) {
            loadFollowedAuthorTodayCounts(authors, badgeMap, itemMap, function() {
                if (sortByUpdate) sortAuthorElements();
                else renderGroupCounts();
            });
        }

        var close = function() { overlay.remove(); };
        closeButton.addEventListener("click", close);
        overlay.addEventListener("click", function(event) { if (event.target === overlay) close(); });
        dialog.append(header, body);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
    }

    function getCurrentThreadAuthorLink() {
        var firstPost = qs("#postlist > div[id^='post_']") ||
            qs("#postlist [id^='post_']") ||
            qs("[id^='post_']");
        var selectors = [
            ".pls .authi a.xw1",
            ".pls .authi a[href*='mod=space']",
            ".pls a[href*='space-uid']",
            ".authi a.xw1"
        ];
        for (var i = 0; i < selectors.length; i++) {
            var link = qs(selectors[i], firstPost || document);
            if (link && link.textContent.trim()) return link;
        }
        return null;
    }

    function getCurrentThreadAuthor() {
        var link = getCurrentThreadAuthorLink();
        return link ? link.textContent.trim() : "";
    }

    function createFollowAuthorButton() {
        var author = getCurrentThreadAuthor();
        if (!author) return null;
        var button = createButton("followThreadAuthorButton", "", function() {
            var authors = getFollowedAuthors();
            var targetName = author.toLocaleLowerCase();
            var index = authors.findIndex(function(name) {
                return name.toLocaleLowerCase() === targetName;
            });
            if (index >= 0) {
                authors.splice(index, 1);
                GM_setValue("followedAuthors", authors);
                removeFollowAuthorGroup(author);
                clearFollowedAuthorSeenUpdate(author);
                showToast("已取消关注作者：" + author, "info", 1800);
            } else {
                authors.push(author);
                GM_setValue("followedAuthors", authors);
                setFollowAuthorGroup(author, "regular");
                showToast("已关注作者：" + author, "success", 1800);
            }
            updateState();
        });

        function updateState() {
            var followed = getFollowedAuthors().some(function(name) {
                return name.toLocaleLowerCase() === author.toLocaleLowerCase();
            });
            button.textContent = followed ? "✅ 已关注作者" : "👤 关注作者";
            button.title = (followed ? "取消关注：" : "关注当前主题作者：") + author;
            button.dataset.followed = followed ? "1" : "0";
        }

        updateState();
        return button;
    }

    function createOneClickDoubleButton() {
        return createButton("oneClickDoubleButton", "✨ 一键二连", gradeAndStar);
    }

    function createQuickTopicadminToPostButton(post, stickreply) {
        var text = stickreply === "1" ? "📌 快速置顶" : "↗️ 取消置顶";
        return createButton("quickTopicadminToPost", text, () => {
            let pid = getTableIdFromElement(post);
            if (pid) topicadmin(pid, stickreply);
            else showToast("❌ 未找到置顶元素", "error");
        }, "bgsh-quickTopicadminToPostBtn");
    }

    function createQuickReplyEditToPostButton(post) {
        return createButton("quickReplyEditToPost", "✏️ 编辑回复", () => {
            let pid = getTableIdFromElement(post);
            if (pid) {
                let fid = getFidFromElement();
                const tid = extractTid(window.location.href);
                window.location.href = `forum.php?mod=post&action=edit&fid=${fid}&tid=${tid}&pid=${pid}`;
            } else {
                showToast("❌ 未找到回复元素", "error");
            }
        }, "bgsh-quickReplyEditToPostBtn");
    }

    function createQuickReplyToPostButton(post) {
        return createButton("quickReplyToPost", "💬 快速回复", () => {
            let pid = getTableIdFromElement(post);
            if (pid) {
                let fid = getFidFromElement();
                const tid = extractTid(window.location.href);
                showWindow("reply", `forum.php?mod=post&action=reply&fid=${fid}&tid=${tid}&repquote=${pid}`);
                fillReplyWindowText();
            } else {
                showToast("❌ 未找到回复元素", "error");
            }
        }, "bgsh-quickReplyToPostBtn");
    }

    function createSetAnswerToPostButton(post) {
        return createButton("setAnswerToPost", "✅ 最佳答案", () => {
            let pid = getTableIdFromElement(post);
            if (pid) setanswer(pid, "");
            else showToast("❌ 未找到最佳答案", "error");
        }, "bgsh-setAnswerToPostBtn");
    }

    function createQuickReportadToPostButton(post) {
        return createButton("quickReportadToPost", "🚫 广告举报", () => {
            let pid = getTableIdFromElement(post);
            if (pid) {
                const tid = extractTid(window.location.href);
                showWindow("reportad", `plugin.php?id=pc_reportad&tid=${tid}&pid=${pid}`);
            } else {
                showToast("❌ 未找到举报元素", "error");
            }
        }, "bgsh-quickReportadToPostBtn");
    }

    function createQuickSupportToPostButton(post) {
        const replyAddElement = post.querySelector("a.replyadd");
        if (replyAddElement) {
            return createButton("quickSupportToPost", "👍 快速支持", async () => {
                let pid = getTableIdFromElement(post);
                if (pid) {
                    let fid = getFidFromElement();
                    const tid = extractTid(window.location.href);
                    const formHash = document.querySelector('input[name="formhash"]').value;
                    const url = `forum.php?mod=misc&action=postreview&do=support&tid=${tid}&pid=${pid}&hash=${formHash}`;
                    let response = await fetch(url);
                    let text = await response.text();
                    var parser = new DOMParser();
                    var doc = parser.parseFromString(text, "text/html");
                    var nfl = doc.querySelector(".nfl");
                    let content = nfl.textContent.replace(/[\r\n]/g, "").split(" ")[0];
                    showToast(content, "info");
                } else {
                    showToast("❌ 未找到支持元素", "error");
                }
            }, "bgsh-QuickMiscReportBtn");
        }
        return null;
    }

    function createQuickMiscReportToPostButton(post) {
        return createButton("quickMiscReport", "🚨 快速举报", () => {
            let pid = getTableIdFromElement(post);
            if (pid) {
                let fid = getFidFromElement();
                const tid = extractTid(window.location.href);
                showWindow(`miscreport${pid}`, `misc.php?mod=report&rtype=post&rid=${pid}&tid=${tid}&fid=${fid}`);
            } else {
                showToast("❌ 未找到回复元素", "error");
            }
        }, "bgsh-QuickMiscReportBtn");
    }

    function addQuickActionToPostButton() {
        const postContainers = document.querySelectorAll(".po.hin");

        postContainers.forEach((postContainer) => {
            const existingButton = postContainer.parentNode.querySelector("#quickTopicadminToPost");
            if (existingButton) return;

            let parentTbody = postContainer.closest("tbody");
            var stickreply = parentTbody && parentTbody.querySelector('img[src="static/image/common/settop.png"]') ? "0" : "1";

            const quickTopicadminToPostButton = createQuickTopicadminToPostButton(postContainer, stickreply);
            const replyToPostButton = createQuickReplyToPostButton(postContainer);
            const quickSupportToPostButton = createQuickSupportToPostButton(postContainer);
            const quickMiscReportToPostButton = createQuickMiscReportToPostButton(postContainer);
            const quickReportadToPostButton = createQuickReportadToPostButton(postContainer);
            const setAnswerToPostButton = createSetAnswerToPostButton(postContainer);

            postContainer.appendChild(replyToPostButton);
            postContainer.appendChild(quickTopicadminToPostButton);
            postContainer.appendChild(quickMiscReportToPostButton);
            postContainer.appendChild(quickReportadToPostButton);
            if (quickSupportToPostButton) postContainer.appendChild(quickSupportToPostButton);

            const found = postContainer.querySelector(".editp");
            if (found) {
                const quickReplyEditToPostButton = createQuickReplyEditToPostButton(postContainer);
                postContainer.appendChild(quickReplyEditToPostButton);
            }
            if (postContainer && postContainer.innerHTML.includes("setanswer(")) {
                postContainer.appendChild(setAnswerToPostButton);
            }
        });
    }

    function showAvatarEvent() {
        const avatars = document.querySelectorAll(".avatar");
        const isPostPage = () => /forum\.php\?mod=viewthread|\/thread-\d+-\d+-\d+\.html/.test(window.location.href);
        if (!isPostPage()) return;

        var settings = getSettings();
        avatars.forEach((avatar) => {
            avatar.style.display = settings.showAvatar ? "block" : "none";
        });
    }

    async function replacePMonPost() {
        let firstPobClElement = document.querySelector(".po.hin");
        let pid = getTableIdFromElement(firstPobClElement);

        document.querySelectorAll('[class*="pm2"]').forEach((element) => {
            const anchor = element.querySelector("a");
            if (anchor) {
                const href = anchor.getAttribute("href");
                const urlParams = new URLSearchParams(href);
                const touid = urlParams.get("touid");

                if (touid) {
                    const newButton = createFastPMButton(pid, touid);
                    if (element.nextSibling) {
                        element.parentNode.insertBefore(newButton, element.nextSibling);
                    } else {
                        element.parentNode.appendChild(newButton);
                    }
                }
            }
            element.remove();
        });
    }

    function appendTitleFromHotImage() {
        const regex = /static\/image\/common\/hot_\d+\.gif/;
        const images = Array.from(document.querySelectorAll("img")).filter((img) => regex.test(img.src));

        images.forEach((image) => {
            const titleContent = image.title;
            const threadSubjectSpans = document.querySelectorAll("#thread_subject");
            threadSubjectSpans.forEach((threadSubjectSpan) => {
                const uniqueId = `hotTitle-appendTitleFromHotImage`;
                if (!threadSubjectSpan.parentNode.querySelector(`#${uniqueId}`)) {
                    const newSpan = document.createElement("span");
                    newSpan.id = uniqueId;
                    newSpan.textContent = ` [${titleContent}]`;
                    newSpan.style.color = "red";
                    threadSubjectSpan.parentNode.insertBefore(newSpan, threadSubjectSpan.nextSibling);
                }
            });
        });
    }

    async function appendBuyNumber() {
        var href = window.location.href;
        var tid = extractTid(href);
        if (!tid || !isCurrentPaidThreadPage()) return;

        setupRememberedSalePriceObserver(tid);
        renderRememberedSalePrice(tid);
        refreshPurchasedBadgesForTid(tid, false);

        var buyInfo = await getCachedViewpayments(tid, false, false);
        if (buyInfo.state) {
            var dataRowCount = buyInfo.dataRowCount;
            const threadSubjectSpans = document.querySelectorAll("#thread_subject");
            threadSubjectSpans.forEach((threadSubjectSpan) => {
                const uniqueId = `buynum-appendBuyNumber`;
                if (!threadSubjectSpan.parentNode.querySelector(`#${uniqueId}`)) {
                    const newSpan = document.createElement("span");
                    newSpan.id = uniqueId;
                    newSpan.dataset.bgshSalesTid = tid;
                    newSpan.dataset.bgshSalesPlace = "thread-title";
                    newSpan.textContent = `已售 ${dataRowCount} 份`;
                    newSpan.title = `该主题已有 ${dataRowCount} 人购买`;
                    styleSalesBadge(newSpan, false);
                    threadSubjectSpan.parentNode.insertBefore(newSpan, threadSubjectSpan.nextSibling);
                } else {
                    var existing = threadSubjectSpan.parentNode.querySelector(`#${uniqueId}`);
                    existing.textContent = `已售 ${dataRowCount} 份`;
                }
            });

            refreshPurchasedBadgesForTid(tid, buyInfo.currentUserPurchased);

            // 同时覆盖页面静态购买按钮和论坛稍后打开的购买弹窗。
            setupPurchaseButtonSalesBadge(tid, dataRowCount);
        }
    }

    function removeFastReply() {
        document.querySelectorAll("#f_pst").forEach((element) => element.remove());
    }

    function isPostContainer(element) {
        return Boolean(element && element.nodeType === 1 &&
            (/^post_\d+$/i.test(element.id || "") || /^pid\d+$/i.test(element.id || "")));
    }

    function getPostContainers(root) {
        var scope = root || document;
        var result = [];
        if (isPostContainer(scope)) result.push(scope);
        var postList = scope.id === "postlist" ? scope :
            (scope.querySelector ? scope.querySelector("#postlist") : null);
        if (postList) {
            Array.from(postList.children).forEach(function(child) {
                if (isPostContainer(child)) result.push(child);
            });
        } else if (scope.querySelectorAll) {
            scope.querySelectorAll("div[id^='post_'], table[id^='pid']").forEach(function(element) {
                if (isPostContainer(element)) result.push(element);
            });
        }
        return Array.from(new Set(result));
    }

    function getPostPid(post) {
        if (!post) return "";
        var match = String(post.id || "").match(/(?:post_|pid)(\d+)/i);
        if (match) return match[1];
        var message = post.querySelector("[id^='postmessage_']");
        match = message && message.id.match(/postmessage_(\d+)/i);
        return match ? match[1] : "";
    }

    function getSessionPostImageAction(tid, fallbackAction) {
        if (!tid) return fallbackAction;
        try {
            var raw = sessionStorage.getItem("bgshPostImageAction:" + tid);
            if (!raw) return fallbackAction;
            var saved = JSON.parse(raw);
            if (!saved || Date.now() - Number(saved.timestamp || 0) > 5 * 60 * 1000) {
                sessionStorage.removeItem("bgshPostImageAction:" + tid);
                return fallbackAction;
            }
            return saved.action === "hide" ? "hide" : "show";
        } catch (error) {
            return fallbackAction;
        }
    }

    function saveSessionPostImageAction(tid, action) {
        if (!tid) return;
        try {
            sessionStorage.setItem("bgshPostImageAction:" + tid, JSON.stringify({
                action: action === "hide" ? "hide" : "show",
                timestamp: Date.now()
            }));
        } catch (error) {}
    }

    // 查找帖子页的「只看该作者」链接（优先按文案匹配，回退取帖子列表内首个 authorid 链接）
    function findAuthorOnlyLink() {
        var candidates = Array.from(document.querySelectorAll("a[href*='authorid=']"));
        for (var i = 0; i < candidates.length; i++) {
            if (candidates[i].textContent.replace(/\s/g, "").indexOf("只看该作者") !== -1) {
                return candidates[i];
            }
        }
        return document.querySelector("#postlist a[href*='authorid=']") || null;
    }

    // 只显示作者楼：等价于帖内点击「只看该作者」，跳转到带 authorid 的过滤地址
    function enterAuthorOnlyView(settings) {
        if (settings.authorOnlyPosts === false) return;
        if (/[?&]authorid=\d+/.test(window.location.href)) return;  // 已在只看作者视图，避免重复跳转

        var tryRedirect = function() {
            var link = findAuthorOnlyLink();
            if (!link || !link.href || link.href === window.location.href) return false;
            window.location.href = link.href;
            return true;
        };

        if (tryRedirect()) return;
        // 链接可能尚未渲染完成，短时轮询兜底
        var attempts = 0;
        var timer = setInterval(function() {
            attempts++;
            if (tryRedirect() || attempts >= 10) clearInterval(timer);
        }, 300);
    }

    function handlePostPage(settings, buttonContainer) {
        enterAuthorOnlyView(settings);

        const toggleImages = (action) => {
            var normalizedAction = action === "hide" ? "hide" : "show";
            document.documentElement.setAttribute("data-bgsh-post-images", normalizedAction);
        };

        const currentTid = extractTid(window.location.href);
        const hideImagesOnLoad = false;
        const defaultImageAction = "show";
        let currentImageAction = "show";
        toggleImages(currentImageAction);
        const initialButtonText = currentImageAction === "show" ? "🙈 隐藏图片" : "👀 显示图片";

        const toggleButton = createButton("toggleImageDisplay", initialButtonText, function () {
            if (currentImageAction === "hide") {
                currentImageAction = "show";
                toggleImages(currentImageAction);
                toggleButton.innerText = "🙈 隐藏图片";
            } else {
                currentImageAction = "hide";
                toggleImages(currentImageAction);
                toggleButton.innerText = "👀 显示图片";
            }
            saveSessionPostImageAction(currentTid, currentImageAction);
        });
        toggleButton.title = "切换当前主题；购买刷新后短时保留，进入其他帖子时使用默认设置";
        buttonContainer.appendChild(toggleButton);

        const applyDefaultImageShowing = function() {
            currentImageAction = "show";
            toggleImages("show");
            toggleButton.innerText = "🙈 隐藏图片";
            saveSessionPostImageAction(currentTid, "show");
        };
        if (document.readyState === "complete") {
            setTimeout(applyDefaultImageShowing, 0);
        } else {
            window.addEventListener("load", applyDefaultImageShowing, { once: true });
        }
        // 双重保险：再调用一次显示图片
        setTimeout(function() { toggleImages("show"); }, 200);

        if (settings.showDown) buttonContainer.appendChild(createDownButton());

        let hasCodeOrEd2k = document.querySelectorAll(".blockcode").length > 0 ||
            extractEd2kLinksFromDocument(document).length > 0 ||
            findPostTxtAttachmentUrls(document, window.location.href).length > 0;
        if (hasCodeOrEd2k && settings.showCopyCode) {
            buttonContainer.appendChild(createCopyCodeButton());
        }

        let firstPobClElement = document.querySelector(".po.hin");
        let pid = getTableIdFromElement(firstPobClElement);
        const userid = getUserId();

        if (userid) {
            if (settings.showFastPost) buttonContainer.appendChild(createFastPostButton());
            if (settings.showFastReply) buttonContainer.appendChild(createFastReplyButton());
            if (settings.showQuickGrade) {
                const tid = extractTid(window.location.href);
                buttonContainer.appendChild(createQuickGradeButton(tid, pid));
            }
            if (settings.showQuickStar) buttonContainer.appendChild(createQuickStarButton());
            if (settings.showClickDouble) buttonContainer.appendChild(createOneClickDoubleButton());
            addQuickActionToPostButton();
        }

        const followAuthorButton = createFollowAuthorButton();
        const threadAuthorLink = getCurrentThreadAuthorLink();
        if (followAuthorButton && threadAuthorLink) {
            const authorLine = threadAuthorLink.closest(".authi") || threadAuthorLink.parentElement;
            if (authorLine) {
                Object.assign(authorLine.style, {
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "nowrap",
                    gap: "0",
                    whiteSpace: "nowrap"
                });
            }
            Object.assign(threadAuthorLink.style, {
                display: "inline-flex",
                alignItems: "center",
                flex: "0 1 auto",
                minWidth: "0"
            });
            Object.assign(followAuthorButton.style, {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flex: "0 0 auto",
                width: "auto",
                padding: "2px 7px",
                margin: "0 0 0 6px",
                borderRadius: "7px",
                fontSize: "11px",
                verticalAlign: "middle"
            });
            threadAuthorLink.insertAdjacentElement("afterend", followAuthorButton);
        }

        if (settings.showViewRatings) buttonContainer.appendChild(createViewRatingsButton(pid));
        if (settings.showPayLog) buttonContainer.appendChild(createPayLogButton(pid));
        if (settings.showFastCopy) buttonContainer.appendChild(createFastCopyButton());

        setupPostImageLazyLoading(buttonContainer);
        initInfiniteScroll("isPostPage");
        showAvatarEvent();
        replacePMonPost();
        removeFastReply();
        appendTitleFromHotImage();
        appendBuyNumber();
    }
    // #endregion

    // #region 帖子列表页功能 (保持原样)
    function createFastPostButton() {
        return createButton("fastPostButton", "✏️ 快速发帖", function () {
            let fid = getFidFromElement();
            showWindow("newthread", `forum.php?mod=post&action=newthread&fid=${fid}`);
        });
    }

    function removeFastPost() {
        document.querySelectorAll("#f_pst").forEach((element) => element.remove());
    }

    function getLocalDateInputValue(date) {
        var value = date || new Date();
        return [
            value.getFullYear(),
            String(value.getMonth() + 1).padStart(2, "0"),
            String(value.getDate()).padStart(2, "0")
        ].join("-");
    }

    function createDateInput(id, defaultValue) {
        const input = document.createElement("input");
        input.type = "date";
        input.id = id;
        input.value = defaultValue || getLocalDateInputValue();
        input.className = "bgsh-dateInput";
        input.style.cssText = "padding: 6px 10px; border: 2px solid rgba(0,0,0,0.06); border-radius: 8px; font-size: 13px; background: rgba(255,248,235,0.5); backdrop-filter: blur(4px); color: #4a2e1b;";
        return input;
    }

    function addDateRangeSelectorAndButton(targetElementOrId) {
        const refElement = typeof targetElementOrId === "string" ? document.getElementById(targetElementOrId) : targetElementOrId;
        if (!refElement) return;
        if (document.getElementById("openAllUrlButton")) return;

        const startDateInput = createDateInput("startDateSelector");
        const endDateInput = createDateInput("endDateSelector");

        const openButton = createButton("openAllUrlButton", "📂 批量打开", () => filterAndOpenThreadsByDate(),
            "bgsh-openAllUrlBtn");
        openButton.title = "按所选日期范围批量打开当前页面中的主题";

        refElement.after(openButton);
        refElement.after(endDateInput);
        refElement.after(document.createTextNode("到"));
        refElement.after(startDateInput);
    }

    function parseDateInputBoundary(value, endOfDay) {
        var match = String(value || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if (!match) return null;
        return new Date(
            Number(match[1]), Number(match[2]) - 1, Number(match[3]),
            endOfDay ? 23 : 0,
            endOfDay ? 59 : 0,
            endOfDay ? 59 : 0,
            endOfDay ? 999 : 0
        );
    }

    function parseForumThreadDate(value) {
        var text = String(value || "").trim().replace(/发表于|发布于/g, "").trim();
        if (!text) return null;

        var absolute = text.match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
        if (absolute) {
            return new Date(
                Number(absolute[1]), Number(absolute[2]) - 1, Number(absolute[3]),
                Number(absolute[4] || 0), Number(absolute[5] || 0), Number(absolute[6] || 0)
            );
        }

        var relative = text.match(/(今天|昨天|前天)(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
        if (relative) {
            var date = new Date();
            date.setHours(Number(relative[2] || 0), Number(relative[3] || 0), Number(relative[4] || 0), 0);
            if (relative[1] === "昨天") date.setDate(date.getDate() - 1);
            if (relative[1] === "前天") date.setDate(date.getDate() - 2);
            return date;
        }

        var timestamp = Date.parse(text.replace(/-/g, "/"));
        return Number.isNaN(timestamp) ? null : new Date(timestamp);
    }

    function getForumThreadRowDate(row) {
        var candidates = row.querySelectorAll(
            "td.by em span[title], td.by em span, .by em span[title], .by em span, " +
            ".authi em span[title], .authi em span, time[datetime]"
        );
        for (var i = 0; i < candidates.length; i++) {
            var candidate = candidates[i];
            var values = [
                candidate.getAttribute("title"),
                candidate.getAttribute("datetime"),
                candidate.textContent
            ];
            for (var j = 0; j < values.length; j++) {
                var parsed = parseForumThreadDate(values[j]);
                if (parsed && !Number.isNaN(parsed.getTime())) return parsed;
            }
        }
        return null;
    }

    function openThreadInBackground(url) {
        if (typeof GM_openInTab === "function") {
            try {
                GM_openInTab(url, { active: false, insert: true, setParent: true });
                return true;
            } catch (error) {
                console.warn("GM_openInTab failed, falling back to window.open", error);
            }
        }
        var opened = window.open(url, "_blank");
        if (!opened) return false;
        try { opened.opener = null; } catch (error) {}
        return true;
    }

    function filterAndOpenThreadsByDate() {
        var startInput = document.getElementById("startDateSelector");
        var endInput = document.getElementById("endDateSelector");
        var openButton = document.getElementById("openAllUrlButton");
        var startDate = parseDateInputBoundary(startInput && startInput.value, false);
        var endDate = parseDateInputBoundary(endInput && endInput.value, true);

        if (!startDate || !endDate) {
            showToast("请先选择完整的开始和结束日期", "warning", 2200);
            return;
        }
        if (startDate > endDate) {
            showToast("开始日期不能晚于结束日期", "warning", 2200);
            return;
        }

        var rows = document.querySelectorAll(
            "#threadlisttableid > tbody[id^='normalthread_'], " +
            "#threadlisttableid > tbody[id^='stickthread_'], " +
            "#threadlisttableid tbody > tr, .threadlist > li"
        );
        var urls = [];
        var seen = new Set();
        rows.forEach(function(row) {
            var postDate = getForumThreadRowDate(row);
            if (!postDate || postDate < startDate || postDate > endDate) return;
            var link = row.querySelector("a.s.xst, a.xst, a[href*='/thread-'], a[href*='mod=viewthread']");
            if (!link || !link.href || seen.has(link.href)) return;
            seen.add(link.href);
            urls.push(link.href);
        });

        if (!urls.length) {
            showToast("所选日期范围内没有找到可打开的主题", "info", 2600);
            return;
        }
        if (urls.length > 50 && !window.confirm("共找到 " + urls.length + " 个主题，打开大量标签页可能造成卡顿，是否继续？")) {
            return;
        }

        if (openButton) {
            openButton.disabled = true;
            openButton.textContent = "⏳ 打开中";
        }
        var openedCount = 0;
        urls.forEach(function(url) {
            if (openThreadInBackground(url)) openedCount++;
        });
        if (openButton) {
            setTimeout(function() {
                openButton.disabled = false;
                openButton.textContent = "📂 批量打开";
            }, 800);
        }
        if (openedCount === urls.length) {
            showToast("已打开 " + openedCount + " 个主题", "success", 2200);
        } else {
            showToast(
                "已打开 " + openedCount + "/" + urls.length + " 个主题；请允许该网站打开弹窗后重试",
                "warning", 4200
            );
        }
    }

    function cleanupDuplicateThreadPreviews() {
        const checkedParents = new Set();
        document.querySelectorAll('.bgsh-pt').forEach(function(box) {
            const parent = box.parentElement;
            if (!parent || checkedParents.has(parent)) return;
            checkedParents.add(parent);
            const boxes = Array.from(parent.children).filter(function(child) {
                return child.classList && child.classList.contains('bgsh-pt');
            });
            boxes.slice(1).forEach(function(duplicate) { duplicate.remove(); });
        });
    }

    function getThreadPreviewState() {
        return window.__98t_preview_state || (window.__98t_preview_state = {});
    }

    function getPreviewColumnCount(imageCount) {
        var count = Math.max(1, parseInt(imageCount, 10) || 1);
        if (count === 4) return 2;
        return Math.min(3, count);
    }

    function applyThreadPreviewLayout(box) {
        if (!box) return;
        var imageCount = box.querySelectorAll(":scope > img").length;
        if (!imageCount) return;
        var columns = getPreviewColumnCount(imageCount);
        var size = getPreviewSize();
        box.dataset.bgshPreviewCount = String(imageCount);
        box.dataset.bgshPreviewColumns = String(columns);
        box.style.display = "grid";
        var totalGap = Math.max(0, columns - 1) * 4;
        var responsiveSize = "min(var(--bgsh-preview-size, " + size + "px), calc((100% - " + totalGap + "px) / " + columns + "))";
        box.style.gridTemplateColumns = "repeat(" + columns + ", minmax(0, " + responsiveSize + "))";
        box.style.gridAutoFlow = "row";
        box.style.justifyContent = "start";
        box.style.alignItems = "start";
        requestAnimationFrame(function() {
            syncPreviewBoxSize(box, getPreviewSize());
        });
    }

    async function displayThreadImages(settings) {
        if (!settings.displayThreadImages) return;
        cleanupDuplicateThreadPreviews();
        const cache = getThreadPreviewState();
        const wantedPreviewCount = Math.max(1, Math.min(12, parseInt(settings.threadPreviewCount, 10) || 3));

        // Find thread rows
        const rows = [];
        const thMap = new Map();

        document.querySelectorAll('#threadlisttableid > tbody[id^="normalthread_"], .tl > tbody[id^="normalthread_"]').forEach(tbody => {
            const link = tbody.querySelector('a.xst, a[href*="thread-"]');
            const tid = (tbody.id || '').replace('normalthread_', '') || (link?.href || '').match(/thread-(\d+)/i)?.[1] || '';
            const titleCell = tbody.querySelector('th.new, th.common, th');
            if (tid && link && titleCell) {
                rows.push({ tbody, link, tid, titleCell });
                thMap.set(tid, titleCell);
            }
        });

        // Fallback: find .s.xst links directly
        if (!rows.length) {
            document.querySelectorAll('.s.xst').forEach(link => {
                const tid = (link.href || '').match(/thread-(\d+)/i)?.[1] || (link.href || '').match(/tid=(\d+)/)?.[1];
                const titleCell = link.closest('th') || link.parentElement?.closest('th');
                const tbody = link.closest('tbody');
                if (tid && titleCell && tbody) {
                    rows.push({ tbody, link, tid, titleCell });
                    thMap.set(tid, titleCell);
                }
            });
        }

        if (!rows.length) return;

        // Load from GM cache
        let gmc = {};
        try { gmc = JSON.parse(GM_getValue('bgsh_preview_cache', '{}')); } catch(e) {}
        for (const k in gmc) { if (Date.now() - (gmc[k].ts||0) > 86400000) delete gmc[k]; }

        const toFetch = [];
        rows.forEach(({ tid, link, titleCell }) => {
            if (cache[tid] === 'loading' || cache[tid] === 'rendered') return;
            if (titleCell.querySelector('.bgsh-pt')) {
                cache[tid] = 'rendered';
                return;
            }

            if (gmc[tid] && gmc[tid].imgs && gmc[tid].imgs.length &&
                ((gmc[tid].limit || 3) >= wantedPreviewCount || gmc[tid].imgs.length >= wantedPreviewCount)) {
                const box = document.createElement('div');
                box.className = 'bgsh-pt';
                box.dataset.bgshPreviewTid = tid;
                box.style.cssText = 'display:flex;gap:4px;margin-top:4px;flex-wrap:wrap;align-items:flex-start;';
                gmc[tid].imgs.slice(0, wantedPreviewCount).forEach(u => { const img = mkThumb(u); if (img) box.appendChild(img); });
                applyThreadPreviewLayout(box);
                titleCell.appendChild(box);
                cache[tid] = 'rendered';
            } else if (!gmc[tid] || (gmc[tid].limit || 3) < wantedPreviewCount) {
                cache[tid] = 'loading';
                toFetch.push({ tid, href: link.href, titleCell });
            } else {
                cache[tid] = 'rendered';
            }
        });

        if (!toFetch.length) return;

        for (let i = 0; i < toFetch.length; i += 8) {
            await Promise.all(toFetch.slice(i, i + 8).map(async ({ tid, href, titleCell }) => {
                try {
                    const r = await fetch(href, { signal: AbortSignal.timeout(5000) });
                    const html = await r.text();
                    if (/过于?频繁|间隔.*秒|请稍后/i.test(html)) {
                        delete cache[tid];
                        return;
                    }
                    const doc = new DOMParser().parseFromString(html, 'text/html');
                    const post = doc.querySelector('.t_f, [id^="postmessage_"], .pcb, .message');
                    const imgs = [];
                    if (post) {
                        post.querySelectorAll('img').forEach(el => {
                            const u = el.getAttribute('file') || el.getAttribute('zoomfile') || el.getAttribute('src') || '';
                            if (u && !u.includes('static') && !u.includes('avatar') && !u.includes('smiley') && /.(jpe?g|png|gif|webp)/i.test(u)) {
                                const abs = new URL(u, location.href).href;
                                if (!imgs.includes(abs)) imgs.push(abs);
                            }
                        });
                    }
                    const result = imgs.slice(0, wantedPreviewCount);
                    gmc[tid] = { imgs: result, ts: Date.now(), limit: wantedPreviewCount };
                    GM_setValue('bgsh_preview_cache', JSON.stringify(gmc));
                    if (result.length && !titleCell.querySelector('.bgsh-pt')) {
                        const box = document.createElement('div');
                        box.className = 'bgsh-pt';
                        box.dataset.bgshPreviewTid = tid;
                        box.style.cssText = 'display:flex;gap:4px;margin-top:4px;flex-wrap:wrap;align-items:flex-start;';
                        result.forEach(u => box.appendChild(mkThumb(u)));
                        applyThreadPreviewLayout(box);
                        titleCell.appendChild(box);
                    }
                    cache[tid] = 'rendered';
                } catch(e) {
                    delete cache[tid];
                }
            }));
        }

        function mkThumb(url) {
            const ps = getPreviewSize();
            const img = document.createElement('img');
            img.src = url;
            img.loading = 'lazy';
            img.style.cssText = 'display:block;width:' + ps + 'px;height:' + Math.round(ps * 0.75) + 'px;border-radius:4px;cursor:pointer;object-fit:cover;border:1px solid rgba(0,0,0,.08);margin:0;';
            img.addEventListener('click', function(e) {
                e.stopPropagation();
                const ov = document.createElement('div');
                ov.className = 'bgsh-image-overlay';
                const ci = document.createElement('img');
                ci.src = url;
                ov.appendChild(ci);
                ov.addEventListener('click', () => ov.remove());
                document.body.appendChild(ov);
            });
            return img;
        }
    }

    async function displayThreadBuyInfo(settings) {
        if (!settings.displayThreadBuyInfo) return;
        return syncLoadedSaleThreadBuyInfo(settings, { forceRefresh: false });
    }

    async function displayThreadBuyInfoOther(settings) {
        if (!settings.displayThreadBuyInfo) return;
        return syncLoadedSaleThreadBuyInfo(settings, { forceRefresh: false });
    }

    async function displayAdvanThreadImages(settings) {
        if (!settings.displayThreadImages) return;
        if (/home\.php\?.*do=favorite/i.test(location.href)) return;
        cleanupDuplicateThreadPreviews();
        const cache = getThreadPreviewState();
        const wantedPreviewCount = Math.max(1, Math.min(12, parseInt(settings.threadPreviewCount, 10) || 3));
        let retries = 0;
        const maxRetries = 3;
        const previewPageURL = new URL(location.href);
        const isMyPostsPreviewPage =
            (previewPageURL.pathname.toLowerCase().endsWith("/home.php") &&
                previewPageURL.searchParams.get("do") === "thread") ||
            (previewPageURL.searchParams.get("mod") === "guide" &&
                previewPageURL.searchParams.get("view") === "my");

        function resolveAdvancedPreviewParent(el, tid) {
            if (isMyPostsPreviewPage) {
                var tableRow = el.closest("tr");
                if (tableRow && tableRow.parentNode) {
                    var existingHost = tableRow.parentNode.querySelector(
                        '[data-bgsh-preview-host-tid="' + tid + '"]'
                    );
                    if (existingHost) return existingHost;

                    var previewRow = document.createElement("tr");
                    previewRow.className = "bgsh-my-post-preview-row";
                    previewRow.dataset.bgshPreviewRowTid = tid;
                    var previewCell = document.createElement("td");
                    var totalColumns = Array.from(tableRow.children).reduce(function(total, cell) {
                        return total + (parseInt(cell.getAttribute("colspan"), 10) || 1);
                    }, 0);
                    previewCell.colSpan = Math.max(1, totalColumns);
                    var host = document.createElement("div");
                    host.className = "bgsh-my-post-preview-host";
                    host.dataset.bgshPreviewHostTid = tid;
                    previewCell.appendChild(host);
                    previewRow.appendChild(previewCell);
                    tableRow.insertAdjacentElement("afterend", previewRow);
                    return host;
                }
            }
            return el.closest('.pbw') ||
                el.closest('li') ||
                el.closest('th') ||
                el.closest('td') ||
                el.closest('.thread-item, .thread, .content') ||
                el.parentElement;
        }

        function removeEmptyMyPostsPreview(parent) {
            if (!isMyPostsPreviewPage || !parent || parent.querySelector('.bgsh-pt')) return;
            var row = parent.closest(".bgsh-my-post-preview-row");
            if (row) row.remove();
        }

        // Helper: extract TID from any URL format
        function getTid(href) {
            if (!href) return '';
            const m = href.match(/thread-(\d+)/i) || href.match(/tid=(\d+)/);
            return m ? m[1] : '';
        }

        async function tryLoad() {
            // Find ALL thread-related links: both thread-xxx and ?tid=xxx formats
            const links = new Map();

            document.querySelectorAll('a[href*="thread-"], a[href*="tid="], a[href*="viewthread"]').forEach(a => {
                const tid = getTid(a.href);
                if (!tid || links.has(tid)) return;
                const text = (a.textContent || '').trim();
                if (!text || text.length < 3) return;
                links.set(tid, { href: a.href, el: a });
            });

            if (!links.size) {
                if (retries < maxRetries) {
                    retries++;
                    await new Promise(r => setTimeout(r, 1000));
                    return tryLoad();
                }
                return;
            }

            // GM cache
            let gmc = {};
            try { gmc = JSON.parse(GM_getValue('bgsh_preview_cache', '{}')); } catch(e) {}
            for (const k in gmc) { if (Date.now() - (gmc[k].ts||0) > 86400000) delete gmc[k]; }

            const toFetch = [];
            links.forEach(({ href, el }, tid) => {
                // Find parent for preview insertion
                if (cache[tid] === 'loading' || cache[tid] === 'rendered') return;
                let parent = resolveAdvancedPreviewParent(el, tid);
                if (!parent) return;
                if (parent.querySelector('.bgsh-pt')) {
                    cache[tid] = 'rendered';
                    return;
                }

                if (gmc[tid] && gmc[tid].imgs && gmc[tid].imgs.length &&
                    ((gmc[tid].limit || 3) >= wantedPreviewCount || gmc[tid].imgs.length >= wantedPreviewCount)) {
                    var box = document.createElement('div');
                    box.className = 'bgsh-pt';
                    box.dataset.bgshPreviewTid = tid;
                    box.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;align-items:flex-start;justify-content:flex-start;width:100%;clear:both;box-sizing:border-box;';
                    gmc[tid].imgs.slice(0, wantedPreviewCount).forEach(function(u) { var img = mkThumb(u); if (img) box.appendChild(img); });
                    applyThreadPreviewLayout(box);
                    parent.appendChild(box);
                    cache[tid] = 'rendered';
                } else if (!gmc[tid] || (gmc[tid].limit || 3) < wantedPreviewCount) {
                    cache[tid] = 'loading';
                    toFetch.push({ tid, href, parent });
                } else {
                    cache[tid] = 'rendered';
                    removeEmptyMyPostsPreview(parent);
                }
            });

            if (!toFetch.length) return;

            for (let i = 0; i < toFetch.length; i += 6) {
                await Promise.all(toFetch.slice(i, i + 6).map(async ({ tid, href, parent }) => {
                    try {
                        const r = await fetch(href, { signal: AbortSignal.timeout(5000) });
                        const html = await r.text();
                        if (/过于?频繁|间隔.*秒|请稍后/i.test(html)) {
                            delete cache[tid];
                            removeEmptyMyPostsPreview(parent);
                            return;
                        }
                        const doc = new DOMParser().parseFromString(html, 'text/html');
                        const post = doc.querySelector('.t_f, [id^="postmessage_"], .pcb, .message');
                        if (!post) {
                            delete cache[tid];
                            removeEmptyMyPostsPreview(parent);
                            return;
                        }
                        const imgs = [];
                        post.querySelectorAll('img').forEach(el => {
                            const u = el.getAttribute('file') || el.getAttribute('zoomfile') || el.getAttribute('src') || '';
                            if (u && !u.includes('static') && !u.includes('avatar') && !u.includes('smiley') && /.(jpe?g|png|gif|webp)/i.test(u)) {
                                const abs = new URL(u, location.href).href;
                                if (!imgs.includes(abs)) imgs.push(abs);
                            }
                        });
                        const result = imgs.slice(0, wantedPreviewCount);
                        gmc[tid] = { imgs: result, ts: Date.now(), limit: wantedPreviewCount };
                        GM_setValue('bgsh_preview_cache', JSON.stringify(gmc));
                        if (result.length && !parent.querySelector('.bgsh-pt')) {
                            var box = document.createElement('div');
                            box.className = 'bgsh-pt';
                            box.dataset.bgshPreviewTid = tid;
                            box.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;align-items:flex-start;justify-content:flex-start;width:100%;clear:both;box-sizing:border-box;';
                            result.forEach(function(u) { box.appendChild(mkThumb(u)); });
                            applyThreadPreviewLayout(box);
                            parent.appendChild(box);
                        } else if (!result.length) {
                            removeEmptyMyPostsPreview(parent);
                        }
                        cache[tid] = 'rendered';
                    } catch(e) {
                        delete cache[tid];
                        removeEmptyMyPostsPreview(parent);
                    }
                }));
            }

            function mkThumb(url) {
                var ps = getPreviewSize();
                var img = document.createElement('img');
                img.src = url;
                img.loading = 'lazy';
                img.style.cssText = 'width:' + ps + 'px;height:' + Math.round(ps * 0.75) + 'px;border-radius:8px;cursor:pointer;object-fit:cover;border:1px solid #eaeaea;';
                img.addEventListener('click', function(e) {
                    e.stopPropagation();
                    var ov = document.createElement('div');
                    ov.className = 'bgsh-image-overlay';
                    var ci = document.createElement('img');
                    ci.src = url;
                    ov.appendChild(ci);
                    ov.addEventListener('click', function() { ov.remove(); });
                    document.body.appendChild(ov);
                });
                return img;
            }
        }

        await tryLoad();

        // MutationObserver for dynamically loaded images
        if (!window.__bgshImageObserver) {
            window.__bgshImageObserver = new MutationObserver(() => {
                const existing = document.querySelectorAll('.bgsh-pt').length;
                const newLinks = document.querySelectorAll('a[href*="thread-"], a[href*="tid="], a[href*="viewthread"]').length;
                if (newLinks > existing + 3) tryLoad();
            });
            const root = document.querySelector('#threadlist, .tl, .bm_c, .mainbox') || document.body;
            window.__bgshImageObserver.observe(root, { childList: true, subtree: true });
        }
    }

    async function blockingResolvedAction(settings) {
        if (settings.blockingResolved) {
            const tbodies = document.querySelectorAll("tbody");
            tbodies.forEach((tbody) => {
                if (tbody.textContent.includes("[已解决]")) {
                    tbody.remove();
                }
            });
        }
    }

    async function isOnlyShowMoneyAction(settings) {
        if (!settings.isOnlyShowMoney) return;

        const tbodies = document.querySelectorAll("tbody");
        const keywords = ["E卡", "e卡", "话费"];
        const excludedSelectors = ["#scbar_txt", "#scbar_btn", "#scbar_type"];

        tbodies.forEach((tbody) => {
            const isExcluded = excludedSelectors.some((selector) => tbody.querySelector(selector));
            if (isExcluded) return;

            const containsKeyword = keywords.some((keyword) => tbody.textContent.includes(keyword));
            if (!containsKeyword) tbody.remove();
        });
    }

    async function handleForumDisplayPage(settings, buttonContainer) {
        if (settings.enableTitleStyle) stylePosts(settings);

        removeFastPost();
        const currentURL = window.location.href;
        const queryParams = getQueryParams(currentURL);
        const fid = queryParams.fid;

        if (fid == 143 || fid == "143") {
            blockingResolvedAction(settings);
            isOnlyShowMoneyAction(settings);

            const blockingResolvedText = settings.blockingResolved == true ? "✅ 显示解决" : "🚫 屏蔽解决";
            const blockingResolvedButton = createButton("blockingResolvedBtn", blockingResolvedText, function () {
                if (blockingResolvedButton.innerText === "✅ 显示解决") {
                    blockingResolvedButton.innerText = "🚫 屏蔽解决";
                    GM_setValue("blockingResolved", false);
                    location.reload();
                } else {
                    blockingResolvedButton.innerText = "✅ 显示解决";
                    GM_setValue("blockingResolved", true);
                    location.reload();
                }
            });
            buttonContainer.appendChild(blockingResolvedButton);

            const isOnlyShowMoneyText = settings.isOnlyShowMoney == true ? "📋 显示全部" : "💵 只看现金";
            const isOnlyShowMoneyButton = createButton("isOnlyShowMoneyBtn", isOnlyShowMoneyText, function () {
                if (isOnlyShowMoneyButton.innerText === "📋 显示全部") {
                    isOnlyShowMoneyButton.innerText = "💵 只看现金";
                    GM_setValue("isOnlyShowMoney", false);
                    location.reload();
                } else {
                    isOnlyShowMoneyButton.innerText = "📋 显示全部";
                    GM_setValue("isOnlyShowMoney", true);
                    location.reload();
                }
            });
            buttonContainer.appendChild(isOnlyShowMoneyButton);
        }

        if (settings.displayThreadBuyInfo && getLoadedSaleThreadLinks().length > 0) {
            await displayThreadBuyInfo(settings);
        }

        const userid = getUserId();
        if (userid && settings.showFastPost) {
            buttonContainer.appendChild(createFastPostButton());
        }

        // Sort button
        buttonContainer.appendChild(createSortButton());
        preserveNativePaginationSort();

        const targetElement = document.querySelector(".xs1.xw0.i");
        setTimeout(() => displayThreadImages(settings), 350);
        addDateRangeSelectorAndButton(targetElement);
        initInfiniteScroll("isForumDisplayPage");
    }

    function createSortButton() {
        const currentURL = window.location.href;
        let currentOrder = 'lastpost';
        const om = currentURL.match(/orderby=(\w+)/);
        if (om) currentOrder = om[1];

        const labels = { lastpost: '🕐 按回复时间', dateline: '📅 按发布时间' };
        const nextOrder = currentOrder === 'lastpost' ? 'dateline' : 'lastpost';

        const btn = createButton('sortTimeBtn', labels[currentOrder] || '🕐 按回复时间', function() {
            const url = new URL(window.location.href);
            url.searchParams.set('orderby', nextOrder);
            url.searchParams.set('ascdesc', 'desc');
            window.location.href = url.toString();
        });
        return btn;
    }

    function preserveNativePaginationSort() {
        var current;
        try {
            current = new URL(window.location.href);
        } catch (error) {
            return;
        }
        var orderby = current.searchParams.get("orderby");
        if (orderby !== "dateline" && orderby !== "lastpost") return;

        var inheritedParams = [
            "orderby", "ascdesc", "filter", "dateline", "specialtype",
            "typeid", "digest", "recommend"
        ];
        var rewriteLink = function(link) {
            if (!link || !link.getAttribute("href") || /^javascript:/i.test(link.getAttribute("href"))) return;
            try {
                var target = new URL(link.getAttribute("href"), location.href);
                inheritedParams.forEach(function(name) {
                    var value = current.searchParams.get(name);
                    if (value !== null) target.searchParams.set(name, value);
                });
                link.href = target.href;
            } catch (error) {}
        };

        document.querySelectorAll(".pg a[href], .pgs a[href]").forEach(rewriteLink);

        if (document.documentElement.dataset.bgshNativeSortGuard === "1") return;
        document.documentElement.dataset.bgshNativeSortGuard = "1";
        document.addEventListener("click", function(event) {
            var link = event.target.closest && event.target.closest(".pg a[href], .pgs a[href]");
            if (link) rewriteLink(link);
        }, true);
    }

    function addPageNumbers() {
        const sourceElement = document.querySelector(".pgs.cl.mbm");
        const targetElement = document.querySelector(".slst.mtw");

        if (!sourceElement) {
            console.error("源元素未找到！");
            return;
        }
        if (!targetElement) {
            console.error("目标元素未找到！");
            return;
        }

        const parentElement = targetElement.parentElement;
        if (!parentElement) return;

        const clonedElement = sourceElement.cloneNode(true);
        parentElement.insertBefore(clonedElement, targetElement);
    }

    function replaceImageSrc() {
        window.addEventListener("load", function () {
            document.querySelectorAll('img[src="static/image/common/logo_sc_s.png"]').forEach(function (img) {
                img.src = "static/image/common/logo.png";
            });
        });
    }
    // #endregion

    // #region HTML 转义辅助
    function escapeSearchHtml(value) {
        return String(value).replace(/[&<>"']/g, function(char) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
        });
    }
    // #endregion

    // #region 无缝翻页 (4.1.1 - 防重复加载与内容去重)
    function initInfiniteScroll(pageName) {
        let isLoading = false;
        let noMoreData = false;
        let pendingLoadTimer = null;
        let mutationCheckTimer = null;
        let nextPageUrl = "";
        let loadedPageCount = 1;
        let pageObserver = null;
        const requestedUrls = new Set();
        const appendedItemKeys = new Set();
        const settings = getSettings();

        if (!settings.autoPagination) {
            preserveNativePaginationSort();
            console.log("[98T] 自动翻页已关闭");
            return;
        }

        // 同一页面只允许初始化一个滚动监听器，避免多个实例同时翻页。
        if (document.documentElement.dataset.bgshInfiniteScroll === "1") {
            console.log("[98T] 无限滚动已初始化，跳过重复启动");
            return;
        }
        document.documentElement.dataset.bgshInfiniteScroll = "1";

        const loadSentinel = document.createElement("div");
        loadSentinel.id = "bgshInfiniteScrollSentinel";
        loadSentinel.style.cssText = "clear:both;text-align:center;padding:18px 10px;min-height:44px;";
        const loadMoreButton = document.createElement("button");
        loadMoreButton.type = "button";
        loadMoreButton.className = "bgsh-customBtn";
        loadMoreButton.style.cssText = "width:auto;min-width:180px;padding:8px 20px;";
        loadMoreButton.textContent = "继续加载下一页";
        loadSentinel.appendChild(loadMoreButton);
        document.body.appendChild(loadSentinel);

        function setLoadState(text, disabled) {
            loadMoreButton.textContent = text;
            loadMoreButton.disabled = !!disabled;
            loadMoreButton.style.opacity = disabled ? "0.7" : "1";
        }

        function normalizePageUrl(href) {
            if (!href || /^javascript:/i.test(href)) return "";
            try {
                return new URL(href, location.href).href;
            } catch (error) {
                return "";
            }
        }

        function getPageNumber(url) {
            try {
                const parsed = new URL(url, location.href);
                const queryPage = parseInt(parsed.searchParams.get("page") || "1", 10);
                if (queryPage > 0) return queryPage;
                const pathMatch = parsed.pathname.match(/-(\d+)\.html$/);
                return pathMatch ? parseInt(pathMatch[1], 10) : 1;
            } catch (error) {
                return 1;
            }
        }

        function findNextPageUrl(root) {
            const explicit = root.querySelector(".pg .nxt, a.nxt, a[rel='next']");
            if (explicit) {
                const explicitUrl = normalizePageUrl(explicit.getAttribute("href"));
                if (explicitUrl && !requestedUrls.has(explicitUrl)) return explicitUrl;
            }

            // 后段分页没有“下一页”按钮时，从数字页码中选择最近的未访问页。
            const currentPage = Math.max(
                getPageNumber(location.href),
                ...Array.from(requestedUrls).map(getPageNumber)
            );
            const candidates = Array.from(root.querySelectorAll(".pg a[href]"))
                .map(function(link) { return normalizePageUrl(link.getAttribute("href")); })
                .filter(function(url) {
                    return url && !requestedUrls.has(url) && getPageNumber(url) > currentPage;
                })
                .sort(function(a, b) { return getPageNumber(a) - getPageNumber(b); });
            return candidates[0] || "";
        }

        function getNextLink() {
            if (nextPageUrl && !requestedUrls.has(nextPageUrl)) return nextPageUrl;
            return findNextPageUrl(document);
        }

        function preserveCurrentSort(urlValue) {
            if (!urlValue) return "";
            try {
                const target = new URL(urlValue, location.href);
                const current = new URL(location.href);
                // 排序字段必须覆盖下一页链接中可能存在的网站默认值，
                // 不能只在参数缺失时补充，否则会混用 dateline/lastpost。
                target.searchParams.set(
                    "orderby",
                    current.searchParams.get("orderby") || "lastpost"
                );
                target.searchParams.set(
                    "ascdesc",
                    current.searchParams.get("ascdesc") || "desc"
                );
                [
                    "filter", "dateline", "specialtype", "typeid", "digest", "recommend"
                ].forEach(function(name) {
                    const value = current.searchParams.get(name);
                    if (value !== null) {
                        target.searchParams.set(name, value);
                    }
                });
                return target.href;
            } catch (error) {
                return urlValue;
            }
        }

        function getItemKey(item) {
            if (!item || item.nodeType !== 1) return "";

            const identified = item.matches('[id^="normalthread_"], [id^="stickthread_"], [id^="thread_"], [id^="post_"], [id^="favorite_"]')
                ? item
                : item.querySelector('[id^="normalthread_"], [id^="stickthread_"], [id^="thread_"], [id^="post_"], [id^="favorite_"]');
            if (identified && identified.id) return "id:" + identified.id;

            const link = item.querySelector('a[href*="thread-"], a[href*="tid="], a[href*="pid="]');
            if (link) {
                const href = link.getAttribute("href") || "";
                const match = href.match(/thread-(\d+)|[?&]tid=(\d+)|[?&]pid=(\d+)/);
                if (match) return "topic:" + (match[1] || match[2] || match[3]);
            }
            return "";
        }

        function rememberExistingItems(container) {
            if (!container) return;
            Array.from(container.children).forEach(function(item) {
                const key = getItemKey(item);
                if (key) appendedItemKeys.add(key);
            });
        }

        function getContentContainer() {
            // 板块页必须追加到主题表格，而不是追加整个 #threadlist 外层。
            if (pageName === "isForumDisplayPage") {
                return document.querySelector("#threadlisttableid") ||
                    document.querySelector("#threadlist table[id*='threadlist']") ||
                    document.querySelector("#threadlist .tl table") ||
                    document.querySelector("#threadlist table");
            }
            let selector = "#threadlist";
            if (pageName === "isPostPage") selector = "#postlist";
            if (pageName === "isSpacePage" || pageName === "isMySpacePage") selector = "#delform, #threadlist";
            if (pageName === "isMyfavoritePage") selector = "#favorite_ul";
            if (pageName === "isShowdarkroomPage") selector = "#darkroomtable";
            return document.querySelector(selector);
        }

        function extractNewContent(html) {
            const div = document.createElement("div");
            div.innerHTML = html;

            if (pageName === "isForumDisplayPage") {
                var sourceTable = div.querySelector("#threadlisttableid") ||
                    div.querySelector("#threadlist table[id*='threadlist']") ||
                    div.querySelector("#threadlist .tl table") ||
                    div.querySelector("#threadlist table");
                var threadBodies = div.querySelectorAll(
                    "#threadlisttableid > tbody[id^='normalthread_'], " +
                    "#threadlisttableid > tbody[id^='stickthread_'], " +
                    "#threadlist tbody[id^='normalthread_'], " +
                    "#threadlist tbody[id^='stickthread_']"
                );
                if (threadBodies.length) {
                    var bodyWrapper = document.createElement("div");
                    threadBodies.forEach(function(tbody) {
                        bodyWrapper.appendChild(tbody.cloneNode(true));
                    });
                    return bodyWrapper;
                }
                return sourceTable;
            }
            let selector = "#threadlist";
            if (pageName === "isPostPage") selector = "#postlist";
            if (pageName === "isSpacePage" || pageName === "isMySpacePage") selector = "#delform, #threadlist";
            if (pageName === "isMyfavoritePage") selector = "#favorite_ul";
            if (pageName === "isShowdarkroomPage") selector = "#darkroomtable";
            return div.querySelector(selector);
        }

        function appendContent(container, newContent) {
            if (!container || !newContent) return false;

            rememberExistingItems(container);
            const children = Array.from(newContent.children);
            if (children.length === 0) return false;

            let addedCount = 0;
            for (let i = 0; i < children.length; i++) {
                const key = getItemKey(children[i]);
                if (key && appendedItemKeys.has(key)) {
                    console.log("[98T] 跳过重复内容:", key);
                    continue;
                }
                const clone = children[i].cloneNode(true);
                if (clone.tagName === 'TR' && clone.querySelector('th')) {
                    continue;
                }
                if (pageName === "isPostPage") {
                    preparePostImagesForLazyLoad(clone, true);
                }
                container.appendChild(clone);
                if (key) appendedItemKeys.add(key);
                addedCount++;
            }

            return addedCount > 0;
        }

        function parseForumDate(value) {
            var text = String(value || "").trim();
            if (!text) return NaN;
            var now = new Date();
            var relative = text.match(/(\d+)\s*(秒|分钟|小时|天)前/);
            if (relative) {
                var unitMs = relative[2] === "秒" ? 1000 :
                    relative[2] === "分钟" ? 60000 :
                    relative[2] === "小时" ? 3600000 : 86400000;
                return Date.now() - parseInt(relative[1], 10) * unitMs;
            }
            if (/刚刚/.test(text)) return Date.now();
            var clock = text.match(/(今天|昨天|前天)\s*(\d{1,2}):(\d{2})/);
            if (clock) {
                var offset = clock[1] === "今天" ? 0 : clock[1] === "昨天" ? 1 : 2;
                return new Date(
                    now.getFullYear(), now.getMonth(), now.getDate() - offset,
                    parseInt(clock[2], 10), parseInt(clock[3], 10), 0
                ).getTime();
            }
            var normalized = text
                .replace(/[年\/]/g, "-")
                .replace(/月/g, "-")
                .replace(/日/g, " ")
                .replace(/\./g, "-")
                .replace(/\s+/g, " ")
                .trim();
            var timestamp = Date.parse(normalized);
            return Number.isFinite(timestamp) ? timestamp : NaN;
        }

        function getThreadSortTime(tbody, orderby) {
            var cells = tbody.querySelectorAll("td.by");
            if (!cells.length) return NaN;

            // 按发布时间排序时，强制从第一个 td.by（作者/发表时间栏）里的时间标签读取，
            // 不复用最后回复时间的取值逻辑，避免把回复时间当成发布时间。
            if (orderby === "dateline") {
                var publishCell = cells[0];
                if (!publishCell) return NaN;
                // 优先匹配带 title 的时间 span（Discuz 原生"发表时间"标签），
                // 其次是 time[datetime]、em 内的日期文本，最后兜底整格文字。
                var publishNode = publishCell.querySelector(
                    "span[title][id*='authorposton'], span[title][class*='time'], " +
                    "span[title], time[datetime], em span, em, time"
                );
                if (!publishNode) return NaN;
                var publishValue = publishNode.getAttribute("title") ||
                    publishNode.getAttribute("datetime") ||
                    publishNode.textContent;
                // 统一转成标准时间戳后返回
                return parseForumDate(publishValue);
            }

            // 回复时间排序：取最后一个 td.by
            var replyCell = cells[cells.length - 1];
            if (!replyCell) return NaN;
            var replyNode = replyCell.querySelector("span[title], time[datetime], em span, em, time");
            if (!replyNode) return NaN;
            var replyValue = replyNode.getAttribute("title") ||
                replyNode.getAttribute("datetime") ||
                replyNode.textContent;
            return parseForumDate(replyValue);
        }

        function enforceForumThreadOrder(container) {
            if (pageName !== "isForumDisplayPage" || !container) return;
            var currentURL = new URL(location.href);
            var orderby = currentURL.searchParams.get("orderby") || "lastpost";
            if (orderby !== "dateline" && orderby !== "lastpost") return;
            var direction = currentURL.searchParams.get("ascdesc") === "asc" ? 1 : -1;
            var rows = Array.from(container.children).filter(function(child) {
                return child.id && child.id.indexOf("normalthread_") === 0;
            });
            if (rows.length < 2) return;

            var decorated = rows.map(function(row, index) {
                return { row: row, index: index, time: getThreadSortTime(row, orderby) };
            });
            var validCount = decorated.filter(function(item) {
                return Number.isFinite(item.time);
            }).length;
            if (validCount < 2) return;

            // 时间戳统一转成标准数值后做降序（或升序）排列
            decorated.sort(function(a, b) {
                var aValid = Number.isFinite(a.time);
                var bValid = Number.isFinite(b.time);
                if (aValid && bValid && a.time !== b.time) {
                    return direction * (a.time - b.time);
                }
                if (aValid !== bValid) return aValid ? -1 : 1;
                return a.index - b.index;
            });

            // 排序后校验：确保有效时间的行严格按方向排列，无效时间的行保持原相对顺序
            var lastValidTime = null;
            var lastValidIndex = -1;
            var sortedOk = true;
            for (var i = 0; i < decorated.length; i++) {
                var t = decorated[i].time;
                if (!Number.isFinite(t)) continue;
                if (lastValidTime !== null) {
                    if (direction < 0 && t > lastValidTime) { sortedOk = false; break; }
                    if (direction > 0 && t < lastValidTime) { sortedOk = false; break; }
                }
                lastValidTime = t;
                lastValidIndex = i;
            }
            if (!sortedOk) {
                // 校验不通过时重新做一次稳定排序，确保最新发布的排在最前面
                decorated.sort(function(a, b) {
                    var aValid = Number.isFinite(a.time);
                    var bValid = Number.isFinite(b.time);
                    if (aValid && bValid) return direction * (a.time - b.time) || (a.index - b.index);
                    if (aValid !== bValid) return aValid ? -1 : 1;
                    return a.index - b.index;
                });
            }

            // 使用占位符只交换普通主题行，广告、分隔行和置顶主题保持原位。
            var placeholders = rows.map(function(row) {
                var marker = document.createComment("bgsh-thread-order");
                container.insertBefore(marker, row);
                row.remove();
                return marker;
            });
            decorated.forEach(function(item, index) {
                placeholders[index].replaceWith(item.row);
            });
        }

        function updatePagination(newHtml) {
            const div = document.createElement("div");
            div.innerHTML = newHtml;
            const newPgs = div.querySelectorAll(".pg");
            nextPageUrl = findNextPageUrl(div);

            if (!newPgs.length) return;
            const currentPgs = document.querySelectorAll(".pg");
            currentPgs.forEach(function(currentPg, index) {
                const source = newPgs[Math.min(index, newPgs.length - 1)];
                currentPg.innerHTML = source.innerHTML;
            });
        }

        async function loadNextPage() {
            if (pendingLoadTimer) {
                clearTimeout(pendingLoadTimer);
                pendingLoadTimer = null;
            }

            const url = preserveCurrentSort(getNextLink());
            if (!url || noMoreData) {
                if (!noMoreData) {
                    showToast("ℹ️ 已经是全部数据了", "info");
                    noMoreData = true;
                }
                setLoadState("✅ 已加载全部 " + loadedPageCount + " 页", true);
                if (pageObserver) pageObserver.disconnect();
                return;
            }

            if (isLoading || requestedUrls.has(url)) return;
            isLoading = true;
            let skipEmptyPage = false;
            requestedUrls.add(url);
            setLoadState("⏳ 正在加载第 " + (loadedPageCount + 1) + " 页...", true);
            console.log("[98T] 加载下一页:", url);

            try {
                const response = await fetch(url, { credentials: "include" });
                if (!response.ok) throw new Error("HTTP " + response.status);
                const html = await response.text();

                updatePagination(html);

                const newContent = extractNewContent(html);
                if (!newContent || newContent.children.length === 0) {
                    // 不设置固定空页上限：只要网站仍提供未访问的下一页就继续。
                    if (nextPageUrl && !requestedUrls.has(nextPageUrl)) {
                        console.log("[98T] 当前页无可追加内容，自动尝试下一页");
                        skipEmptyPage = true;
                    } else {
                        console.log("[98T] 没有新内容");
                        noMoreData = true;
                        setLoadState("✅ 已加载全部 " + loadedPageCount + " 页", true);
                    }
                    return;
                }

                let container = getContentContainer();
                if (!container) {
                    console.log("[98T] 找不到容器，创建新容器");
                    container = document.createElement("ul");
                    container.className = "searchresult";
                    const mainArea = document.querySelector(".bm, .main, #wrap");
                    if (mainArea) {
                        mainArea.appendChild(container);
                    } else {
                        document.body.appendChild(container);
                    }
                }

                const added = appendContent(container, newContent);
                if (added) {
                    loadedPageCount++;
                    console.log("[98T] 追加了", newContent.children.length, "个项目");
                    // 网站各页使用同一排序参数后，严格按返回顺序追加。
                    // 不再进行客户端日期解析和重排，避免相对时间解析造成错序。
                    setLoadState("继续加载第 " + (loadedPageCount + 1) + " 页", false);
                    const newSettings = getSettings();
                    await processPageContentBasedOnSettings(pageName, newSettings);
                    blockContentByUsers(newSettings);
                } else {
                    // 置顶帖或重复帖可能占满一页，不能因此提前结束整页加载。
                    if (nextPageUrl && !requestedUrls.has(nextPageUrl)) {
                        console.log("[98T] 当前页内容均已存在，自动跳到下一页");
                        skipEmptyPage = true;
                    } else {
                        console.log("[98T] 没有可追加的新内容");
                        noMoreData = true;
                        setLoadState("✅ 已加载全部 " + loadedPageCount + " 页", true);
                    }
                }

            } catch (error) {
                requestedUrls.delete(url);
                console.error("[98T] 加载失败:", error);
                showToast("❌ 加载下一页失败", "error");
                setLoadState("⚠️ 加载失败，点击重试", false);
            } finally {
                isLoading = false;
                if (skipEmptyPage && !noMoreData) {
                    setTimeout(loadNextPage, 120);
                } else {
                    checkAndLoad();
                }
            }
        }

        function checkAndLoad() {
            if (noMoreData || isLoading) return;

            const bodyHeight = Math.max(
                document.body.scrollHeight,
                document.documentElement.scrollHeight
            );
            const windowHeight = window.innerHeight;
            const scrollPosition = windowHeight + window.scrollY;

            if (bodyHeight <= windowHeight + 200 || scrollPosition >= bodyHeight - 900) {
                if (pendingLoadTimer) return;
                pendingLoadTimer = setTimeout(function() {
                    pendingLoadTimer = null;
                    loadNextPage();
                }, 500);
            }
        }

        async function processPageContentBasedOnSettings(pageName, settings) {
            if (pageName == "isForumDisplayPage") {
                if (settings.enableTitleStyle) stylePosts(settings);
                const currentURL = window.location.href;
                const queryParams = getQueryParams(currentURL);
                const fid = queryParams.fid;
                if (fid == 143 || fid == "143") {
                    blockingResolvedAction(settings);
                    isOnlyShowMoneyAction(settings);
                }
                await displayThreadBuyInfo(settings);
                displayThreadImages(settings);
            } else if (pageName == "isPostPage") {
                replacePMonPost();
                appendTitleFromHotImage();
                appendBuyNumber();
                showAvatarEvent();
                const userid = getUserId();
                if (userid) addQuickActionToPostButton();
            } else if (pageName == "isMySpacePage" || pageName == "isSpacePage") {
                await displayThreadBuyInfoOther(settings);
            }
        }

        loadMoreButton.addEventListener("click", loadNextPage);

        // 以页面底部哨兵为主触发器，避免仅依赖 body 高度导致第三页后失效。
        if ("IntersectionObserver" in window) {
            pageObserver = new IntersectionObserver(function(entries) {
                if (entries.some(function(entry) { return entry.isIntersecting; })) {
                    loadNextPage();
                }
            }, { root: null, rootMargin: "900px 0px", threshold: 0 });
            pageObserver.observe(loadSentinel);
        }

        // 旧浏览器或特殊页面结构下的滚动回退。
        window.addEventListener("scroll", () => {
            if (noMoreData || isLoading) return;

            const scrollPosition = window.innerHeight + window.scrollY;
            const bodyHeight = document.body.offsetHeight;

            if (scrollPosition >= bodyHeight - 400) {
                loadNextPage();
            }
        });

        setTimeout(checkAndLoad, 2000);

        const observer = new MutationObserver(() => {
            clearTimeout(mutationCheckTimer);
            mutationCheckTimer = setTimeout(checkAndLoad, 180);
        });
        observer.observe(document.body, { childList: true, subtree: true });

        console.log("[98T] 无限滚动已启动, 页面:", pageName);
    }
    // #endregion

    // #region 板块筛选功能
    function getBoardFilterGroup() {
        return GM_getValue('bgsh_filter_group', 'all');
    }
    function setBoardFilterGroup(val) {
        GM_setValue('bgsh_filter_group', val);
    }

    function getBoardFilterIndividual() {
        try {
            return JSON.parse(GM_getValue('bgsh_filter_individual', '[]'));
        } catch { return []; }
    }
    function setBoardFilterIndividual(fids) {
        GM_setValue('bgsh_filter_individual', JSON.stringify(fids));
    }

    function getBoardFilterCollapsed() {
        return GM_getValue('bgsh_filter_collapsed', false);
    }
    function setBoardFilterCollapsed(val) {
        GM_setValue('bgsh_filter_collapsed', val);
    }

    function buildFidMap() {
        const map = {};
        DEFAULT_TID_OPTIONS.forEach(function (opt) {
            map[opt.value] = opt.label;
        });
        return map;
    }

    function applyBoardFilter(mode, param, boardInfos) {
        let visibleFids = new Set();

        if (mode === 'all') {
            boardInfos.forEach(function (info) {
                info.element.style.display = '';
            });
            return;
        }

        if (mode === 'group') {
            const group = SEARCH_BOARD_GROUPS.find(function (g) { return g.label === param; });
            if (group) {
                group.fids.forEach(function (f) { visibleFids.add(f); });
            }
        } else if (mode === 'individual') {
            if (Array.isArray(param)) {
                param.forEach(function (f) { visibleFids.add(f); });
            }
        }

        let visibleCount = 0;
        boardInfos.forEach(function (info) {
            if (visibleFids.size === 0 || visibleFids.has(info.fid)) {
                info.element.style.display = '';
                visibleCount++;
            } else {
                info.element.style.display = 'none';
            }
        });

        const countEl = document.querySelector('.bgsh-board-filter-count');
        if (countEl) {
            countEl.textContent = '(显示 ' + visibleCount + '/' + boardInfos.length + ' 个板块)';
        }
    }

    function getCurrentFid() {
        const m = window.location.pathname.match(/forum-(\d+)-/);
        return m ? parseInt(m[1], 10) : null;
    }

    function initBoardFilter() {
        var boardElements = document.querySelectorAll('[id^="forum_"]');

        if (boardElements.length === 0) {
            boardElements = document.querySelectorAll('.fl_tb[id^="category_"] [id^="forum_"], .fl_tb table[id^="forum_"], .fl_tb tbody[id^="forum_"], .bm_c [id^="forum_"]');
        }

        if (boardElements.length === 0) {
            const cats = document.querySelectorAll('.fl_tb, .fl[class]');
            if (cats.length > 0) {
                if (!window._bgshFilterRetried) {
                    window._bgshFilterRetried = true;
                    setTimeout(initBoardFilter, 2000);
                }
                return;
            }
            return;
        }

        const fidMap = buildFidMap();
        var boardInfos = [];

        var processedIds = {};
        boardElements.forEach(function (el) {
            var m = el.id.match(/forum_(\d+)/);
            if (m) {
                var fid = parseInt(m[1], 10);
                if (processedIds[fid]) return;
                processedIds[fid] = true;

                var container = el.closest('.fl_tb, .fl, .bm, .bm_c, table') || el;
                if (container && container !== el) {
                } else {
                    var parentTable = el.closest('table');
                    if (parentTable) container = parentTable;
                }
                var fltb = container.closest('.fl_tb');
                if (fltb) container = fltb;

                boardInfos.push({ fid: fid, element: container });
            }
        });
        if (boardInfos.length === 0) return;

        const isCollapsed = getBoardFilterCollapsed();
        const filterBar = document.createElement('div');
        filterBar.className = 'bgsh-board-filter';
        filterBar.id = 'bgsh-board-filter';

        function buildGroupsHTML() {
            var html = '<div class="bgsh-board-filter-section">';
            html += '<div class="bgsh-board-filter-section-title">按分组筛选</div>';
            html += '<div class="bgsh-board-filter-groups">';
            html += '<button class="bgsh-board-filter-btn" data-mode="all" data-param="">🌐 全部</button>';
            SEARCH_BOARD_GROUPS.forEach(function (g) {
                html += '<button class="bgsh-board-filter-btn" data-mode="group" data-param="' + g.label.replace(/"/g, '&quot;') + '">' + g.label + '</button>';
            });
            html += '</div></div>';
            return html;
        }

        function buildIndividualHTML() {
            var html = '<div class="bgsh-board-filter-section">';
            html += '<div class="bgsh-board-filter-section-title">📂 板块列表 — 点击板块名进入, 勾选后筛选首页</div>';
            html += '<div class="bgsh-board-filter-rows">';
            SEARCH_BOARD_GROUPS.forEach(function (group) {
                group.fids.forEach(function (fid) {
                    var label = fidMap[fid] || ('fid=' + fid);
                    var boardUrl = '/forum-' + fid + '-1.html';
                    html += '<div class="bgsh-board-filter-row" data-fid="' + fid + '">';
                    html += '<label class="bgsh-board-filter-cb">';
                    html += '<input type="checkbox" value="' + fid + '">';
                    html += '<a href="' + boardUrl + '" class="bgsh-board-link" target="_self">' + label + '</a>';
                    html += '</label>';
                    html += '<span class="bgsh-board-types">';
                    html += '<a href="' + boardUrl + '" class="bgsh-type-pill">全部</a>';
                    html += '</span>';
                    html += '</div>';
                });
            });
            html += '</div></div>';
            return html;
        }

        filterBar.innerHTML =
            '<div class="bgsh-board-filter-header">' +
            '<span>📋 板块筛选</span>' +
            '<span class="bgsh-board-filter-toggle">' + (isCollapsed ? '展开 ▼' : '收起 ▲') + '</span>' +
            '</div>' +
            '<div class="bgsh-board-filter-body' + (isCollapsed ? ' collapsed' : '') + '">' +
            buildGroupsHTML() +
            buildIndividualHTML() +
            '<div class="bgsh-board-filter-count">(共 ' + boardInfos.length + ' 个板块)</div>' +
            '</div>';

        const contentArea = document.querySelector('#wp, .wp, #ct, .ct, #mainarea, .mainbox, #content');
        if (contentArea) {
            contentArea.insertBefore(filterBar, contentArea.firstChild);
        } else {
            document.body.insertBefore(filterBar, document.body.firstChild);
        }

        const header = filterBar.querySelector('.bgsh-board-filter-header');
        const body = filterBar.querySelector('.bgsh-board-filter-body');
        const toggle = filterBar.querySelector('.bgsh-board-filter-toggle');
        header.addEventListener('click', function (e) {
            if (e.target.closest('.bgsh-board-filter-btn') || e.target.closest('label')) return;
            const nowCollapsed = body.classList.toggle('collapsed');
            toggle.textContent = nowCollapsed ? '展开 ▼' : '收起 ▲';
            setBoardFilterCollapsed(nowCollapsed);
        });

        const groupButtons = filterBar.querySelectorAll('.bgsh-board-filter-btn');
        groupButtons.forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                groupButtons.forEach(function (b) { b.classList.remove('active'); });
                this.classList.add('active');

                const allCheckboxes = filterBar.querySelectorAll('.bgsh-board-filter-row input[type="checkbox"]');
                allCheckboxes.forEach(function (cb) { cb.checked = false; });

                const mode = this.dataset.mode;
                const param = this.dataset.param;
                if (mode === 'all') {
                    setBoardFilterGroup('all');
                    setBoardFilterIndividual([]);
                    applyBoardFilter('all', null, boardInfos);
                } else if (mode === 'group') {
                    setBoardFilterGroup(param);
                    setBoardFilterIndividual([]);
                    applyBoardFilter('group', param, boardInfos);
                }
            });
        });

        const boardCheckboxes = filterBar.querySelectorAll('.bgsh-board-filter-row input[type="checkbox"]');
        boardCheckboxes.forEach(function (cb) {
            cb.addEventListener('change', function (e) {
                e.stopPropagation();
                const checkedFids = [];
                filterBar.querySelectorAll('.bgsh-board-filter-row input[type="checkbox"]').forEach(function (c) {
                    if (c.checked) checkedFids.push(parseInt(c.value, 10));
                });
                groupButtons.forEach(function (b) { b.classList.remove('active'); });
                if (checkedFids.length === 0) {
                    setBoardFilterGroup('all');
                    setBoardFilterIndividual([]);
                    const allBtn = filterBar.querySelector('.bgsh-board-filter-btn[data-mode="all"]');
                    if (allBtn) allBtn.classList.add('active');
                    applyBoardFilter('all', null, boardInfos);
                } else {
                    setBoardFilterGroup('');
                    setBoardFilterIndividual(checkedFids);
                    applyBoardFilter('individual', checkedFids, boardInfos);
                }
            });
        });

        const savedIndividual = getBoardFilterIndividual();
        if (savedIndividual && savedIndividual.length > 0) {
            filterBar.querySelectorAll('.bgsh-board-filter-row input[type="checkbox"]').forEach(function (cb) {
                const fid = parseInt(cb.value, 10);
                if (savedIndividual.indexOf(fid) !== -1) {
                    cb.checked = true;
                }
            });
            groupButtons.forEach(function (b) { b.classList.remove('active'); });
            applyBoardFilter('individual', savedIndividual, boardInfos);
            return;
        }

        const savedGroup = getBoardFilterGroup();
        if (savedGroup && savedGroup !== 'all') {
            const savedBtn = filterBar.querySelector('.bgsh-board-filter-btn[data-mode="group"][data-param="' + savedGroup.replace(/"/g, '&quot;') + '"]');
            if (savedBtn) {
                savedBtn.click();
                return;
            }
        }

        const allBtn = filterBar.querySelector('.bgsh-board-filter-btn[data-mode="all"]');
        if (allBtn) allBtn.classList.add('active');
    }
    // #endregion

    // #region 其他功能 (保持原样)
    function removeIndex() {
        window.addEventListener("load", function() {
            const diyChart = document.querySelector("#diy_chart");
            if (diyChart) diyChart.remove();
        });
    }

    function PostContent() {
        if (!window.location.href.includes("forum.php?mod=post&action=newthread")) return;

        const link = document.createElement("a");
        link.href = "/forum.php?mod=redirect&goto=findpost&ptid=1708826&pid=16039784";
        link.textContent = "📖 发帖须知";
        link.target = "_blank";
        link.style.cssText = "margin-right: 8px; color: #f7971e; text-decoration: none; font-weight: 500;";

        const organizeButton = document.createElement("li");
        organizeButton.className = "a";
        organizeButton.innerHTML = '<button id="organizeBtn" type="button" style="padding: 4px 12px; border: none; border-radius: 6px; background: linear-gradient(135deg, #f7971e, #ffd200); color: #3d2a1a; cursor: pointer;">📋 整理</button>';

        const shareButton = document.createElement("li");
        shareButton.className = "a";
        shareButton.innerHTML = '<button id="shareBtn" type="button" style="padding: 4px 12px; border: none; border-radius: 6px; background: linear-gradient(135deg, #f093fb, #f5576c); color: #fff; cursor: pointer;">🔄 自转</button>';

        const ulElement = document.querySelector(".tb.cl.mbw");
        if (ulElement) {
            const li = document.createElement("li");
            li.className = "a";
            li.appendChild(link);
            ulElement.appendChild(li);
            ulElement.appendChild(organizeButton);
            ulElement.appendChild(shareButton);
        }

        var ttttype = "";
        const modalContent = `
            <div id="organizeModal" style="display:none; position:fixed; z-index:1000; left:50%; top:50%; transform:translate(-50%, -50%); background:rgba(255,248,235,0.92); backdrop-filter:blur(20px); padding:24px; border-radius:16px; box-shadow:0 32px 80px rgba(0,0,0,0.25); border:1px solid rgba(255,200,150,0.3); max-width:92vw; max-height:90vh; overflow-y:auto;">
                <div style="display:grid; gap:12px;">
                    <div><strong>【资源名称】：</strong><input type="text" id="resourceName" style="width:100%; padding:6px 12px; border:2px solid rgba(0,0,0,0.06); border-radius:8px; background:rgba(255,255,255,0.5);"/></div>
                    <div><strong>【资源类型】：</strong>
                        <label><input type="radio" name="resourceType" value="影片"/>影片</label>
                        <label><input type="radio" name="resourceType" value="视频" checked/>视频</label>
                        <label><input type="radio" name="resourceType" value="动漫"/>动漫</label>
                        <label><input type="radio" name="resourceType" value="套图"/>套图</label>
                        <label><input type="radio" name="resourceType" value="游戏"/>游戏</label>
                    </div>
                    <div><strong>【是否有码】：</strong>
                        <label><input type="radio" name="censorship" value="有码"/>有码</label>
                        <label><input type="radio" name="censorship" value="无码" checked/>无码</label>
                    </div>
                    <div><strong>【是否水印】：</strong>
                        <label><input type="radio" name="watermark" value="有水印"/>有水印</label>
                        <label><input type="radio" name="watermark" value="无水印" checked/>无水印</label>
                    </div>
                    <div><strong>【字幕】：</strong>
                        <label><input type="radio" name="subtitle" value="中文字幕"/>中文字幕</label>
                        <label><input type="radio" name="subtitle" value="日文字幕"/>日文字幕</label>
                        <label><input type="radio" name="subtitle" value="英文字幕"/>英文字幕</label>
                        <label><input type="radio" name="subtitle" value="无字幕" checked/>无字幕</label>
                    </div>
                    <div><strong>【资源大小】：</strong>
                        <input type="text" id="resourceSize" placeholder="大小" style="padding:6px 12px; border:2px solid rgba(0,0,0,0.06); border-radius:8px; background:rgba(255,255,255,0.5);"/>
                        <label><input type="radio" name="sizeUnit" value="M" checked/>M</label>
                        <label><input type="radio" name="sizeUnit" value="G"/>G</label>
                        <label><input type="radio" name="sizeUnit" value="T"/>T</label>
                    </div>
                    <div><strong>【下载类型】：</strong>
                        <label><input type="radio" name="downType" value="115ED2K" checked/>115ED2K</label>
                        <label><input type="radio" name="downType" value="BT/磁链"/>BT/磁链</label>
                        <label><input type="radio" name="downType" value="ED2K"/>ED2K</label>
                        <label><input type="radio" name="downType" value="夸克网盘"/>夸克网盘</label>
                        <label><input type="radio" name="downType" value="百度网盘"/>百度网盘</label>
                        <label><input type="radio" name="downType" value="PikPak网盘"/>PikPak网盘</label>
                        <label><input type="radio" name="downType" value="其它网盘"/>其它网盘</label>
                    </div>
                    <div>视频数量: <input type="text" id="videoCount" placeholder="视频数量" style="padding:6px 12px; border:2px solid rgba(0,0,0,0.06); border-radius:8px; background:rgba(255,255,255,0.5);"/></div>
                    <div>图片数量: <input type="text" id="imageCount" placeholder="图片数量" style="padding:6px 12px; border:2px solid rgba(0,0,0,0.06); border-radius:8px; background:rgba(255,255,255,0.5);"/></div>
                    <div>配额数量: <input type="text" id="quota" placeholder="配额数量" style="padding:6px 12px; border:2px solid rgba(0,0,0,0.06); border-radius:8px; background:rgba(255,255,255,0.5);"/></div>
                    <div><strong>【资源预览】：</strong></div>
                    <div><strong>【资源链接】：</strong><input type="text" id="resourceLink" style="width:100%; padding:6px 12px; border:2px solid rgba(0,0,0,0.06); border-radius:8px; background:rgba(255,255,255,0.5);"/></div>
                    <button id="insetBtn" type="button" style="padding:8px 20px; border:none; border-radius:8px; background:linear-gradient(135deg,#f7971e,#ffd200); color:#3d2a1a; cursor:pointer; font-weight:500;">✅ 插入</button>
                </div>
            </div>`;
        document.body.insertAdjacentHTML("beforeend", modalContent);

        document.getElementById("organizeBtn").addEventListener("click", function() {
            document.getElementById("organizeModal").style.display = "block";
            ttttype = "整理";
        });
        document.getElementById("shareBtn").addEventListener("click", function() {
            document.getElementById("organizeModal").style.display = "block";
            ttttype = "自转";
        });

        document.getElementById("insetBtn").addEventListener("click", function() {
            const resourceName = document.getElementById("resourceName").value;
            const resourceType = document.querySelector('input[name="resourceType"]:checked')?.value;
            const censorship = document.querySelector('input[name="censorship"]:checked')?.value;
            const watermark = document.querySelector('input[name="watermark"]:checked')?.value;
            const subtitle = document.querySelector('input[name="subtitle"]:checked')?.value;
            const resourceLink = document.getElementById("resourceLink").value;
            const downType = document.querySelector('input[name="downType"]:checked')?.value;
            const resourceSize = document.getElementById("resourceSize").value;
            const sizeUnit = document.querySelector('input[name="sizeUnit"]:checked').value;
            const videoCount = document.getElementById("videoCount").value;
            const imageCount = document.getElementById("imageCount").value;
            const quota = document.getElementById("quota").value;

            let resourceSizeStr = resourceSize ? `${resourceSize}${sizeUnit}` : "";
            let videoCountStr = videoCount ? `${videoCount}V` : "";
            let imageCountStr = imageCount ? `${imageCount}P` : "";
            let quotaStr = quota ? `${quota}配额` : "";

            const content = `
                【资源名称】：${resourceName}<br>
                【资源类型】：${resourceType}<br>
                【是否有码】：${censorship} @ ${watermark} @ ${subtitle}<br>
                【资源大小】：${resourceSizeStr}/${videoCountStr}/${imageCountStr}/${quotaStr}<br>
                【资源预览】：<br>
                【资源链接】：<div class="blockcode"><blockquote>${resourceLink}</blockquote></div><br>
            `;

            const iframe = document.querySelector(".area iframe");
            if (iframe && iframe.contentDocument) {
                const body = iframe.contentDocument.body;
                if (body && body.isContentEditable) {
                    body.innerHTML = content;
                }
            }

            const title = `【${ttttype}】【${downType}】${resourceName}【${resourceSizeStr}/${videoCountStr}/${imageCountStr}/${quotaStr}】`;
            const subjectInput = document.getElementById("subject");
            if (subjectInput) subjectInput.value = title;

            var selectElement = document.getElementById("typeid");
            if (selectElement) selectElement.setAttribute("selecti", "8");

            var aElement = document.querySelector(".ftid a#typeid_ctrl");
            if (aElement) {
                aElement.textContent = "情色分享";
                aElement.setAttribute("initialized", "true");
            }

            document.getElementById("organizeModal").style.display = "none";
            showToast("✅ 帖子内容已整理", "success");
        });
    }

    function createMenuButton(settings) {
        const menuButton = document.createElement("button");
        menuButton.title = settings.menuButtonIsVisible ? "隐藏工具栏" : "显示工具栏";

        const eyeOpenSVG = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block;">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            </svg>
        `;

        const eyeCloseSVG = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block;">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
        `;

        const buttonColor = settings.menuButtonIsVisible ? "#f7971e" : "#ff6b6b";

        menuButton.innerHTML = settings.menuButtonIsVisible ? eyeOpenSVG : eyeCloseSVG;

        Object.assign(menuButton.style, {
            position: "fixed",
            zIndex: "1001",
            cursor: "pointer",
            padding: "10px",
            borderRadius: "50%",
            backgroundColor: buttonColor,
            color: "white",
            border: "none",
            boxShadow: "0 4px 20px rgba(247,151,30,0.3)",
            transition: "all 0.3s ease",
            width: "44px",
            height: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            lineHeight: "1",
            outline: "none",
            right: "12px",
        });

        menuButton.addEventListener('mouseenter', () => {
            menuButton.style.transform = 'scale(1.1)';
            menuButton.style.boxShadow = '0 6px 30px rgba(247,151,30,0.5)';
        });
        menuButton.addEventListener('mouseleave', () => {
            menuButton.style.transform = 'scale(1)';
            menuButton.style.boxShadow = '0 4px 20px rgba(247,151,30,0.3)';
        });

        return menuButton;
    }

    function toggleContainer(menuButton, container) {
        const settings = getSettings();
        let isVisible = settings.menuButtonIsVisible;

        const eyeOpenSVG = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block;">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            </svg>
        `;

        const eyeCloseSVG = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block;">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
        `;

        menuButton.addEventListener("click", () => {
            if (isVisible) {
                container.style.display = "none";
                menuButton.innerHTML = eyeCloseSVG;
                menuButton.title = "显示工具栏";
                menuButton.style.backgroundColor = "#ff6b6b";
                menuButton.style.boxShadow = '0 4px 20px rgba(255,107,107,0.3)';
                isVisible = false;
            } else {
                container.style.display = "flex";
                menuButton.innerHTML = eyeOpenSVG;
                menuButton.title = "隐藏工具栏";
                menuButton.style.backgroundColor = "#f7971e";
                menuButton.style.boxShadow = '0 4px 20px rgba(247,151,30,0.3)';
                isVisible = true;
            }
            GM_setValue("menuButtonIsVisible", isVisible);
        });
    }

    function setMenuButtonPosition(menuButton, container) {
        if (!document.body.contains(menuButton)) {
            document.body.appendChild(menuButton);
        }

        requestAnimationFrame(() => {
            let containerRect = container.getBoundingClientRect();

            if (containerRect.top === 0 && containerRect.bottom === 0) {
                menuButton.style.top = '80px';
                menuButton.style.right = '12px';
                return;
            }

            const buttonHeight = menuButton.offsetHeight || 44;
            const gap = 16;
            let topPos = containerRect.top - buttonHeight - gap;

            if (topPos < 10) {
                topPos = containerRect.top + 10;
            }

            if (topPos + buttonHeight > window.innerHeight - 10) {
                topPos = window.innerHeight - buttonHeight - 10;
            }

            menuButton.style.top = topPos + 'px';
            menuButton.style.right = '12px';
        });
    }

    function createt98tButton(buttonContainer) {
        var t98tButton = createButton("t98tButton", "⚙️ 功能设置", () => createSettingsUI(getSettings()));
        buttonContainer.appendChild(t98tButton);
    }
    // #endregion

    // #region 更新检查 (保持原样)
    function compareVersions(left, right) {
        var a = String(left || "0").split(".").map(function(part) { return parseInt(part, 10) || 0; });
        var b = String(right || "0").split(".").map(function(part) { return parseInt(part, 10) || 0; });
        var length = Math.max(a.length, b.length);
        for (var i = 0; i < length; i++) {
            var difference = (a[i] || 0) - (b[i] || 0);
            if (difference !== 0) return difference;
        }
        return 0;
    }

    async function checkForUpdates() {
        const currentVersion = GM.info.script.version;
        const updateURL = "https://sleazyfork.org/zh-CN/scripts/512445-%E4%B9%9D%E5%85%AB%E5%A0%82%E6%B0%B8%E4%B9%85%E7%BD%91%E5%9D%80www-98t-la/code";

        try {
            let response = await fetch(updateURL);
            let data = await response.text();
            const matchVersion = data.match(/@version\s+([\d.]+)/);

            if (matchVersion && matchVersion[1] && compareVersions(matchVersion[1], currentVersion) > 0) {
                showUpdateDialog();
            }
            GM_setValue("lastCheckedUpdate", Date.now());
        } catch (error) {
            console.error("检查更新时出错:", error);
        }
    }

    function showUpdateDialog() {
        const dialogHTML = `
            <div style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); backdrop-filter:blur(12px); z-index:99999; display:flex; justify-content:center; align-items:center;">
                <div style="background:rgba(255,248,235,0.92); backdrop-filter:blur(20px); padding:28px 36px; border-radius:20px; text-align:center; border:1px solid rgba(255,200,150,0.3); box-shadow:0 32px 80px rgba(0,0,0,0.25); max-width:400px;">
                    <div style="font-size:48px; margin-bottom:12px;">🎉</div>
                    <p style="font-size:16px; font-weight:600; color:#4a2e1b; margin-bottom:8px;">有新版本可用！</p>
                    <p style="font-size:13px; color:#666; margin-bottom:20px;">九八堂脚本已更新，请点击下方按钮更新</p>
                    <a href="https://sleazyfork.org/zh-CN/scripts/512445-%E4%B9%9D%E5%85%AB%E5%A0%82%E6%B0%B8%E4%B9%85%E7%BD%91%E5%9D%80www-98t-la" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:10px 32px; background:linear-gradient(135deg,#f7971e,#ffd200); color:#3d2a1a; border-radius:10px; text-decoration:none; font-weight:500; margin-bottom:12px;">🔄 立即更新</a>
                    <br>
                    <button onclick="this.closest('div[style]').parentElement.remove();" style="padding:6px 20px; border:none; background:rgba(0,0,0,0.06); border-radius:8px; cursor:pointer; color:#666; font-size:13px;">关闭</button>
                </div>
            </div>`;

        const tempDiv = document.createElement("div");
        tempDiv.className = "updateDialog";
        tempDiv.innerHTML = dialogHTML;
        document.body.appendChild(tempDiv);
    }
    // #endregion

    // #region 设置界面 (升级版)
    const BACKUP_LEGACY_KEYS = new Set([
        "logoText", "tipsText", "quickReplyText", "displayBlockedTips", "autoPagination",
        "showHeatLevelBadge",
        "showImageButton", "defaultShowPostImages", "defaultHidePostImages", "enableTitleStyle", "titleStyleSize", "titleStyleWeight",
        "largeResourceThresholdGb",
        "blockedUsers", "followedAuthors", "showAvatar", "maxGradeThread",
        "displayThreadImages", "previewWheelResizeEnabled",
        "threadPreviewCount", "visitedThreadColor", "displayThreadBuyInfo", "wideThreadLayout", "authorOnlyPosts",
        "postImageLazyLoad",
        "postImageLazyBatchSize", "showDown", "showCopyCode",
        "showFastPost", "showFastReply", "showQuickGrade", "showQuickStar",
        "showClickDouble", "showViewRatings", "showPayLog", "showFastCopy",
        "blockingResolved", "isOnlyShowMoney", "blockingIndex", "menuButtonIsVisible",
        // 📤 115推送（内嵌模块使用裸键存储，需显式纳入备份）
        "webDownloadFolderId", "botDownloadUrl", "titleRemoveWords", "titleMaxLength",
        "enableAutoFolderByTitle", "enableAutoExtractAfterDownload",
        "enableDeleteArchiveAfterExtract", "enableUnwrapSingleFolder",
        "enableAutoExtractPassword", "extractPassword",
        "autoExtractStartDelaySec", "autoExtractStartRetryCount",
        "autoExtractPollCount", "autoExtractPollIntervalSec",
        "extractProgressPollCount", "extractProgressPollIntervalSec",
        // 🔍 搜索加强版设置与预设方案
        "_98enhanced_settings_v2", "_98enhanced_filter_presets_v1"
    ]);

    function isVolatileBackupKey(key) {
        return key === "lastCheckedUpdate" ||
            key === "bgshAuthorTodayThreadCountCacheV2" ||
            key === "bgshAuthorTodayThreadInfoCacheV3" ||
            key.indexOf("bgsh_cache_") === 0;
    }

    function isImportableBackupKey(key) {
        return typeof key === "string" && !isVolatileBackupKey(key) &&
            (BACKUP_LEGACY_KEYS.has(key) || key.indexOf("bgsh") === 0);
    }

    function createBackupPayload(overrideTimestampMs) {
        var keys = typeof GM_listValues === "function" ? GM_listValues() : [];
        var data = {};
        keys.forEach(function(key) {
            if (!isImportableBackupKey(key)) return;
            var value = GM_getValue(key, undefined);
            if (value !== undefined) data[key] = value;
        });
        var scriptVersion = typeof GM !== "undefined" && GM.info && GM.info.script
            ? GM.info.script.version
            : scriptVer.replace("v", "");
        var ts = Number.isFinite(overrideTimestampMs) && overrideTimestampMs > 0
            ? overrideTimestampMs
            : Date.now();
        return {
            app: "98T Helper",
            schemaVersion: 1,
            scriptVersion: scriptVersion,
            exportedAt: new Date(ts).toISOString(),
            data: data
        };
    }

    function exportSettingsBackup() {
        var now = Date.now();
        var payload = createBackupPayload(now);
        markLocalBackupModified(now);
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        var date = new Date(now).toISOString().slice(0, 10);
        link.href = url;
        link.download = "98T-helper-backup-" + date + ".json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
        return Object.keys(payload.data).length;
    }

    function applyImportedBackupPayload(payload) {
        if (!payload || payload.app !== "98T Helper" || payload.schemaVersion !== 1 ||
            !payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
            throw new Error("备份文件格式不正确");
        }
        var entries = Object.entries(payload.data).filter(function(entry) {
            return isImportableBackupKey(entry[0]) && entry[1] !== undefined;
        });
        if (!entries.length) throw new Error("备份中没有可导入的数据");
        entries.forEach(function(entry) { GM_setValue(entry[0], entry[1]); });
        return entries.length;
    }

    async function importSettingsBackup(file) {
        if (!file) return 0;
        var raw = await file.text();
        var payload = JSON.parse(raw);
        if (!payload || payload.app !== "98T Helper" || payload.schemaVersion !== 1 ||
            !payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
            throw new Error("备份文件格式不正确");
        }
        var entries = Object.entries(payload.data).filter(function(entry) {
            return isImportableBackupKey(entry[0]) && entry[1] !== undefined;
        });
        if (!entries.length) throw new Error("备份中没有可导入的数据");
        if (!window.confirm("将覆盖当前的 " + entries.length + " 项设置/收藏数据，确定继续吗？")) return 0;
        entries.forEach(function(entry) { GM_setValue(entry[0], entry[1]); });
        var importedTime = Date.parse(payload.exportedAt) || Date.now();
        markLocalBackupModified(Math.max(Date.now(), importedTime));
        return entries.length;
    }

    // ===== OneDrive 云端同步模块（应用备份 / 98 堂） =====
    const OD_CLIENT_ID_KEY = "od_client_id_v1";
    const OD_AUTH_STATE_KEY = "od_auth_state_v1";
    const OD_PKCE_PENDING_KEY = "od_pkce_pending_v1";
    const OD_SYNC_META_KEY = "od_sync_meta_v1";
    const OD_REDIRECT_URI = "https://login.microsoftonline.com/common/oauth2/nativeclient";
    const OD_SCOPES = "offline_access Files.ReadWrite User.Read";
    const OD_PARENT_FOLDER_NAME = "应用备份";
    const OD_TARGET_FOLDER_NAME = "98 堂";
    const OD_BACKUP_FILENAME = "98T-helper-backup.json";

    function isSyncTrackedUserKey(key) {
        if (!isImportableBackupKey(key)) return false;
        if (key === "bgsh_preview_cache" || key === "bgsh_uid") return false;
        if (key.indexOf("bgshSaleThreadMeta") === 0) return false;
        if (key.indexOf("bgshFollowAuthorSeenUpdates") === 0) return false;
        return true;
    }

    function stableCanonicalStringify(val) {
        if (val === null || typeof val !== "object") {
            return JSON.stringify(val);
        }
        if (Array.isArray(val)) {
            return "[" + val.map(stableCanonicalStringify).join(",") + "]";
        }
        var sortedKeys = Object.keys(val).sort();
        return "{" + sortedKeys.map(function(k) {
            return JSON.stringify(k) + ":" + stableCanonicalStringify(val[k]);
        }).join(",") + "}";
    }

    function computeBackupDataHash(dataObj) {
        var source = dataObj && typeof dataObj === "object" ? dataObj : {};
        var keys = Object.keys(source).filter(isSyncTrackedUserKey).sort();
        var parts = [];
        for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            parts.push(k + "=" + stableCanonicalStringify(source[k]));
        }
        var str = parts.join("\n");
        var h1 = 0x811c9dc5;
        var h2 = 0x01000193;
        for (var j = 0; j < str.length; j++) {
            var c = str.charCodeAt(j);
            h1 ^= c;
            h1 = Math.imul(h1, 0x01000193) >>> 0;
            h2 ^= (c + j) & 0xffff;
            h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
        }
        return str.length + ":" + h1.toString(16) + ":" + h2.toString(16);
    }

    function computeCurrentLocalBackupHash() {
        var payload = createBackupPayload();
        return computeBackupDataHash(payload.data);
    }

    function getOneDriveSyncMeta() {
        var raw = getJSONValue(OD_SYNC_META_KEY, null);
        if (!raw || typeof raw !== "object") {
            return null;
        }
        return {
            lastSeenHash: String(raw.lastSeenHash || ""),
            localModifiedAt: Number(raw.localModifiedAt) || 0,
            lastSyncedAt: Number(raw.lastSyncedAt) || 0
        };
    }

    function saveOneDriveSyncMeta(meta) {
        GM_setValue(OD_SYNC_META_KEY, JSON.stringify({
            lastSeenHash: String(meta.lastSeenHash || ""),
            localModifiedAt: Number(meta.localModifiedAt) || 0,
            lastSyncedAt: Number(meta.lastSyncedAt) || 0
        }));
    }

    function ensureSyncMetaInitialized() {
        try {
            var currentHash = computeCurrentLocalBackupHash();
            var meta = getOneDriveSyncMeta();
            if (!meta) {
                var initMeta = {
                    lastSeenHash: currentHash,
                    localModifiedAt: 0,
                    lastSyncedAt: 0
                };
                saveOneDriveSyncMeta(initMeta);
                return initMeta;
            }
            if (currentHash !== meta.lastSeenHash) {
                meta.lastSeenHash = currentHash;
                meta.localModifiedAt = Date.now();
                saveOneDriveSyncMeta(meta);
            }
            return meta;
        } catch (e) {
            errorLog("初始化同步元数据失败:", e);
            return { lastSeenHash: "", localModifiedAt: 0, lastSyncedAt: 0 };
        }
    }

    function markLocalBackupModified(timestampMs) {
        try {
            var ts = Number.isFinite(timestampMs) && timestampMs > 0 ? timestampMs : Date.now();
            var currentHash = computeCurrentLocalBackupHash();
            var prev = getOneDriveSyncMeta() || { lastSyncedAt: 0 };
            saveOneDriveSyncMeta({
                lastSeenHash: currentHash,
                localModifiedAt: ts,
                lastSyncedAt: Number(prev.lastSyncedAt) || 0
            });
        } catch (e) {
            errorLog("记录本地备份修改时间失败:", e);
        }
    }

    function getLocalBackupSyncState() {
        var currentHash = computeCurrentLocalBackupHash();
        var meta = getOneDriveSyncMeta();
        if (!meta) {
            meta = { lastSeenHash: currentHash, localModifiedAt: 0, lastSyncedAt: 0 };
            saveOneDriveSyncMeta(meta);
        } else if (currentHash !== meta.lastSeenHash) {
            meta.lastSeenHash = currentHash;
            meta.localModifiedAt = Date.now();
            saveOneDriveSyncMeta(meta);
        }
        return {
            currentHash: currentHash,
            localModifiedAt: Number(meta.localModifiedAt) || 0,
            lastSyncedAt: Number(meta.lastSyncedAt) || 0
        };
    }

    function getOneDriveClientId() {
        return String(GM_getValue(OD_CLIENT_ID_KEY, "") || "").trim();
    }

    function setOneDriveClientId(clientId) {
        GM_setValue(OD_CLIENT_ID_KEY, String(clientId || "").trim());
    }

    function getOneDriveAuthState() {
        var state = getJSONValue(OD_AUTH_STATE_KEY, null);
        if (!state || typeof state !== "object") return null;
        if (!state.accessToken && !state.refreshToken) return null;
        return state;
    }

    function isOneDriveLoggedIn() {
        return Boolean(getOneDriveAuthState());
    }

    function saveOneDriveAuthState(state) {
        if (!state) {
            GM_deleteValue(OD_AUTH_STATE_KEY);
            return;
        }
        GM_setValue(OD_AUTH_STATE_KEY, JSON.stringify(state));
    }

    function formatSyncDateTime(ts) {
        var num = Number(ts) || 0;
        if (num <= 0) return "尚未同步";
        try {
            return new Date(num).toLocaleString("zh-CN", { hour12: false });
        } catch (e) {
            return new Date(num).toISOString();
        }
    }

    function getOneDriveStatusHintText() {
        var auth = getOneDriveAuthState();
        var meta = getOneDriveSyncMeta();
        if (!auth) {
            return "当前未登录 OneDrive（点击上方灰色「OneDrive」按钮登录，登录后变为绿色）。";
        }
        var accountLabel = auth.accountName || "已授权账户";
        var syncLabel = meta && meta.lastSyncedAt > 0
            ? "上次同步：" + formatSyncDateTime(meta.lastSyncedAt)
            : "尚未执行云端同步";
        return "✅ 已登录 OneDrive（" + accountLabel + "） · 备份路径：/" + OD_PARENT_FOLDER_NAME + "/" + OD_TARGET_FOLDER_NAME + " · " + syncLabel;
    }

    function refreshOneDriveButtonsUI() {
        var authBtn = document.getElementById("onedriveAuthBtn");
        var hintEl = document.getElementById("onedriveSyncStatusHint");
        var loggedIn = isOneDriveLoggedIn();
        if (authBtn) {
            authBtn.classList.toggle("bgsh-od-btn-logged-in", loggedIn);
            authBtn.classList.toggle("bgsh-od-btn-logged-out", !loggedIn);
            authBtn.title = loggedIn ? "OneDrive 已登录（点击查看账户或退出登录）" : "OneDrive 未登录（点击配置并登录）";
        }
        if (hintEl) {
            hintEl.textContent = getOneDriveStatusHintText();
        }
    }

    function gmHttpRequest(options) {
        return new Promise(function(resolve, reject) {
            if (typeof GM_xmlhttpRequest !== "function") {
                reject(new Error("当前脚本管理器不支持 GM_xmlhttpRequest"));
                return;
            }
            GM_xmlhttpRequest({
                method: options.method || "GET",
                url: options.url,
                headers: options.headers || {},
                data: options.data,
                timeout: options.timeout || 25000,
                onload: function(resp) {
                    resolve({
                        status: resp.status,
                        responseText: resp.responseText || "",
                        responseHeaders: resp.responseHeaders || ""
                    });
                },
                onerror: function(err) {
                    reject(new Error((err && err.error) || "网络请求失败"));
                },
                ontimeout: function() {
                    reject(new Error("请求超时，请检查网络连接"));
                }
            });
        });
    }

    function generateRandomUrlSafeString(byteLen) {
        var arr = new Uint8Array(byteLen || 32);
        window.crypto.getRandomValues(arr);
        var bin = "";
        for (var i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
        return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    }

    async function computePkceChallenge(verifier) {
        var data = new TextEncoder().encode(verifier);
        var digest = await window.crypto.subtle.digest("SHA-256", data);
        var bytes = new Uint8Array(digest);
        var bin = "";
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    }

    async function postOneDriveTokenEndpoint(formParams) {
        var body = new URLSearchParams(formParams).toString();
        var tokenUrl = "https://login.microsoftonline.com/common/oauth2/v2.0/token";
        var resp = await gmHttpRequest({
            method: "POST",
            url: tokenUrl,
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Origin": ""
            },
            data: body
        });
        var parsed = null;
        try { parsed = JSON.parse(resp.responseText); } catch (e) {}
        // 兼容用户将 Azure 应用注册为 SPA 类型（要求附带 Origin 头）的情况
        if (resp.status >= 400 && parsed && String(parsed.error_description || "").indexOf("AADSTS9002327") !== -1) {
            resp = await gmHttpRequest({
                method: "POST",
                url: tokenUrl,
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Origin": "https://login.microsoftonline.com"
                },
                data: body
            });
            try { parsed = JSON.parse(resp.responseText); } catch (e) {}
        }
        return { status: resp.status, data: parsed, raw: resp.responseText };
    }

    async function fetchOneDriveProfileName(accessToken) {
        try {
            var resp = await gmHttpRequest({
                method: "GET",
                url: "https://graph.microsoft.com/v1.0/me?$select=displayName,userPrincipalName,mail",
                headers: { "Authorization": "Bearer " + accessToken }
            });
            if (resp.status >= 200 && resp.status < 300) {
                var info = JSON.parse(resp.responseText);
                return info.mail || info.userPrincipalName || info.displayName || "Microsoft 账户";
            }
        } catch (e) {}
        return "Microsoft 账户";
    }

    async function finalizeOneDriveTokenResponse(clientId, tokenData) {
        var accessToken = tokenData.access_token;
        var refreshToken = tokenData.refresh_token || "";
        var expiresIn = Number(tokenData.expires_in) || 3600;
        var accountName = await fetchOneDriveProfileName(accessToken);
        var prev = getOneDriveAuthState();
        var nextState = {
            clientId: clientId,
            accessToken: accessToken,
            refreshToken: refreshToken || (prev && prev.refreshToken) || "",
            expiresAt: Date.now() + expiresIn * 1000,
            accountName: accountName,
            connectedAt: Date.now()
        };
        saveOneDriveAuthState(nextState);
        GM_deleteValue(OD_PKCE_PENDING_KEY);
        refreshOneDriveButtonsUI();
        return nextState;
    }

    async function redeemOneDriveAuthCodeUrl(callbackUrlOrCode) {
        var pending = getJSONValue(OD_PKCE_PENDING_KEY, null);
        if (!pending || !pending.clientId || !pending.verifier) {
            throw new Error("未找到待完成的登录会话，请重新点击网页授权登录");
        }
        var raw = String(callbackUrlOrCode || "").trim();
        if (!raw) throw new Error("请粘贴回调链接或授权码");
        var code = "";
        var returnedState = "";
        if (/^https?:\/\//i.test(raw) || raw.indexOf("code=") !== -1) {
            var u = new URL(raw.indexOf("://") !== -1 ? raw : ("https://localhost/?" + raw.replace(/^\?/, "")));
            var errParam = u.searchParams.get("error_description") || u.searchParams.get("error");
            if (errParam) throw new Error(errParam);
            code = u.searchParams.get("code") || "";
            returnedState = u.searchParams.get("state") || "";
        } else {
            code = raw;
        }
        if (!code) throw new Error("链接中未识别到 code 参数");
        if (returnedState && pending.state && returnedState !== pending.state) {
            throw new Error("授权 state 校验不匹配，请重新发起登录");
        }
        var res = await postOneDriveTokenEndpoint({
            client_id: pending.clientId,
            grant_type: "authorization_code",
            code: code,
            redirect_uri: OD_REDIRECT_URI,
            code_verifier: pending.verifier,
            scope: OD_SCOPES
        });
        if (!res.data || !res.data.access_token) {
            var msg = (res.data && (res.data.error_description || res.data.error)) || ("换取令牌失败 (HTTP " + res.status + ")");
            throw new Error(msg);
        }
        return await finalizeOneDriveTokenResponse(pending.clientId, res.data);
    }

    async function maybeHandleOneDriveOAuthRedirectPage() {
        if (window.location.hostname !== "login.microsoftonline.com") return false;
        if (window.location.pathname.indexOf("/common/oauth2/nativeclient") !== 0) return false;
        if (window.location.search.indexOf("code=") === -1 && window.location.search.indexOf("error=") === -1) return false;

        var pending = getJSONValue(OD_PKCE_PENDING_KEY, null);
        if (!pending || !pending.clientId) return false;

        document.title = "OneDrive 授权处理中 - 98T Helper";
        if (document.body) {
            document.body.innerHTML = '<div style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;max-width:440px;margin:12vh auto;padding:28px;border-radius:16px;background:#fff8eb;border:1px solid #f3d4a0;text-align:center;color:#4a2e1b;box-shadow:0 16px 48px rgba(0,0,0,0.12);">' +
                '<div style="font-size:36px;margin-bottom:12px;" id="odCbIcon">⏳</div>' +
                '<h3 style="margin:0 0 8px;font-size:18px;" id="odCbTitle">正在完成 OneDrive 登录授权…</h3>' +
                '<p style="margin:0;font-size:13px;color:#777;word-break:break-word;" id="odCbDesc">请稍候，授权完成后将自动返回。</p>' +
                '</div>';
        }
        try {
            var state = await redeemOneDriveAuthCodeUrl(window.location.href);
            var iconEl = document.getElementById("odCbIcon");
            var titleEl = document.getElementById("odCbTitle");
            var descEl = document.getElementById("odCbDesc");
            if (iconEl) iconEl.textContent = "✅";
            if (titleEl) titleEl.textContent = "OneDrive 登录成功！";
            if (descEl) descEl.textContent = "已连接账户：" + (state.accountName || "") + "，此窗口即将自动关闭（若未关闭可手动切回原页面）。";
            setTimeout(function() {
                try { window.close(); } catch (e) {}
            }, 900);
        } catch (err) {
            var iconErr = document.getElementById("odCbIcon");
            var titleErr = document.getElementById("odCbTitle");
            var descErr = document.getElementById("odCbDesc");
            if (iconErr) iconErr.textContent = "❌";
            if (titleErr) titleErr.textContent = "OneDrive 授权失败";
            if (descErr) descErr.textContent = err && err.message ? err.message : String(err);
        }
        return true;
    }

    async function getValidOneDriveAccessToken(forceRefresh) {
        var auth = getOneDriveAuthState();
        if (!auth) throw new Error("请先登录 OneDrive");
        var now = Date.now();
        if (!forceRefresh && auth.accessToken && auth.expiresAt && auth.expiresAt - 120000 > now) {
            return auth.accessToken;
        }
        if (!auth.refreshToken) {
            saveOneDriveAuthState(null);
            refreshOneDriveButtonsUI();
            throw new Error("OneDrive 登录已过期，请重新点击 OneDrive 登录");
        }
        var clientId = auth.clientId || getOneDriveClientId();
        var res = await postOneDriveTokenEndpoint({
            client_id: clientId,
            grant_type: "refresh_token",
            refresh_token: auth.refreshToken,
            scope: OD_SCOPES
        });
        if (!res.data || !res.data.access_token) {
            saveOneDriveAuthState(null);
            refreshOneDriveButtonsUI();
            throw new Error("OneDrive 授权已失效，请重新登录");
        }
        var updated = {
            clientId: clientId,
            accessToken: res.data.access_token,
            refreshToken: res.data.refresh_token || auth.refreshToken,
            expiresAt: Date.now() + (Number(res.data.expires_in) || 3600) * 1000,
            accountName: auth.accountName || "Microsoft 账户",
            connectedAt: auth.connectedAt || Date.now()
        };
        saveOneDriveAuthState(updated);
        refreshOneDriveButtonsUI();
        return updated.accessToken;
    }

    async function callOneDriveGraphApi(method, pathOrUrl, bodyObj, customHeaders) {
        var url = /^https?:\/\//i.test(pathOrUrl)
            ? pathOrUrl
            : ("https://graph.microsoft.com/v1.0" + pathOrUrl);
        var token = await getValidOneDriveAccessToken(false);

        async function sendWithToken(bearer) {
            var headers = Object.assign({
                "Authorization": "Bearer " + bearer
            }, customHeaders || {});
            var payload = bodyObj;
            if (bodyObj !== undefined && bodyObj !== null && typeof bodyObj !== "string") {
                if (!headers["Content-Type"]) headers["Content-Type"] = "application/json; charset=utf-8";
                payload = JSON.stringify(bodyObj);
            }
            return await gmHttpRequest({
                method: method,
                url: url,
                headers: headers,
                data: payload
            });
        }

        var resp = await sendWithToken(token);
        if (resp.status === 401) {
            token = await getValidOneDriveAccessToken(true);
            resp = await sendWithToken(token);
        }
        var json = null;
        if (resp.responseText) {
            try { json = JSON.parse(resp.responseText); } catch (e) {}
        }
        return { status: resp.status, data: json, raw: resp.responseText };
    }

    async function ensureOneDriveTargetBackupFolder() {
        var parentEnc = encodeURIComponent(OD_PARENT_FOLDER_NAME);
        var targetEnc = encodeURIComponent(OD_TARGET_FOLDER_NAME);
        var fullCheckPath = "/me/drive/root:/" + parentEnc + "/" + targetEnc;

        var directRes = await callOneDriveGraphApi("GET", fullCheckPath);
        if (directRes.status >= 200 && directRes.status < 300 && directRes.data && directRes.data.id) {
            return directRes.data;
        }
        if (directRes.status !== 404) {
            var directErr = (directRes.data && directRes.data.error && directRes.data.error.message) || ("检查 OneDrive 目录失败 (HTTP " + directRes.status + ")");
            throw new Error(directErr);
        }

        // 确保「应用备份」父文件夹存在
        var parentCheckPath = "/me/drive/root:/" + parentEnc;
        var parentRes = await callOneDriveGraphApi("GET", parentCheckPath);
        var parentFolder = null;
        if (parentRes.status >= 200 && parentRes.status < 300 && parentRes.data && parentRes.data.id) {
            parentFolder = parentRes.data;
        } else if (parentRes.status === 404) {
            var createParentRes = await callOneDriveGraphApi("POST", "/me/drive/root/children", {
                name: OD_PARENT_FOLDER_NAME,
                folder: {},
                "@microsoft.graph.conflictBehavior": "fail"
            });
            if ((createParentRes.status === 200 || createParentRes.status === 201) && createParentRes.data && createParentRes.data.id) {
                parentFolder = createParentRes.data;
            } else if (createParentRes.status === 409) {
                var retryParent = await callOneDriveGraphApi("GET", parentCheckPath);
                if (retryParent.status >= 200 && retryParent.status < 300 && retryParent.data && retryParent.data.id) {
                    parentFolder = retryParent.data;
                }
            }
            if (!parentFolder) {
                var pErr = (createParentRes.data && createParentRes.data.error && createParentRes.data.error.message) || ("新建「" + OD_PARENT_FOLDER_NAME + "」文件夹失败");
                throw new Error(pErr);
            }
        } else {
            var readParentErr = (parentRes.data && parentRes.data.error && parentRes.data.error.message) || ("读取「" + OD_PARENT_FOLDER_NAME + "」失败");
            throw new Error(readParentErr);
        }

        // 在「应用备份」下新建「98 堂」子文件夹
        var createTargetRes = await callOneDriveGraphApi("POST", "/me/drive/items/" + encodeURIComponent(parentFolder.id) + "/children", {
            name: OD_TARGET_FOLDER_NAME,
            folder: {},
            "@microsoft.graph.conflictBehavior": "fail"
        });
        if ((createTargetRes.status === 200 || createTargetRes.status === 201) && createTargetRes.data && createTargetRes.data.id) {
            return createTargetRes.data;
        }
        if (createTargetRes.status === 409) {
            var retryTarget = await callOneDriveGraphApi("GET", fullCheckPath);
            if (retryTarget.status >= 200 && retryTarget.status < 300 && retryTarget.data && retryTarget.data.id) {
                return retryTarget.data;
            }
        }
        var tErr = (createTargetRes.data && createTargetRes.data.error && createTargetRes.data.error.message) || ("新建「" + OD_TARGET_FOLDER_NAME + "」文件夹失败");
        throw new Error(tErr);
    }

    async function downloadOneDriveItemJson(itemId, preFetchedDownloadUrl) {
        var downloadUrl = preFetchedDownloadUrl || "";
        if (!downloadUrl) {
            var metaRes = await callOneDriveGraphApi("GET", "/me/drive/items/" + encodeURIComponent(itemId));
            if (metaRes.status >= 200 && metaRes.status < 300 && metaRes.data) {
                downloadUrl = metaRes.data["@microsoft.graph.downloadUrl"] || "";
            }
        }
        if (!downloadUrl) {
            throw new Error("无法获取云端备份文件下载地址");
        }
        // 使用预签名 @microsoft.graph.downloadUrl，不附带 Graph Authorization 头，避免 1drv 跨域 401
        var fileResp = await gmHttpRequest({
            method: "GET",
            url: downloadUrl
        });
        if (fileResp.status < 200 || fileResp.status >= 300) {
            throw new Error("下载云端备份失败 (HTTP " + fileResp.status + ")");
        }
        return JSON.parse(fileResp.responseText);
    }

    async function uploadOneDriveBackupPayload(folderId, payloadObj) {
        var uploadPath = "/me/drive/items/" + encodeURIComponent(folderId) + ":/" + encodeURIComponent(OD_BACKUP_FILENAME) + ":/content";
        var jsonText = JSON.stringify(payloadObj, null, 2);
        var upRes = await callOneDriveGraphApi("PUT", uploadPath, jsonText, {
            "Content-Type": "application/json; charset=utf-8"
        });
        if ((upRes.status === 200 || upRes.status === 201) && upRes.data && upRes.data.id) {
            return upRes.data;
        }
        var errMsg = (upRes.data && upRes.data.error && upRes.data.error.message) || ("上传备份到 OneDrive 失败 (HTTP " + upRes.status + ")");
        throw new Error(errMsg);
    }

    async function syncBackupWithOneDrive() {
        var folder = await ensureOneDriveTargetBackupFolder();
        var listRes = await callOneDriveGraphApi("GET", "/me/drive/items/" + encodeURIComponent(folder.id) + "/children");
        if (listRes.status < 200 || listRes.status >= 300 || !listRes.data || !Array.isArray(listRes.data.value)) {
            throw new Error("读取 OneDrive「98 堂」目录文件列表失败");
        }

        var backupFiles = listRes.data.value.filter(function(item) {
            if (!item || !item.file || !item.name) return false;
            return item.name === OD_BACKUP_FILENAME || /^98T-helper-backup.*\.json$/i.test(item.name);
        });
        backupFiles.sort(function(a, b) {
            return (Date.parse(b.lastModifiedDateTime) || 0) - (Date.parse(a.lastModifiedDateTime) || 0);
        });

        var latestCloudItem = backupFiles[0] || null;
        var localState = getLocalBackupSyncState();
        var now = Date.now();

        // 1. 云端尚无备份文件：直接上传本地备份到「应用备份/98 堂/98T-helper-backup.json」
        if (!latestCloudItem) {
            var initialExportTs = localState.localModifiedAt > 0 ? localState.localModifiedAt : now;
            var initialPayload = createBackupPayload(initialExportTs);
            var uploadedItem = await uploadOneDriveBackupPayload(folder.id, initialPayload);
            var uploadedCloudTs = Date.parse(uploadedItem.lastModifiedDateTime) || now;
            saveOneDriveSyncMeta({
                lastSeenHash: localState.currentHash,
                localModifiedAt: uploadedCloudTs,
                lastSyncedAt: Date.now()
            });
            refreshOneDriveButtonsUI();
            return { action: "uploaded_initial", count: Object.keys(initialPayload.data).length };
        }

        // 2. 云端已有备份文件：读取云端内容与修改时间，按最新文件时间决定同步方向
        var cloudPayload = null;
        try {
            cloudPayload = await downloadOneDriveItemJson(latestCloudItem.id, latestCloudItem["@microsoft.graph.downloadUrl"]);
        } catch (downloadErr) {
            errorLog("读取云端 JSON 失败:", downloadErr);
            throw downloadErr;
        }

        var cloudFileModifiedMs = Date.parse(latestCloudItem.lastModifiedDateTime) || 0;
        var cloudExportedMs = (cloudPayload && Date.parse(cloudPayload.exportedAt)) || 0;
        var cloudTime = Math.max(cloudFileModifiedMs, cloudExportedMs);
        var localTime = localState.localModifiedAt;

        var cloudValid = cloudPayload && cloudPayload.app === "98T Helper" &&
            cloudPayload.schemaVersion === 1 && cloudPayload.data && typeof cloudPayload.data === "object";

        if (!cloudValid) {
            var overwritePayload = createBackupPayload(localTime > 0 ? localTime : now);
            var fixedItem = await uploadOneDriveBackupPayload(folder.id, overwritePayload);
            var fixedTs = Date.parse(fixedItem.lastModifiedDateTime) || Date.now();
            saveOneDriveSyncMeta({
                lastSeenHash: localState.currentHash,
                localModifiedAt: fixedTs,
                lastSyncedAt: Date.now()
            });
            refreshOneDriveButtonsUI();
            return { action: "uploaded_overwrite", count: Object.keys(overwritePayload.data).length };
        }

        var cloudHash = computeBackupDataHash(cloudPayload.data);
        if (cloudHash === localState.currentHash) {
            saveOneDriveSyncMeta({
                lastSeenHash: localState.currentHash,
                localModifiedAt: Math.max(localTime, cloudTime),
                lastSyncedAt: Date.now()
            });
            refreshOneDriveButtonsUI();
            return { action: "up_to_date", count: Object.keys(cloudPayload.data).length };
        }

        // 本地修改/导出的时间晚于云端文件时间 -> 本地覆盖到云端
        if (localTime > cloudTime) {
            var localPayload = createBackupPayload(localTime);
            var updatedItem = await uploadOneDriveBackupPayload(folder.id, localPayload);
            var newCloudTs = Math.max(localTime, Date.parse(updatedItem.lastModifiedDateTime) || Date.now());
            saveOneDriveSyncMeta({
                lastSeenHash: localState.currentHash,
                localModifiedAt: newCloudTs,
                lastSyncedAt: Date.now()
            });
            refreshOneDriveButtonsUI();
            return { action: "uploaded_overwrite", count: Object.keys(localPayload.data).length };
        }

        // 云端文件时间晚于本地 -> 云端同步覆盖到本地
        var importedCount = applyImportedBackupPayload(cloudPayload);
        var afterImportHash = computeCurrentLocalBackupHash();
        saveOneDriveSyncMeta({
            lastSeenHash: afterImportHash,
            localModifiedAt: cloudTime || Date.now(),
            lastSyncedAt: Date.now()
        });
        refreshOneDriveButtonsUI();
        return { action: "downloaded_cloud", count: importedCount };
    }

    function openOneDriveAuthModal() {
        var existing = document.getElementById("bgshOneDriveAuthOverlay");
        if (existing) existing.remove();

        var pollTimer = null;
        var valueChangeListenerId = null;

        var overlay = document.createElement("div");
        overlay.id = "bgshOneDriveAuthOverlay";
        overlay.className = "bgsh-dialog-overlay";
        overlay.style.zIndex = "2147483610";

        function cleanupAndClose() {
            if (pollTimer) {
                clearInterval(pollTimer);
                pollTimer = null;
            }
            if (valueChangeListenerId && typeof GM_removeValueChangeListener === "function") {
                try { GM_removeValueChangeListener(valueChangeListenerId); } catch (e) {}
                valueChangeListenerId = null;
            }
            overlay.remove();
            refreshOneDriveButtonsUI();
        }

        var currentAuth = getOneDriveAuthState();
        var savedClientId = getOneDriveClientId() || (currentAuth && currentAuth.clientId) || "";
        var syncMeta = getOneDriveSyncMeta();

        if (currentAuth) {
            overlay.innerHTML = `
                <div class="bgsh-dialog" style="max-width:460px;">
                    <div class="bgsh-dialog-header">
                        <div class="bgsh-dialog-title">☁️ OneDrive 已连接</div>
                        <button type="button" class="bgsh-dialog-close" id="odModalCloseBtn">&times;</button>
                    </div>
                    <div class="bgsh-dialog-body">
                        <div class="bgsh-setting-group" style="margin-bottom:0;">
                            <div class="bgsh-setting-item">
                                <label>👤 当前登录账户</label>
                                <div style="font-size:14px;font-weight:600;padding:8px 12px;border-radius:8px;background:rgba(34,197,94,0.12);color:#16a34a;">
                                    ✅ ${escapeSearchHtml(currentAuth.accountName || "Microsoft 账户")}
                                </div>
                            </div>
                            <div class="bgsh-setting-item">
                                <label>📁 云端备份路径</label>
                                <span class="bgsh-hint" style="font-size:12px;">OneDrive / ${OD_PARENT_FOLDER_NAME} / ${OD_TARGET_FOLDER_NAME} / ${OD_BACKUP_FILENAME}</span>
                            </div>
                            <div class="bgsh-setting-item">
                                <label>🕒 同步记录</label>
                                <span class="bgsh-hint" style="font-size:12px;">上次同步：${escapeSearchHtml(formatSyncDateTime(syncMeta && syncMeta.lastSyncedAt))}</span>
                            </div>
                        </div>
                    </div>
                    <div class="bgsh-dialog-footer">
                        <button type="button" class="bgsh-customBtn" id="odLogoutBtn" style="width:auto;background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;">🚪 退出登录</button>
                        <button type="button" class="bgsh-customBtn bgsh-btn-secondary" id="odDoneBtn">关闭</button>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);
            overlay.querySelector("#odModalCloseBtn").addEventListener("click", cleanupAndClose);
            overlay.querySelector("#odDoneBtn").addEventListener("click", cleanupAndClose);
            overlay.querySelector("#odLogoutBtn").addEventListener("click", function() {
                if (!window.confirm("确定要退出当前 OneDrive 账户吗？")) return;
                saveOneDriveAuthState(null);
                cleanupAndClose();
                showToast("ℹ️ 已退出 OneDrive 登录", "info");
            });
            overlay.addEventListener("click", function(e) {
                if (e.target === overlay) cleanupAndClose();
            });
            return;
        }

        overlay.innerHTML = `
            <div class="bgsh-dialog" style="max-width:520px;">
                <div class="bgsh-dialog-header">
                    <div class="bgsh-dialog-title">☁️ 登录 OneDrive</div>
                    <button type="button" class="bgsh-dialog-close" id="odModalCloseBtn">&times;</button>
                </div>
                <div class="bgsh-dialog-body">
                    <div class="bgsh-setting-group" style="margin-bottom:12px;">
                        <div class="bgsh-setting-item">
                            <label for="odClientIdInput">🔑 Microsoft 应用 Client ID</label>
                            <input type="text" id="odClientIdInput" value="${escapeSearchHtml(savedClientId)}" placeholder="粘贴 Azure 应用(客户端) ID，例如 xxxxxxxx-xxxx-...">
                            <details style="margin-top:6px;">
                                <summary style="cursor:pointer;font-size:12px;color:var(--bgsh-primary);font-weight:500;">📖 首次使用？点此查看 30 秒免费创建 Client ID 指引</summary>
                                <div class="bgsh-hint" style="margin-top:6px;line-height:1.65;font-size:12px;">
                                    1. 打开 <a href="https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade" target="_blank" rel="noopener noreferrer" style="color:var(--bgsh-primary);">Microsoft Entra 应用注册</a> 点击「新注册」；<br>
                                    2. 账户类型选「<strong>任何组织目录中的帐户和个人 Microsoft 帐户</strong>」；<br>
                                    3. 重定向 URI 选「<strong>公共客户端/本机（移动和桌面）</strong>」，填入：<br>
                                    <code style="user-select:all;padding:1px 4px;border-radius:4px;background:rgba(0,0,0,0.06);">${OD_REDIRECT_URI}</code><br>
                                    4.若使用「设备码登录」，在应用左侧「身份验证」中将「允许公共客户端流」设为「是」；复制「应用程序(客户端) ID」填入上方即可长期自动续期使用。
                                </div>
                            </details>
                        </div>
                    </div>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
                        <button type="button" class="bgsh-customBtn" id="odStartWebAuthBtn" style="width:auto;margin:0;">🌐 网页跳转登录</button>
                        <button type="button" class="bgsh-customBtn" id="odStartDeviceCodeBtn" style="width:auto;margin:0;background:linear-gradient(135deg,#3b82f6,#2563eb);color:#fff;">📱 设备码登录（推荐 iOS）</button>
                    </div>
                    <div id="odAuthFlowBox" style="display:none;margin-top:14px;padding:12px;border-radius:10px;background:rgba(0,0,0,0.03);border:1px solid rgba(0,0,0,0.06);"></div>
                </div>
                <div class="bgsh-dialog-footer">
                    <button type="button" class="bgsh-customBtn bgsh-btn-secondary" id="odCancelBtn">取消</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        var clientIdInput = overlay.querySelector("#odClientIdInput");
        var flowBox = overlay.querySelector("#odAuthFlowBox");

        function readAndValidateClientId() {
            var cid = String(clientIdInput.value || "").trim();
            if (!/^[0-9a-fA-F-]{32,40}$/.test(cid)) {
                showToast("⚠️ 请先填写有效的 Microsoft 应用 Client ID", "warning");
                clientIdInput.focus();
                return "";
            }
            setOneDriveClientId(cid);
            return cid;
        }

        if (typeof GM_addValueChangeListener === "function") {
            valueChangeListenerId = GM_addValueChangeListener(OD_AUTH_STATE_KEY, function(_name, _oldVal, newVal) {
                if (newVal && isOneDriveLoggedIn()) {
                    cleanupAndClose();
                    showToast("✅ OneDrive 登录成功！", "success");
                }
            });
        }

        overlay.querySelector("#odModalCloseBtn").addEventListener("click", cleanupAndClose);
        overlay.querySelector("#odCancelBtn").addEventListener("click", cleanupAndClose);
        overlay.addEventListener("click", function(e) {
            if (e.target === overlay) cleanupAndClose();
        });

        // 方式一：PKCE 网页跳转授权（自动拦截回调 + 手动粘贴兜底）
        overlay.querySelector("#odStartWebAuthBtn").addEventListener("click", async function() {
            var cid = readAndValidateClientId();
            if (!cid) return;
            if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }

            var verifier = generateRandomUrlSafeString(32);
            var challenge = await computePkceChallenge(verifier);
            var state = generateRandomUrlSafeString(16);
            GM_setValue(OD_PKCE_PENDING_KEY, JSON.stringify({
                clientId: cid,
                verifier: verifier,
                state: state,
                createdAt: Date.now()
            }));

            var authUrl = "https://login.microsoftonline.com/common/oauth2/v2.0/authorize?" + new URLSearchParams({
                client_id: cid,
                response_type: "code",
                redirect_uri: OD_REDIRECT_URI,
                response_mode: "query",
                scope: OD_SCOPES,
                state: state,
                code_challenge: challenge,
                code_challenge_method: "S256"
            }).toString();

            flowBox.style.display = "block";
            flowBox.innerHTML = `
                <div style="font-size:13px;line-height:1.6;">
                    <div>⏳ 已打开微软授权页面，完成登录后将自动连接。</div>
                    <div class="bgsh-hint" style="margin-top:6px;">若移动端浏览器未自动跳转回脚本（停留在空白页），请复制空白页地址栏的完整链接粘贴到下方：</div>
                    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
                        <input type="text" id="odCallbackUrlInput" placeholder="粘贴 https://login.microsoftonline.com/common/oauth2/nativeclient?code=..." style="flex:1;min-width:180px;padding:7px 10px;border-radius:8px;border:1px solid rgba(0,0,0,0.15);font-size:16px;box-sizing:border-box;">
                        <button type="button" class="bgsh-customBtn" id="odRedeemManualBtn" style="width:auto;margin:0;">确认完成</button>
                    </div>
                </div>
            `;

            var manualInput = flowBox.querySelector("#odCallbackUrlInput");
            var manualBtn = flowBox.querySelector("#odRedeemManualBtn");
            manualBtn.addEventListener("click", async function() {
                manualBtn.disabled = true;
                manualBtn.textContent = "验证中...";
                try {
                    await redeemOneDriveAuthCodeUrl(manualInput.value);
                    cleanupAndClose();
                    showToast("✅ OneDrive 登录成功！", "success");
                } catch (err) {
                    manualBtn.disabled = false;
                    manualBtn.textContent = "确认完成";
                    showToast("❌ " + (err && err.message ? err.message : "验证失败"), "error");
                }
            });

            window.open(authUrl, "_blank", "noopener");
        });

        // 方式二：设备码登录（免回调地址，iOS Safari 单域名权限下也可直接轮詢完成）
        overlay.querySelector("#odStartDeviceCodeBtn").addEventListener("click", async function() {
            var cid = readAndValidateClientId();
            if (!cid) return;
            if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }

            flowBox.style.display = "block";
            flowBox.innerHTML = '<div style="font-size:13px;">⏳ 正在向微软请求设备验证码…</div>';

            try {
                var dcResp = await gmHttpRequest({
                    method: "POST",
                    url: "https://login.microsoftonline.com/common/oauth2/v2.0/devicecode",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "Origin": ""
                    },
                    data: new URLSearchParams({
                        client_id: cid,
                        scope: OD_SCOPES
                    }).toString()
                });
                var dcData = JSON.parse(dcResp.responseText || "{}");
                if (dcResp.status >= 400 || !dcData.device_code || !dcData.user_code) {
                    var dcErr = dcData.error_description || dcData.error || "获取设备码失败，请确认已在 Azure「身份验证」中开启「允许公共客户端流」";
                    throw new Error(dcErr);
                }

                var verifyUrl = dcData.verification_uri || "https://microsoft.com/devicelogin";
                var userCode = dcData.user_code;
                try { syncExecCommandCopy(userCode); } catch (e) {}
                if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
                    navigator.clipboard.writeText(userCode).catch(function() {});
                }

                flowBox.innerHTML = `
                    <div style="display:flex;flex-direction:column;gap:10px;">
                        <div style="font-size:13px;">1. 设备验证码（已自动复制）：</div>
                        <div><span class="bgsh-od-code-box">${escapeSearchHtml(userCode)}</span></div>
                        <div style="font-size:13px;">2. 点击下方按钮打开微软验证页，粘贴验证码并同意授权：</div>
                        <div>
                            <a href="${escapeSearchHtml(verifyUrl)}" target="_blank" rel="noopener noreferrer" class="bgsh-customBtn" style="display:inline-flex;width:auto;margin:0;text-decoration:none;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;">🔗 打开微软验证页 (${escapeSearchHtml(verifyUrl.replace(/^https?:\/\//, ""))})</a>
                        </div>
                        <div class="bgsh-hint" id="odDevicePollHint">🔄 正在后台等待授权完成，授权后本窗口将自动关闭…</div>
                    </div>
                `;

                var intervalMs = Math.max(4, Number(dcData.interval) || 5) * 1000;
                var expireAt = Date.now() + (Number(dcData.expires_in) || 900) * 1000;
                var pollingInFlight = false;

                pollTimer = setInterval(async function() {
                    if (pollingInFlight) return;
                    if (Date.now() > expireAt) {
                        clearInterval(pollTimer);
                        pollTimer = null;
                        var hintExp = document.getElementById("odDevicePollHint");
                        if (hintExp) hintExp.textContent = "⚠️ 验证码已过期，请重新点击「设备码登录」获取。";
                        return;
                    }
                    pollingInFlight = true;
                    try {
                        var tokenRes = await postOneDriveTokenEndpoint({
                            grant_type: "urn:ietf:params:oauth:grant-type:device_code",
                            client_id: cid,
                            device_code: dcData.device_code
                        });
                        if (tokenRes.data && tokenRes.data.access_token) {
                            clearInterval(pollTimer);
                            pollTimer = null;
                            await finalizeOneDriveTokenResponse(cid, tokenRes.data);
                            cleanupAndClose();
                            showToast("✅ OneDrive 登录成功！", "success");
                        } else if (tokenRes.data && tokenRes.data.error &&
                            tokenRes.data.error !== "authorization_pending" &&
                            tokenRes.data.error !== "slow_down") {
                            clearInterval(pollTimer);
                            pollTimer = null;
                            var hintFail = document.getElementById("odDevicePollHint");
                            if (hintFail) hintFail.textContent = "❌ 授权中止：" + (tokenRes.data.error_description || tokenRes.data.error);
                        }
                    } catch (e) {
                        // 网络瞬断继续轮询
                    } finally {
                        pollingInFlight = false;
                    }
                }, intervalMs);
            } catch (err) {
                flowBox.innerHTML = '<div style="font-size:13px;color:#ef4444;word-break:break-word;">❌ ' +
                    escapeSearchHtml(err && err.message ? err.message : String(err)) + '</div>';
            }
        });
    }

    // 「🔍 搜索」页签：读取内嵌搜索加强版的当前设置，用于渲染主设置界面。
    function getSearchEnhancerState() {
        var api = window.__bgshSearchEnhancer;
        if (!api) return null;
        try {
            return {
                settings: api.getSettings(),
                previewModes: api.previewModes,
                resultLayouts: api.resultLayouts,
            };
        } catch (error) {
            errorLog("读取搜索加强版设置失败:", error);
            return null;
        }
    }

    function buildSearchOptionHTML(options, current) {
        return (options || []).map(function(pair) {
            return '<option value="' + escapeSearchHtml(String(pair[0])) + '"' +
                (String(pair[0]) === String(current) ? ' selected' : '') + '>' +
                escapeSearchHtml(String(pair[1])) + '</option>';
        }).join('');
    }

    // 把「🔍 搜索」页签的控件值写回内嵌的搜索加强版（实时生效，无需刷新）。
    function saveSearchEnhancerSettings() {
        var api = window.__bgshSearchEnhancer;
        if (!api) return;
        function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }
        function num(id, fallback) { var n = parseInt(val(id), 10); return isFinite(n) ? n : fallback; }
        function lines(id) {
            return val(id).split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean);
        }
        function checked(id) { var el = document.getElementById(id); return !!(el && el.checked); }
        try {
            api.applySettings({
                mergePages: checked("s98MergePagesCheckbox"),
                autoPage: checked("s98AutoPageCheckbox"),
                selectSearch: checked("s98SelectSearchCheckbox"),
                wheelZoom: checked("s98WheelZoomCheckbox"),
                shareHotwords: checked("s98ShareHotwordsCheckbox"),
                previewMode: val("s98PreviewMode"),
                resultLayout: val("s98ResultLayout"),
                resultsPerPage: num("s98ResultsPerPage", 30),
                maxFillPages: num("s98MaxFillPages", 20),
                pageIntervalMs: Math.round((parseFloat(val("s98PageInterval")) || 5) * 1000),
                previewHeight: num("s98PreviewHeight", 240),
                includes: lines("s98IncludesList"),
                excludes: lines("s98ExcludesList"),
                banned: lines("s98BannedList"),
            });
        } catch (error) {
            errorLog("保存搜索加强版设置失败:", error);
        }
    }

    // 「📤 115推送」页签：读取内嵌 115 模块的配置（未加载时回退默认值）
    function get115PushState() {
        var fallback = {
            webDownloadFolderId: "", botDownloadUrl: "", titleRemoveWords: "",
            titleMaxLength: 80, enableAutoFolderByTitle: true,
            enableAutoExtractAfterDownload: false, enableDeleteArchiveAfterExtract: false,
            enableUnwrapSingleFolder: false, autoExtractStartDelaySec: 10,
            autoExtractStartRetryCount: 3, autoExtractPollCount: 3,
            autoExtractPollIntervalSec: 20, extractPassword: "",
            enableAutoExtractPassword: true
        };
        if (window.__bgsh115 && typeof window.__bgsh115.getState === "function") {
            try {
                return Object.assign(fallback, window.__bgsh115.getState() || {});
            } catch (error) {
                errorLog("读取 115 推送设置失败:", error);
            }
        }
        return fallback;
    }

    // 「📤 115推送」页签：把表单写回内嵌 115 模块（模块未加载时直接落盘）
    function save115PushSettings() {
        function textOf(id) {
            var el = document.getElementById(id);
            return el ? el.value : "";
        }
        function numOf(id, def, min, max) {
            var value = parseInt(textOf(id), 10);
            if (isNaN(value)) value = def;
            return Math.max(min, Math.min(max, value));
        }
        function checkedOf(id) {
            var el = document.getElementById(id);
            return !!(el && el.checked);
        }
        var state = {
            webDownloadFolderId: textOf("tm115ParentCidInput").trim(),
            botDownloadUrl: textOf("tm115BotUrlInput").trim(),
            titleRemoveWords: textOf("tm115RemoveWordsInput"),
            titleMaxLength: numOf("tm115TitleMaxLengthInput", 80, 10, 200),
            enableAutoFolderByTitle: checkedOf("tm115AutoFolderCheckbox"),
            enableAutoExtractAfterDownload: checkedOf("tm115AutoExtractCheckbox"),
            enableDeleteArchiveAfterExtract: checkedOf("tm115DeleteArchiveCheckbox"),
            enableUnwrapSingleFolder: checkedOf("tm115UnwrapFolderCheckbox"),
            autoExtractStartDelaySec: numOf("tm115ExtractDelayInput", 10, 1, 120),
            autoExtractStartRetryCount: numOf("tm115ExtractRetryInput", 3, 1, 20),
            autoExtractPollCount: numOf("tm115ExtractPollCountInput", 3, 1, 50),
            autoExtractPollIntervalSec: numOf("tm115ExtractPollIntervalInput", 20, 5, 300),
            extractPassword: textOf("tm115ExtractPasswordInput"),
            enableAutoExtractPassword: checkedOf("tm115AutoPasswordCheckbox")
        };
        if (window.__bgsh115 && typeof window.__bgsh115.saveSettings === "function") {
            window.__bgsh115.saveSettings(state);
            return;
        }
        Object.keys(state).forEach(function(key) {
            GM_setValue(key, state[key]);
        });
    }

    function generateSettingsHTML(settings) {
        var s98state = getSearchEnhancerState();
        var s98 = (s98state && s98state.settings) || {
            mergePages: true, autoPage: true, selectSearch: true, wheelZoom: true, shareHotwords: false,
            previewMode: 'manual', resultLayout: '1', resultsPerPage: 30, maxFillPages: 20,
            pageIntervalMs: 5000, previewHeight: 240, includes: [], excludes: [], banned: []
        };
        var s98PreviewModes = (s98state && s98state.previewModes) || [['manual', '点击预览'], ['hover', '悬停加载缩略图'], ['auto', '滚动到附近加载缩略图'], ['all', '加载当页全部缩略图']];
        var s98ResultLayouts = (s98state && s98state.resultLayouts) || [['1', '单列'], ['2', '双列'], ['3', '三列'], ['auto', '自适应列数']];
        // 「📤 115推送」页签：读取内嵌 115 模块的配置（未加载时使用默认值）
        var tm115 = get115PushState();
        return `
            <div class="bgsh-dialog-overlay" id="settingsUIOverlay">
                <div class="bgsh-dialog" id="bgshSettingsDrag">
                    <div class="bgsh-dialog-header" id="bgshSettingsDragHandle">
                        <div class="bgsh-dialog-title">
                            ⚙️ 功能设置 <span class="badge">${scriptVer}</span>
                        </div>
                        <button class="bgsh-dialog-close" id="closeButton">&times;</button>
                    </div>
                    <div class="bgsh-settings-layout">
                        <div class="bgsh-settings-tabs">
                            <button class="bgsh-tab-btn active" data-tab="tab-general">📋 通用</button>
                            <button class="bgsh-tab-btn" data-tab="tab-display">🎨 显示</button>
                            <button class="bgsh-tab-btn" data-tab="tab-features">🔧 功能</button>
                            <button class="bgsh-tab-btn" data-tab="tab-search">🔍 搜索</button>
                            <button class="bgsh-tab-btn" data-tab="tab-block">🚫 屏蔽</button>
                            <button class="bgsh-tab-btn" data-tab="tab-115">📤 115推送</button>
                            <button class="bgsh-tab-btn" data-tab="tab-data">💾 数据</button>
                        </div>
                        <div class="bgsh-settings-content">
                            <!-- 通用 -->
                            <div class="bgsh-tab-panel active" id="tab-general">
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="tipsTextInput">💬 提示文字</label>
                                        <input type="text" id="tipsTextInput" value="${settings.tipsText}">
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="logoTextInput">✨ 评分/特效文字</label>
                                        <input type="text" id="logoTextInput" value="${settings.logoText}">
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="maxGradeThread">⭐ 主贴评分最大值</label>
                                        <input type="number" id="maxGradeThread" value="${settings.maxGradeThread}" min="1" max="100">
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="quickReplyTextInput">📝 快速回复文字</label>
                                        <input type="text" id="quickReplyTextInput" value="${settings.quickReplyText}">
                                        <span class="bgsh-hint">点击「快速回复」弹出的回复窗体中，自动填入该文字</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-switch-grid">
                                        <label class="bgsh-switch-label"><input type="checkbox" id="autoPaginationCheckbox" ${settings.autoPagination?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">自动翻页</span></label>
                                    </div>
                                </div>
                            </div>
                            <!-- 显示 -->
                            <div class="bgsh-tab-panel" id="tab-display">
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="titleStyleSizeInput">📏 标题字体大小</label>
                                        <input type="text" id="titleStyleSizeInput" value="${settings.titleStyleSize}">
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="titleStyleWeightInput">💪 标题字体粗细</label>
                                        <input type="text" id="titleStyleWeightInput" value="${settings.titleStyleWeight}">
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="largeResourceThresholdInput">📦 超大合集 大体积标题阈值：大于 <strong id="largeResourceThresholdValue">${settings.largeResourceThresholdGb}G</strong></label>
                                        <input type="range" id="largeResourceThresholdInput" value="${settings.largeResourceThresholdGb}" min="1" max="500" step="1" style="width:100%;">
                                        <span class="bgsh-hint">标题中识别到 G/GB/GiB 数值且超过该阈值时，显示橙色粗体。默认 50G，可自行调到 100G。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="threadPreviewCountInput">🖼️ 每个主题预览图数量</label>
                                        <input type="number" id="threadPreviewCountInput" value="${settings.threadPreviewCount}" min="1" max="12">
                                        <span class="bgsh-hint">适用于板块列表，范围 1–12 张</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="visitedThreadColorInput">🎨 已查看主题颜色</label>
                                        <input type="color" id="visitedThreadColorInput" value="${settings.visitedThreadColor}">
                                        <span class="bgsh-hint">修改浏览器已访问主题链接的标题颜色</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="largeResourceTitleColorInput">📦 超大合集 大体积标题颜色</label>
                                        <input type="color" id="largeResourceTitleColorInput" value="${settings.largeResourceTitleColor}">
                                        <span class="bgsh-hint">资源大小超过阈值的主题标题颜色</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-switch-grid">
                                        <label class="bgsh-switch-label"><input type="checkbox" id="enableTitleStyleCheckbox" ${settings.enableTitleStyle?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">启用帖子标题样式</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showAvatarCheckbox" ${settings.showAvatar?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">显示用户头像</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="defaultHidePostImagesCheckbox" ${settings.defaultHidePostImages?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">进入帖子默认隐藏图片</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="displayThreadImagesCheckbox" ${settings.displayThreadImages?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">图片预览</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="previewWheelResizeEnabledCheckbox" ${settings.previewWheelResizeEnabled?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">预览图滚轮调节</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="wideThreadLayoutCheckbox" ${settings.wideThreadLayout?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">标题列加宽(宽屏)</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="authorOnlyPostsCheckbox" ${settings.authorOnlyPosts?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">只显示作者楼</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="displayThreadBuyInfoCheckbox" ${settings.displayThreadBuyInfo?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">全站显示已售人数</span></label>
                                    </div>
                                </div>
                            </div>
                            <!-- 功能 -->
                            <div class="bgsh-tab-panel" id="tab-features">
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-switch-grid">
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showDownCheckbox" ${settings.showDown?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">下载附件</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showCopyCodeCheckbox" ${settings.showCopyCode?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">复制代码</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showFastPostCheckbox" ${settings.showFastPost?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">快速发帖</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showFastReplyCheckbox" ${settings.showFastReply?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">快速回复</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showQuickGradeCheckbox" ${settings.showQuickGrade?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">一键评分</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showQuickStarCheckbox" ${settings.showQuickStar?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">快速收藏</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showClickDoubleCheckbox" ${settings.showClickDouble?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">一键二连</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showViewRatingsCheckbox" ${settings.showViewRatings?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">查看评分</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showPayLogCheckbox" ${settings.showPayLog?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">购买记录</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showFastCopyCheckbox" ${settings.showFastCopy?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">复制帖子</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="blockingIndexCheckbox" ${settings.blockingIndex?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">屏蔽首页热门</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="showHeatLevelBadgeCheckbox" ${settings.showHeatLevelBadge?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">显示热度值</span></label>
                                    </div>
                                    <div class="bgsh-setting-item" style="margin-top:12px;">
                                        <span class="bgsh-hint">在主题标题后以行内徽标显示热度值。</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label>🛒 出售主题工具</label>
                                        <div id="bgshSyncSaleThreadsSettingsMount" style="margin-top:10px;"></div>
                                        <span class="bgsh-hint">同步当前页面已加载出售主题的购买人数和“已购买”状态。</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-switch-grid">
                                        <label class="bgsh-switch-label"><input type="checkbox" id="postImageLazyLoadCheckbox" ${settings.postImageLazyLoad?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">帖子图片分批懒加载</span></label>
                                    </div>
                                    <div class="bgsh-setting-item" style="margin-top:12px;">
                                        <label for="postImageLazyBatchSizeInput">🖼️ 每批加载图片数</label>
                                        <input type="number" id="postImageLazyBatchSizeInput" value="${settings.postImageLazyBatchSize}" min="1" max="20">
                                        <span class="bgsh-hint">图片进入可视区附近后按批加载，可在楼内图片上点击“查看原图”。</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="followedAuthorsList">👤 关注作者（每行一个作者名）</label>
                                        <textarea id="followedAuthorsList" rows="6" placeholder="例如：作者甲&#10;作者乙">${escapeSearchHtml((settings.followedAuthors || []).join("\n"))}</textarea>
                                        <span class="bgsh-hint">可手动维护名单，也可在主题页面点击“关注作者”按钮添加</span>
                                    </div>
                                </div>
                            </div>
                            <!-- 搜索 -->
                            <div class="bgsh-tab-panel" id="tab-search">
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-switch-grid">
                                        <label class="bgsh-switch-label"><input type="checkbox" id="s98MergePagesCheckbox" ${s98.mergePages?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">合并分页</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="s98AutoPageCheckbox" ${s98.autoPage?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">滚动加载更多</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="s98SelectSearchCheckbox" ${s98.selectSearch?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">启用划词搜索</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="s98WheelZoomCheckbox" ${s98.wheelZoom?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">预览中Ctrl滚轮缩放</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="s98ShareHotwordsCheckbox" ${s98.shareHotwords?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">近7天热搜(同意上传关键词)</span></label>
                                    </div>
                                    <div class="bgsh-setting-item" style="margin-top:12px;">
                                        <span class="bgsh-hint">搜索加强版仅在 search.php 搜索页生效；热搜上传不含账号、Cookie 与页面地址。</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="s98PreviewMode">🖼️ 图片预览模式</label>
                                        <select id="s98PreviewMode">${buildSearchOptionHTML(s98PreviewModes, s98.previewMode)}</select>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="s98ResultLayout">🧩 搜索结果布局</label>
                                        <select id="s98ResultLayout">${buildSearchOptionHTML(s98ResultLayouts, s98.resultLayout)}</select>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="s98ResultsPerPage">📄 筛选后每页条数（1–100）</label>
                                        <input type="number" id="s98ResultsPerPage" value="${s98.resultsPerPage}" min="1" max="100">
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="s98MaxFillPages">📚 每轮自动补齐上限（1–100）</label>
                                        <input type="number" id="s98MaxFillPages" value="${s98.maxFillPages}" min="1" max="100">
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="s98PageInterval">⏱️ 自动加载间隔（秒，1–60）</label>
                                        <input type="number" id="s98PageInterval" value="${Number(s98.pageIntervalMs) / 1000}" min="1" max="60" step="any">
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="s98PreviewHeight">📐 缩略图最大高度（120–600 px）</label>
                                        <input type="number" id="s98PreviewHeight" value="${s98.previewHeight}" min="120" max="600">
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="s98IncludesList">✅ “只看”候选关键词（每行一个）</label>
                                        <textarea id="s98IncludesList" rows="3">${escapeSearchHtml((s98.includes || []).join("\n"))}</textarea>
                                        <span class="bgsh-hint">保存后在搜索页“更多筛选”里勾选才启用。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="s98ExcludesList">🚫 “排除”候选关键词（每行一个）</label>
                                        <textarea id="s98ExcludesList" rows="3">${escapeSearchHtml((s98.excludes || []).join("\n"))}</textarea>
                                        <span class="bgsh-hint">保存后在搜索页“更多筛选”里勾选才启用。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="s98BannedList">⛔ 自动排除关键词（每行一个）</label>
                                        <textarea id="s98BannedList" rows="3">${escapeSearchHtml((s98.banned || []).join("\n"))}</textarea>
                                        <span class="bgsh-hint">保存后自动隐藏命中结果，无须勾选；不会封禁账号或删除帖子。</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label>🏷️ 板块快捷筛选 / ⭐ 筛选方案 / 🔥 热搜词</label>
                                        <span class="bgsh-hint">板块快捷筛选、筛选方案与热搜词的完整管理界面沿用「搜索加强版」原样式。</span>
                                        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
                                            <button class="bgsh-customBtn" id="s98OpenBoardSettings" style="width:auto;">🏷️ 板块快捷筛选设置</button>
                                            <button class="bgsh-customBtn" id="s98OpenPresets" style="width:auto;">⭐ 管理筛选方案</button>
                                            <button class="bgsh-customBtn" id="s98OpenHotwordSettings" style="width:auto;">🔥 热搜词设置</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <!-- 屏蔽 -->
                            <div class="bgsh-tab-panel" id="tab-block">
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="blockedUsersList">🚫 黑名单用户名（每行一个）</label>
                                        <textarea id="blockedUsersList" rows="4">${settings.blockedUsers.join("\n")}</textarea>
                                        <span class="bgsh-hint">输入需要屏蔽的用户名，每行一个</span>
                                    </div>
                                    <label class="bgsh-switch-label">
                                        <input type="checkbox" id="displayBlockedTipsCheckbox" ${settings.displayBlockedTips?'checked':''}>
                                        <span class="bgsh-switch-slider"></span>
                                        <span class="bgsh-switch-text">显示屏蔽提示</span>
                                    </label>
                                </div>
                            </div>
                            <!-- 115 推送 -->
                            <div class="bgsh-tab-panel" id="tab-115">
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="tm115ParentCidInput">📁 115 父目录 ID</label>
                                        <input type="text" id="tm115ParentCidInput" value="${escapeSearchHtml(tm115.webDownloadFolderId)}" placeholder="例如：2346520497446977052">
                                        <span class="bgsh-hint">脚本会在这个目录下创建「清洗后的标题文件夹」，再把离线任务推送进去。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="tm115BotUrlInput">🤖 Bot 下载地址</label>
                                        <input type="text" id="tm115BotUrlInput" value="${escapeSearchHtml(tm115.botDownloadUrl)}" placeholder="http(s)://（可留空）">
                                        <span class="bgsh-hint">可选。留空则帖子内不显示「Bot 下载」按钮。</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="tm115RemoveWordsInput">🧹 标题删除词（每行一个）</label>
                                        <textarea id="tm115RemoveWordsInput" rows="4" placeholder="一行一个，例如：广告词">${escapeSearchHtml(tm115.titleRemoveWords)}</textarea>
                                        <span class="bgsh-hint">默认已内置删除：【ED2K】【自转】【自整理】、压缩包、数字+配额、emoji 与非法文件名字符；默认保留中文【】。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="tm115TitleMaxLengthInput">📏 标题最大长度</label>
                                        <input type="number" id="tm115TitleMaxLengthInput" value="${tm115.titleMaxLength}" min="10" max="200">
                                        <span class="bgsh-hint">清洗后标题超过该长度会截断，默认 80。</span>
                                    </div>
                                    <div class="bgsh-setting-item" id="tm115PreviewItem" style="display:none;">
                                        <span class="bgsh-hint">当前帖子保存目录预览：<strong id="tm115CleanTitlePreview">—</strong></span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-switch-grid">
                                        <label class="bgsh-switch-label"><input type="checkbox" id="tm115AutoFolderCheckbox" ${tm115.enableAutoFolderByTitle?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">按标题创建子目录</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="tm115AutoExtractCheckbox" ${tm115.enableAutoExtractAfterDownload?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">推送后自动解压</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="tm115DeleteArchiveCheckbox" ${tm115.enableDeleteArchiveAfterExtract?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">解压后删除原压缩包</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="tm115UnwrapFolderCheckbox" ${tm115.enableUnwrapSingleFolder?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">展开单层文件夹</span></label>
                                        <label class="bgsh-switch-label"><input type="checkbox" id="tm115AutoPasswordCheckbox" ${tm115.enableAutoExtractPassword?'checked':''}><span class="bgsh-switch-slider"></span><span class="bgsh-switch-text">自动识别解压密码</span></label>
                                    </div>
                                    <div class="bgsh-setting-item" style="margin-top:12px;">
                                        <span class="bgsh-hint">自动解压会监控当前标题目录下的 zip / rar / 7z；「解压后删除原压缩包」仅在解压进度达到 100% 后删除原文件。</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label for="tm115ExtractDelayInput">⏱️ 启动延迟（秒）</label>
                                        <input type="number" id="tm115ExtractDelayInput" value="${tm115.autoExtractStartDelaySec}" min="1" max="120">
                                        <span class="bgsh-hint">推送成功后多久开始检查标题目录，默认 10 秒。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="tm115ExtractRetryInput">🔁 启动检查轮数</label>
                                        <input type="number" id="tm115ExtractRetryInput" value="${tm115.autoExtractStartRetryCount}" min="1" max="20">
                                        <span class="bgsh-hint">本轮未发现压缩包时，最多再启动几轮检查，默认 3 轮。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="tm115ExtractPollCountInput">🔂 每轮检查次数</label>
                                        <input type="number" id="tm115ExtractPollCountInput" value="${tm115.autoExtractPollCount}" min="1" max="50">
                                        <span class="bgsh-hint">每轮等待压缩包出现的检查次数，默认 3 次。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="tm115ExtractPollIntervalInput">⏳ 每次检查间隔（秒）</label>
                                        <input type="number" id="tm115ExtractPollIntervalInput" value="${tm115.autoExtractPollIntervalSec}" min="5" max="300">
                                        <span class="bgsh-hint">默认 20 秒，过短会增加 115 请求压力。</span>
                                    </div>
                                    <div class="bgsh-setting-item">
                                        <label for="tm115ExtractPasswordInput">🔑 默认解压密码</label>
                                        <input type="text" id="tm115ExtractPasswordInput" value="${escapeSearchHtml(tm115.extractPassword)}" placeholder="留空则自动从帖子识别">
                                        <span class="bgsh-hint">作为兜底密码：优先尝试从帖子正文识别到的密码（识别到含 www.98t.la 的串，支持“【解压密码】：2k@www.98t.la”“解压密码是www.98t.la@2k”等写法），识别不到或解析失败时再改用此处填写的密码。</span>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <span class="bgsh-hint">「115 归档下载」卡片出现在含 magnet / ed2k 的帖子代码块上方，自动解压状态面板为浮动日志。此页签仅在 98堂论坛页面生效。</span>
                                </div>
                            </div>
                            <!-- 数据 -->
                            <div class="bgsh-tab-panel" id="tab-data">
                                <div class="bgsh-setting-group">
                                    <div class="bgsh-setting-item">
                                        <label>📦 设置与收藏备份</label>
                                        <span class="bgsh-hint">导出包含功能设置、关注作者、黑名单和本地收藏目录。</span>
                                    </div>
                                    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
                                        <button type="button" class="bgsh-customBtn" id="exportSettingsData" style="width:auto;">⬇️ 导出备份</button>
                                        <button type="button" class="bgsh-customBtn" id="importSettingsData" style="width:auto;background:linear-gradient(135deg,#4facfe,#00f2fe);color:#fff;">⬆️ 导入备份</button>
                                        <input type="file" id="importSettingsFile" accept="application/json,.json" hidden>
                                    </div>
                                </div>
                                <div class="bgsh-setting-group">
                                    <span class="bgsh-hint">导入前会要求确认；导入成功后页面将自动刷新，使新设置立即生效。</span>
                                </div>
                                <div class="bgsh-setting-group bgsh-od-divider">
                                    <div class="bgsh-setting-item">
                                        <label>☁️ 同步到云端</label>
                                        <span class="bgsh-hint">将备份文件同步到 OneDrive 的「${OD_PARENT_FOLDER_NAME} / ${OD_TARGET_FOLDER_NAME}」文件夹中，本地与云端自动以修改时间最新的文件为准。</span>
                                    </div>
                                    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;align-items:center;">
                                        <button type="button" class="bgsh-customBtn ${isOneDriveLoggedIn() ? 'bgsh-od-btn-logged-in' : 'bgsh-od-btn-logged-out'}" id="onedriveAuthBtn" style="width:auto;" title="${isOneDriveLoggedIn() ? 'OneDrive 已登录（点击查看账户或退出登录）' : 'OneDrive 未登录（点击登录）'}">☁️ OneDrive</button>
                                        <button type="button" class="bgsh-customBtn" id="onedriveSyncNowBtn" style="width:auto;">🔄 立即同步</button>
                                    </div>
                                    <div class="bgsh-setting-item" style="margin-top:6px;">
                                        <span class="bgsh-hint" id="onedriveSyncStatusHint">${escapeSearchHtml(getOneDriveStatusHintText())}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="bgsh-dialog-footer">
                        <button class="bgsh-customBtn bgsh-btn-secondary" id="resetButton">🔄 重置默认</button>
                        <button class="bgsh-customBtn" id="saveButton" style="width:auto;">💾 保存设置</button>
                    </div>
                </div>
            </div>
        `;
    }

    function createSettingsUI(settings, initialTab) {
        const existingContainer = document.getElementById("settingsUIContainer");
        if (existingContainer) {
            existingContainer.remove();
        }

        addStyles();
        applyTheme(getTheme());

        const containerHTML = generateSettingsHTML(settings);
        const container = document.createElement("div");
        container.id = "settingsUIContainer";
        container.innerHTML = containerHTML;
        document.body.appendChild(container);
        mountSyncSaleThreadsButtonInSettings(settings, container);

        const dialog = document.getElementById("bgshSettingsDrag");
        const handle = document.getElementById("bgshSettingsDragHandle");
        let cleanupDrag = function() {};
        if (dialog && handle) {
            cleanupDrag = makeDraggable(dialog, handle);
        }

        const saveButton = document.getElementById("saveButton");
        const closeButton = document.getElementById("closeButton");
        const resetButton = document.getElementById("resetButton");

        let odAuthListenerId = null;
        if (typeof GM_addValueChangeListener === "function") {
            odAuthListenerId = GM_addValueChangeListener(OD_AUTH_STATE_KEY, function() {
                refreshOneDriveButtonsUI();
            });
        }
        const onWindowFocusRefreshOd = function() {
            refreshOneDriveButtonsUI();
        };
        window.addEventListener("focus", onWindowFocusRefreshOd);

        let hasUnsavedFormEdits = false;
        const markFormEdited = function(e) {
            if (!e || !e.target) return;
            if (e.target.id === "importSettingsFile") return;
            hasUnsavedFormEdits = true;
        };
        const settingsContentEl = container.querySelector(".bgsh-settings-content");
        if (settingsContentEl) {
            settingsContentEl.addEventListener("input", markFormEdited);
            settingsContentEl.addEventListener("change", markFormEdited);
        }

        const closeSettings = function() {
            cleanupDrag();
            document.removeEventListener('keydown', escHandler);
            window.removeEventListener("focus", onWindowFocusRefreshOd);
            if (odAuthListenerId && typeof GM_removeValueChangeListener === "function") {
                try { GM_removeValueChangeListener(odAuthListenerId); } catch (e) {}
            }
            container.remove();
        };

        const largeResourceThresholdInput = document.getElementById("largeResourceThresholdInput");
        const largeResourceThresholdValue = document.getElementById("largeResourceThresholdValue");
        if (largeResourceThresholdInput) {
            largeResourceThresholdInput.addEventListener("input", function() {
                var threshold = Math.max(1, Math.min(500,
                    parseInt(largeResourceThresholdInput.value, 10) || 50));
                if (largeResourceThresholdValue) largeResourceThresholdValue.textContent = threshold + "G";
                setupLargeResourceTitleHighlights({ largeResourceThresholdGb: threshold });
            });
        }

        const exportDataBtn = document.getElementById("exportSettingsData");
        if (exportDataBtn) {
            exportDataBtn.addEventListener("click", function() {
                try {
                    var count = exportSettingsBackup();
                    showToast("✅ 已导出 " + count + " 项设置/收藏数据", "success");
                } catch (error) {
                    errorLog("导出备份失败:", error);
                    showToast("❌ 导出备份失败", "error");
                }
            });
        }

        const importDataBtn = document.getElementById("importSettingsData");
        const importDataInput = document.getElementById("importSettingsFile");
        if (importDataBtn && importDataInput) {
            importDataBtn.addEventListener("click", function() {
                importDataInput.value = "";
                importDataInput.click();
            });
            importDataInput.addEventListener("change", async function() {
                try {
                    var count = await importSettingsBackup(importDataInput.files && importDataInput.files[0]);
                    if (!count) return;
                    showToast("✅ 已导入 " + count + " 项数据，即将刷新", "success");
                    setTimeout(function() { location.reload(); }, 900);
                } catch (error) {
                    errorLog("导入备份失败:", error);
                    showToast("❌ " + (error && error.message ? error.message : "导入备份失败"), "error");
                }
            });
        }

        const onedriveAuthBtn = document.getElementById("onedriveAuthBtn");
        if (onedriveAuthBtn) {
            onedriveAuthBtn.addEventListener("click", function() {
                openOneDriveAuthModal();
            });
        }

        const onedriveSyncNowBtn = document.getElementById("onedriveSyncNowBtn");
        if (onedriveSyncNowBtn) {
            onedriveSyncNowBtn.addEventListener("click", async function() {
                if (!isOneDriveLoggedIn()) {
                    showToast("⚠️ 请先点击「OneDrive」按钮登录账户", "warning");
                    openOneDriveAuthModal();
                    return;
                }
                if (hasUnsavedFormEdits) {
                    saveSettings(settings);
                    hasUnsavedFormEdits = false;
                }
                var originalLabel = onedriveSyncNowBtn.textContent;
                onedriveSyncNowBtn.disabled = true;
                onedriveSyncNowBtn.textContent = "⏳ 同步中...";
                try {
                    var result = await syncBackupWithOneDrive();
                    if (result.action === "uploaded_initial") {
                        showToast("✅ 云端已创建目录并上传 " + result.count + " 项备份至「应用备份/98 堂」", "success");
                    } else if (result.action === "uploaded_overwrite") {
                        showToast("✅ 本地修改时间较新，已覆盖同步 " + result.count + " 项数据到 OneDrive", "success");
                    } else if (result.action === "downloaded_cloud") {
                        showToast("☁️ 云端文件时间较新，已同步 " + result.count + " 项数据到本地，即将刷新生效", "success");
                        setTimeout(function() { location.reload(); }, 900);
                        return;
                    } else {
                        showToast("✅ 本地与 OneDrive 云端备份已是最新一致状态", "info");
                    }
                } catch (err) {
                    errorLog("OneDrive 同步失败:", err);
                    showToast("❌ 同步失败：" + (err && err.message ? err.message : "请重试"), "error");
                } finally {
                    if (onedriveSyncNowBtn.isConnected) {
                        onedriveSyncNowBtn.disabled = false;
                        onedriveSyncNowBtn.textContent = originalLabel;
                    }
                }
            });
        }

        [
            ["s98OpenBoardSettings", "openSettings"],
            ["s98OpenPresets", "managePresets"],
            ["s98OpenHotwordSettings", "openHotwordSettings"]
        ].forEach(function(pair) {
            var s98btn = document.getElementById(pair[0]);
            if (!s98btn) return;
            s98btn.addEventListener("click", function() {
                var api = window.__bgshSearchEnhancer;
                if (!api || typeof api[pair[1]] !== "function") {
                    showToast("⚠️ 搜索加强版未加载", "warning");
                    return;
                }
                api[pair[1]](pair[1] === "openSettings" ? { focusBoards: true } : undefined);
            });
        });

        // 「📤 115推送」页签：标题清洗实时预览
        const tm115PreviewItem = document.getElementById("tm115PreviewItem");
        const tm115PreviewValue = document.getElementById("tm115CleanTitlePreview");
        const tm115WordsInput = document.getElementById("tm115RemoveWordsInput");
        const tm115MaxInput = document.getElementById("tm115TitleMaxLengthInput");
        if (tm115PreviewItem && tm115PreviewValue && tm115WordsInput && tm115MaxInput &&
            window.__bgsh115 && typeof window.__bgsh115.previewTitle === "function") {
            const updateTm115Preview = function() {
                try {
                    var cleaned = window.__bgsh115.previewTitle(
                        tm115WordsInput.value,
                        parseInt(tm115MaxInput.value, 10) || 80
                    );
                    tm115PreviewValue.textContent = cleaned || "—";
                    tm115PreviewItem.style.display = cleaned ? "" : "none";
                } catch (error) {
                    errorLog("115 标题预览失败:", error);
                }
            };
            tm115WordsInput.addEventListener("input", updateTm115Preview);
            tm115MaxInput.addEventListener("input", updateTm115Preview);
            updateTm115Preview();
        }

        saveButton.addEventListener("click", function() {
            saveSettings(settings);
            closeSettings();
            showToast("✅ 设置已保存", "success");
        });

        closeButton.addEventListener("click", closeSettings);

        resetButton.addEventListener("click", function() {
            if (confirm("确定要重置所有设置为默认值吗？")) {
                resetSettings();
                closeSettings();
                showToast("🔄 已重置为默认值", "warning");
                setTimeout(() => location.reload(), 500);
            }
        });

        const tabBtns = container.querySelectorAll(".bgsh-tab-btn");
        const tabPanels = container.querySelectorAll(".bgsh-tab-panel");
        const settingsContent = container.querySelector(".bgsh-settings-content");

        tabBtns.forEach((btn) => {
            btn.addEventListener("click", function() {
                tabBtns.forEach((b) => b.classList.remove("active"));
                tabPanels.forEach((p) => p.classList.remove("active"));
                this.classList.add("active");
                const targetId = this.dataset.tab;
                const targetPanel = document.getElementById(targetId);
                if (targetPanel) targetPanel.classList.add("active");
                if (settingsContent) settingsContent.scrollTop = 0;
                try {
                    this.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
                } catch (e) {}
            });
        });

        container.addEventListener("click", function(e) {
            if (e.target && e.target.id === "settingsUIOverlay") {
                closeSettings();
            }
        });

        const escHandler = (e) => {
            if (e.key === 'Escape' && container.isConnected) closeSettings();
        };
        document.addEventListener('keydown', escHandler);

        // 允许外部指定打开后激活的页签（如帖子内「115 归档下载」卡片跳转到「📤 115推送」）
        if (initialTab) {
            const targetBtn = container.querySelector('.bgsh-tab-btn[data-tab="' + initialTab + '"]');
            if (targetBtn) targetBtn.click();
        }
    }

    // 供内嵌 115 模块跳转到主设置指定页签
    window.__bgshOpenSettings = function(tabId) {
        createSettingsUI(getSettings(), tabId);
    };

    function makeDraggable(container, handle) {
        let isDragging = false;
        let startX, startY, origX, origY;

        const isMobileLayout = () => window.matchMedia && window.matchMedia('(max-width: 720px)').matches;

        const onMouseDown = (e) => {
            if (isMobileLayout() || e.target.closest('button')) return;
            isDragging = true;
            const rect = container.getBoundingClientRect();
            startX = e.clientX;
            startY = e.clientY;
            origX = rect.left;
            origY = rect.top;
            container.style.position = 'fixed';
            container.style.left = origX + 'px';
            container.style.top = origY + 'px';
            container.style.margin = '0';
            container.style.transition = 'none';
            document.body.style.userSelect = 'none';
            e.preventDefault();
        };

        const onMouseMove = (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            container.style.left = (origX + dx) + 'px';
            container.style.top = (origY + dy) + 'px';
            container.style.transform = 'none';
        };

        const onMouseUp = () => {
            if (isDragging) {
                isDragging = false;
                container.style.transition = '';
                document.body.style.userSelect = '';
            }
        };

        const onResize = () => {
            if (isMobileLayout()) {
                container.style.position = '';
                container.style.left = '';
                container.style.top = '';
                container.style.margin = '';
                container.style.transform = '';
            }
        };

        handle.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        window.addEventListener('resize', onResize);
        return function() {
            handle.removeEventListener('mousedown', onMouseDown);
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            window.removeEventListener('resize', onResize);
            document.body.style.userSelect = '';
        };
    }

    function resetSettings() {
        // 「🔄 重置默认」写入的默认值表：逐项 GM_setValue 落盘。
        // 改动时须与 getSettings() 中同名 GM_getValue(key, 默认值) 的第二参数保持一致。
        const defaults = {
            // --- 通用 ---
            logoText: "永久地址 WWW.98T.LA",        // ✨ 评分/特效文字（同时作为评分理由文本）
            tipsText: "九八堂提醒你",               // 💬 提示文字
            quickReplyText: "感谢楼主分享资源",      // 📝 快速回复文字(填入回复窗体)
            showHeatLevelBadge: true,               // 🔥 显示热度值(行内徽标，取 title 原文)
            maxGradeThread: 10,                     // ⭐ 主贴评分最大值
            autoPagination: true,                   // 自动翻页
            // --- 显示 ---
            enableTitleStyle: true,                 // 启用帖子标题样式
            titleStyleSize: 16,                     // 📏 标题字体大小(px)
            titleStyleWeight: 700,                  // 💪 标题字体粗细
            largeResourceThresholdGb: 50,           // 📦 超大合集 大体积标题阈值(G)
            largeResourceTitleColor: "#EE1B2E",     // 📦 大体积标题颜色(红)
            threadPreviewCount: 3,                  // 🖼️ 每个主题预览图数量(1–12)
            visitedThreadColor: "#999999",          // 🎨 已查看主题颜色(灰)
            displayThreadImages: false,             // 图片预览(板块列表缩略图)
            previewWheelResizeEnabled: true,        // 预览图滚轮调节
            wideThreadLayout: true,                 // 标题列加宽(宽屏)
            authorOnlyPosts: true,                  // 只显示作者楼(等价帖内「只看该作者」)
            displayThreadBuyInfo: true,             // 全站显示已售人数
            showAvatar: true,                       // 显示用户头像
            defaultHidePostImages: true,            // 进入帖子默认隐藏图片
            // --- 功能 ---
            showDown: true,                         // 下载附件
            showCopyCode: true,                     // 复制代码
            showFastPost: true,                     // 快速发帖
            showFastReply: true,                    // 快速回复
            showQuickGrade: true,                   // 一键评分
            showQuickStar: true,                    // 快速收藏
            showClickDouble: true,                  // 一键二连
            showViewRatings: true,                  // 查看评分
            showPayLog: true,                       // 购买记录
            showFastCopy: true,                     // 复制帖子
            blockingIndex: false,                   // 屏蔽首页热门
            postImageLazyLoad: true,                // 帖子图片分批懒加载
            postImageLazyBatchSize: 6,              // 🖼️ 每批加载图片数(1–20)
            followedAuthors: [],                    // 👤 关注作者名单(每行一个)
            // --- 屏蔽 ---
            blockedUsers: [],                       // 🚫 黑名单用户名(每行一个)
            displayBlockedTips: true,               // 显示屏蔽提示
            blockingResolved: true,                 // 屏蔽 [已解决] 主题(true=屏蔽，与按钮文案相反)
            // --- 115 推送(内嵌 115 归档下载模块) ---
            webDownloadFolderId: "",                // 115 父目录 ID
            botDownloadUrl: "",                     // Bot 下载地址(留空则隐藏按钮)
            titleRemoveWords: "",                   // 🧹 标题删除词(每行一个，附加在内置词后)
            titleMaxLength: 80,                     // 📏 清洗后标题最大长度
            enableAutoFolderByTitle: true,          // 按标题创建子目录
            enableAutoExtractAfterDownload: false,  // 推送后自动解压
            enableDeleteArchiveAfterExtract: false, // 解压完成 100% 后删除原压缩包
            enableUnwrapSingleFolder: false,        // 展开单层文件夹
            autoExtractStartDelaySec: 10,           // ⏱️ 启动延迟(秒)
            autoExtractStartRetryCount: 3,          // 🔁 启动检查轮数
            autoExtractPollCount: 3,                // 🔂 每轮检查次数
            autoExtractPollIntervalSec: 20,         // ⏳ 每次检查间隔(秒)
            extractPassword: "",                    // 🔑 默认解压密码
            enableAutoExtractPassword: true,         // 🔐 未填密码时自动从帖子识别
            isOnlyShowMoney: false,                 // 只看现金(false=显示全部)
            // --- 预览尺寸 ---
            bgsh_previewSize: 180,                  // 预览图尺寸(px，由 getPreviewSize 单独管理)
            // --- 工具栏 ---
            menuButtonIsVisible: true,              // 悬浮工具栏是否显示
            // --- 遗留项(已无 UI 入口，仅保留兼容) ---
            showImageButton: "show",                // 旧版显示图片按钮开关，已弃用
        };

        for (let key in defaults) {
            GM_setValue(key, defaults[key]);
        }
        GM_deleteValue(FOLLOWED_AUTHOR_SEEN_KEY);
        GM_deleteValue(FOLLOW_AUTHOR_GROUPS_KEY);
        GM_deleteValue(FOLLOW_AUTHOR_CUSTOM_GROUPS_KEY);
        GM_deleteValue("bgshFollowAuthorExpandedGroups");

        // 内嵌搜索加强版使用独立存储，一并还原其默认值
        if (window.__bgshSearchEnhancer) {
            try {
                window.__bgshSearchEnhancer.applySettings(window.__bgshSearchEnhancer.DEFAULTS());
            } catch (error) {
                errorLog("重置搜索加强版设置失败:", error);
            }
        }
        markLocalBackupModified();
    }

    function saveSettings(settings) {
        const oldSettings = getSettings();
        const old115State = get115PushState();

        settings.logoText = document.getElementById("logoTextInput").value;
        settings.titleStyleSize = document.getElementById("titleStyleSizeInput").value;
        settings.titleStyleWeight = document.getElementById("titleStyleWeightInput").value;
        settings.largeResourceThresholdGb = Math.max(1, Math.min(500,
            parseInt(document.getElementById("largeResourceThresholdInput").value, 10) || 50));
        settings.threadPreviewCount = Math.max(1, Math.min(12, parseInt(document.getElementById("threadPreviewCountInput").value, 10) || 3));
        settings.visitedThreadColor = document.getElementById("visitedThreadColorInput").value || "#999999";
        settings.largeResourceTitleColor = document.getElementById("largeResourceTitleColorInput").value || "#EE1B2E";
        settings.tipsText = document.getElementById("tipsTextInput").value;
        settings.quickReplyText = document.getElementById("quickReplyTextInput").value;
        settings.showHeatLevelBadge = document.getElementById("showHeatLevelBadgeCheckbox").checked;
        settings.showDown = document.getElementById("showDownCheckbox").checked;
        settings.showCopyCode = document.getElementById("showCopyCodeCheckbox").checked;
        settings.showFastPost = document.getElementById("showFastPostCheckbox").checked;
        settings.showFastReply = document.getElementById("showFastReplyCheckbox").checked;
        settings.showQuickGrade = document.getElementById("showQuickGradeCheckbox").checked;
        settings.showQuickStar = document.getElementById("showQuickStarCheckbox").checked;
        settings.showClickDouble = document.getElementById("showClickDoubleCheckbox").checked;
        settings.showViewRatings = document.getElementById("showViewRatingsCheckbox").checked;
        settings.showPayLog = document.getElementById("showPayLogCheckbox").checked;
        settings.showFastCopy = document.getElementById("showFastCopyCheckbox").checked;
        settings.blockingIndex = document.getElementById("blockingIndexCheckbox").checked;
        settings.displayBlockedTips = document.getElementById("displayBlockedTipsCheckbox").checked;
        settings.blockedUsers = document.getElementById("blockedUsersList").value.split("\n")
            .map(name => name.trim()).filter(user => user.trim() !== "");
        settings.followedAuthors = Array.from(new Set(
            document.getElementById("followedAuthorsList").value.split("\n")
                .map(function(name) { return name.trim(); })
                .filter(Boolean)
        ));
        var followedAuthorNames = new Set(settings.followedAuthors.map(function(name) {
            return name.toLocaleLowerCase();
        }));
        getFollowedAuthors().forEach(function(name) {
            if (!followedAuthorNames.has(name.toLocaleLowerCase())) clearFollowedAuthorSeenUpdate(name);
        });
        syncFollowAuthorGroupAssignments(settings.followedAuthors);
        settings.enableTitleStyle = document.getElementById("enableTitleStyleCheckbox").checked;
        settings.autoPagination = document.getElementById("autoPaginationCheckbox").checked;
        settings.showAvatar = document.getElementById("showAvatarCheckbox").checked;
        settings.defaultHidePostImages = document.getElementById("defaultHidePostImagesCheckbox").checked;
        settings.displayThreadImages = document.getElementById("displayThreadImagesCheckbox").checked;
        settings.previewWheelResizeEnabled = document.getElementById("previewWheelResizeEnabledCheckbox").checked;
        settings.displayThreadBuyInfo = document.getElementById("displayThreadBuyInfoCheckbox").checked;
        settings.wideThreadLayout = document.getElementById("wideThreadLayoutCheckbox").checked;
        settings.authorOnlyPosts = document.getElementById("authorOnlyPostsCheckbox").checked;
        settings.postImageLazyLoad = document.getElementById("postImageLazyLoadCheckbox").checked;
        settings.postImageLazyBatchSize = Math.max(1, Math.min(20, parseInt(document.getElementById("postImageLazyBatchSizeInput").value, 10) || 6));
        settings.maxGradeThread = document.getElementById("maxGradeThread").value;

        const settingsToSave = {
            logoText: settings.logoText,
            tipsText: settings.tipsText,
            quickReplyText: settings.quickReplyText,
            showHeatLevelBadge: settings.showHeatLevelBadge,
            displayBlockedTips: settings.displayBlockedTips,
            blockedUsers: settings.blockedUsers,
            followedAuthors: settings.followedAuthors,
            enableTitleStyle: settings.enableTitleStyle,
            titleStyleSize: settings.titleStyleSize,
            titleStyleWeight: settings.titleStyleWeight,
            largeResourceThresholdGb: settings.largeResourceThresholdGb,
            autoPagination: settings.autoPagination,
            showAvatar: settings.showAvatar,
            defaultHidePostImages: settings.defaultHidePostImages,
            maxGradeThread: settings.maxGradeThread,
            displayThreadImages: settings.displayThreadImages,
            previewWheelResizeEnabled: settings.previewWheelResizeEnabled,
            threadPreviewCount: settings.threadPreviewCount,
            visitedThreadColor: settings.visitedThreadColor,
            largeResourceTitleColor: settings.largeResourceTitleColor,
            displayThreadBuyInfo: settings.displayThreadBuyInfo,
            wideThreadLayout: settings.wideThreadLayout,
            authorOnlyPosts: settings.authorOnlyPosts,
            postImageLazyLoad: settings.postImageLazyLoad,
            postImageLazyBatchSize: settings.postImageLazyBatchSize,
            showDown: settings.showDown,
            showCopyCode: settings.showCopyCode,
            showFastPost: settings.showFastPost,
            showFastReply: settings.showFastReply,
            showQuickGrade: settings.showQuickGrade,
            showQuickStar: settings.showQuickStar,
            showClickDouble: settings.showClickDouble,
            showViewRatings: settings.showViewRatings,
            showPayLog: settings.showPayLog,
            showFastCopy: settings.showFastCopy,
            blockingIndex: settings.blockingIndex,
        };

        for (let key in settingsToSave) {
            GM_setValue(key, settingsToSave[key]);
        }

        // 「🔍 搜索」页签：写回内嵌搜索加强版（独立存储，实时生效）
        saveSearchEnhancerSettings();

        // 「📤 115推送」页签：写回内嵌 115 模块
        save115PushSettings();
        markLocalBackupModified();
        const new115State = get115PushState();
        const tm115Changed = Object.keys(new115State).some(function(key) {
            return String(old115State[key]) !== String(new115State[key]);
        });

        applyVisitedThreadColor(settings);
        applyLargeResourceTitleColor(settings);
        setupLargeResourceTitleHighlights(settings);
        setupHeatLevelBadges(settings);
        if (settings.enableTitleStyle) {
            stylePosts(settings);
        } else {
            undoStylePosts();
        }
        showAvatarEvent();

        if (oldSettings.blockingIndex !== settings.blockingIndex ||
            oldSettings.showFastCopy !== settings.showFastCopy ||
            oldSettings.showViewRatings !== settings.showViewRatings ||
            oldSettings.showPayLog !== settings.showPayLog ||
            oldSettings.showClickDouble !== settings.showClickDouble ||
            oldSettings.showQuickStar !== settings.showQuickStar ||
            oldSettings.showQuickGrade !== settings.showQuickGrade ||
            oldSettings.showFastReply !== settings.showFastReply ||
            oldSettings.showFastPost !== settings.showFastPost ||
            oldSettings.showCopyCode !== settings.showCopyCode ||
            oldSettings.showDown !== settings.showDown ||
            oldSettings.postImageLazyLoad !== settings.postImageLazyLoad ||
            oldSettings.postImageLazyBatchSize !== settings.postImageLazyBatchSize ||
            oldSettings.displayBlockedTips !== settings.displayBlockedTips ||
            oldSettings.defaultHidePostImages !== settings.defaultHidePostImages ||
            oldSettings.displayThreadImages !== settings.displayThreadImages ||
            oldSettings.threadPreviewCount !== settings.threadPreviewCount ||
            oldSettings.displayThreadBuyInfo !== settings.displayThreadBuyInfo ||
            oldSettings.wideThreadLayout !== settings.wideThreadLayout ||
            oldSettings.authorOnlyPosts !== settings.authorOnlyPosts ||
            oldSettings.autoPagination !== settings.autoPagination ||
            oldSettings.blockedUsers.toString() !== settings.blockedUsers.toString() ||
            oldSettings.followedAuthors.toString() !== settings.followedAuthors.toString() ||
            tm115Changed) {
            location.reload();
        }
    }
    // #endregion

    // #region 主程序
    const BGSH_LAZY_PLACEHOLDER = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="#fff7e8"/><text x="160" y="94" text-anchor="middle" font-size="15" fill="#c47a1a">图片懒加载中…</text></svg>'
    );
    let postImageObserver = null;
    let postImageMutationObserver = null;
    let pendingPostImages = [];
    let postImageBatchTimer = null;
    let postImageLoadAllButton = null;

    function isPostContentImage(img) {
        if (!img || img.tagName !== "IMG") return false;
        if (!img.closest(".t_f, [id^='postmessage_'], .pcb, .message")) return false;
        if (img.closest(".smilie, .avatar, .pob, .pi")) return false;
        var source = img.getAttribute("file") || img.getAttribute("zoomfile") ||
            img.getAttribute("data-src") || img.getAttribute("src") || "";
        return !/static\/image\/(?:smiley|common)|avatar|\/uc_server\//i.test(source);
    }

    function getOriginalImageURL(img) {
        if (!img) return "";
        var candidates = [
            img.getAttribute("data-bgsh-original"),
            img.getAttribute("file"),
            img.getAttribute("zoomfile"),
            img.getAttribute("data-original"),
            img.getAttribute("data-src"),
            img.getAttribute("data-bgsh-lazy-src"),
            img.currentSrc,
            img.getAttribute("src")
        ];
        for (var i = 0; i < candidates.length; i++) {
            var value = String(candidates[i] || "").trim();
            if (!value || value === BGSH_LAZY_PLACEHOLDER || /^data:image\/svg\+xml/i.test(value)) continue;
            try { return new URL(value, location.href).href; }
            catch (error) {}
        }
        return "";
    }

    function updateLazyImageButton() {
        var button = postImageLoadAllButton || document.getElementById("bgshLoadAllPostImages");
        if (!button) return;
        var count = document.querySelectorAll("img.bgsh-post-lazy[data-bgsh-lazy-src]").length;
        button.textContent = count > 0 ? "🖼️ 加载全部图片 (" + count + ")" : "✅ 图片已加载";
        button.disabled = count === 0;
    }

    function loadDeferredPostImage(img) {
        if (!img || !img.dataset.bgshLazySrc) return;
        var src = img.dataset.bgshLazySrc;
        var srcset = img.dataset.bgshLazySrcset || "";
        delete img.dataset.bgshLazySrc;
        delete img.dataset.bgshLazySrcset;
        if (srcset) img.setAttribute("srcset", srcset);
        img.addEventListener("load", function onLoad() {
            img.removeEventListener("load", onLoad);
            img.classList.add("bgsh-post-lazy-loaded");
            img.classList.remove("bgsh-post-lazy");
            updateLazyImageButton();
        });
        img.addEventListener("error", function onError() {
            img.removeEventListener("error", onError);
            img.classList.add("bgsh-post-lazy-loaded");
            img.classList.remove("bgsh-post-lazy");
            updateLazyImageButton();
        });
        img.src = src;
    }

    function processPostImageBatch() {
        postImageBatchTimer = null;
        var batchSize = getSettings().postImageLazyBatchSize;
        var batch = pendingPostImages.splice(0, batchSize);
        batch.forEach(loadDeferredPostImage);
        if (pendingPostImages.length) {
            postImageBatchTimer = setTimeout(processPostImageBatch, 90);
        }
    }

    function queuePostImage(img) {
        if (!img || !img.dataset.bgshLazySrc || pendingPostImages.indexOf(img) >= 0) return;
        pendingPostImages.push(img);
        if (!postImageBatchTimer) postImageBatchTimer = setTimeout(processPostImageBatch, 20);
    }

    function ensurePostImageObserver() {
        if (postImageObserver) return postImageObserver;
        if (!("IntersectionObserver" in window)) return null;
        postImageObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (!entry.isIntersecting) return;
                postImageObserver.unobserve(entry.target);
                queuePostImage(entry.target);
            });
        }, { root: null, rootMargin: "900px 0px", threshold: 0.01 });
        return postImageObserver;
    }

    function preparePostImagesForLazyLoad(root, deferBeforeInsert) {
        var settings = getSettings();
        if (!settings.postImageLazyLoad || !root) return;
        var images = [];
        if (root.matches && root.matches("img")) images.push(root);
        if (root.querySelectorAll) images.push.apply(images, root.querySelectorAll("img"));
        var observer = ensurePostImageObserver();
        images.forEach(function(img) {
            if (!isPostContentImage(img) || img.dataset.bgshLazyPrepared === "1") return;
            img.dataset.bgshLazyPrepared = "1";
            img.loading = "lazy";
            img.decoding = "async";
            var original = getOriginalImageURL(img);
            if (original) img.dataset.bgshOriginal = original;
            var displaySource = img.getAttribute("src") || img.getAttribute("data-src") || original;
            var shouldDefer = Boolean(displaySource) &&
                (deferBeforeInsert || (!img.complete && img.getBoundingClientRect().top > window.innerHeight + 500));
            if (!shouldDefer || !observer || /^data:/i.test(displaySource)) return;
            img.dataset.bgshLazySrc = displaySource;
            var srcset = img.getAttribute("srcset");
            if (srcset) {
                img.dataset.bgshLazySrcset = srcset;
                img.removeAttribute("srcset");
            }
            img.classList.add("bgsh-post-lazy");
            img.src = BGSH_LAZY_PLACEHOLDER;
            observer.observe(img);
        });
        updateLazyImageButton();
    }

    function loadAllDeferredPostImages() {
        document.querySelectorAll("img.bgsh-post-lazy[data-bgsh-lazy-src]").forEach(function(img) {
            if (postImageObserver) postImageObserver.unobserve(img);
            queuePostImage(img);
        });
    }

    function setupPostImageLazyLoading(buttonContainer) {
        var settings = getSettings();
        if (!settings.postImageLazyLoad) return;
        preparePostImagesForLazyLoad(document, false);
        if (!document.getElementById("bgshLoadAllPostImages")) {
            var loadAllButton = createButton("bgshLoadAllPostImages", "🖼️ 加载全部图片", loadAllDeferredPostImages);
            postImageLoadAllButton = loadAllButton;
            buttonContainer.appendChild(loadAllButton);
            updateLazyImageButton();
        }
        var postList = document.getElementById("postlist") || document.body;
        if (!postImageMutationObserver) {
            postImageMutationObserver = new MutationObserver(function(mutations) {
                mutations.forEach(function(mutation) {
                    mutation.addedNodes.forEach(function(node) {
                        if (node.nodeType === 1) preparePostImagesForLazyLoad(node, true);
                    });
                });
            });
            postImageMutationObserver.observe(postList, { childList: true, subtree: true });
        }
    }

    function openImageViewer(src) {
        var originalURL = "";
        try { originalURL = new URL(src, location.href).href; }
        catch (error) { return; }
        if (document.querySelector('.bgsh-image-overlay')) return;

        const overlay = document.createElement('div');
        overlay.className = 'bgsh-image-overlay';
        const viewer = document.createElement('div');
        viewer.className = 'bgsh-image-viewer';
        const clonedImg = document.createElement('img');
        clonedImg.src = originalURL;
        clonedImg.alt = '原图预览';
        const actions = document.createElement('div');
        actions.className = 'bgsh-image-actions';
        const originalLink = document.createElement('a');
        originalLink.className = 'bgsh-image-action';
        originalLink.href = originalURL;
        originalLink.target = '_blank';
        originalLink.rel = 'noopener noreferrer';
        originalLink.textContent = '🔎 查看原图';
        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'bgsh-image-action';
        closeButton.textContent = '✕ 关闭';
        actions.append(originalLink, closeButton);
        viewer.appendChild(clonedImg);
        overlay.append(viewer, actions);

        const close = function() {
            document.removeEventListener('keydown', onKeyDown);
            overlay.remove();
        };
        const onKeyDown = function(event) { if (event.key === 'Escape') close(); };
        clonedImg.addEventListener('click', function(event) { event.stopPropagation(); });
        actions.addEventListener('click', function(event) { event.stopPropagation(); });
        closeButton.addEventListener('click', close);
        overlay.addEventListener('click', function(event) {
            if (event.target === overlay || event.target === viewer) close();
        });
        document.addEventListener('keydown', onKeyDown);
        document.body.appendChild(overlay);
    }

    function setupImageZoom() {
        document.addEventListener('click', (e) => {
            const target = e.target;
            if (!target || !target.closest) return;
            const img = target.closest(
                'img.zoom, img[file], .t_f img, [id^="postmessage_"] img, ' +
                '.bgsh-pt > img, .bgsh-favorite-preview > img'
            );
            if (!img) return;

            // 在捕获阶段阻止网站图片查看器和旧的预览图点击监听，
            // 所有图片统一只打开插件的一层预览。
            e.preventDefault();
            e.stopImmediatePropagation();

            const src = getOriginalImageURL(img);
            if (!src) return;
            openImageViewer(src);
        }, true);
    }

    async function baseFunction(settings) {
        if (settings.blockingIndex) removeIndex();
        removeExternalSyncSaleThreadsButton();

        addStyles();
        addStyles();
        applyTheme(getTheme());
        applyVisitedThreadColor(settings);
        applyLargeResourceTitleColor(settings);
        applyWideThreadLayout(settings);
        setupHeatLevelBadges(settings);
        setupLargeResourceTitleHighlights(settings);
        setupProfileFollowerCount().catch(function(error) {
            debugLog("个人资料被关注数加载失败", error);
        });
        setupPurchasedThreadRecordListener();
        // 即使关闭“已售人数”，仍记录列表中可见的付费主题和售价，供购买后恢复显示。
        getLoadedSaleThreadLinks();
        initFavorites();
        applyPreviewSize(getPreviewSize());
        setupPreviewWheelScaling();

        setupImageZoom();

        const buttonContainer = createButtonContainer();
        buttonContainer.style.display = settings.menuButtonIsVisible ? "flex" : "none";

        // 收藏夹 - 打开收藏管理页面
        const favSearchBtn = createButton("favSearchBtn", "🔖 收藏夹", function() {
            var isFavPage = isFavoritePageURL(window.location.href);
            if (isFavPage) {
                var app = document.getElementById('bgshFavoriteApp');
                if (app) { app.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
                else { initFavorites(); }
            } else {
                window.open(baseURL + "/home.php?mod=space&do=favorite&view=me", "_blank");
            }
        });
        buttonContainer.appendChild(favSearchBtn);

        const followedAuthorsBtn = createButton("followedAuthorsBtn", "👥 关注作者", function() {
            showFollowedAuthorsDialog();
        });
        followedAuthorsBtn.title = "打开已关注作者列表";
        buttonContainer.appendChild(followedAuthorsBtn);

        buttonContainer.appendChild(createPreviewSizeAdjustButton());

        await delegatePageHandlers(settings, buttonContainer);
        if (settings.displayThreadBuyInfo && getLoadedSaleThreadLinks().length > 0) {
            await displayThreadBuyInfo(settings);
        }
        blockContentByUsers(settings);

        document.body.appendChild(buttonContainer);
        PostContent();
        createt98tButton(buttonContainer);

        const menuButton = createMenuButton(settings);
        setMenuButtonPosition(menuButton, buttonContainer);
        toggleContainer(menuButton, buttonContainer);

        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            if (getTheme() === 'auto') applyTheme('auto');
        });

        // 初始化板块筛选
        var isBoardPage = isBoardListPage();
        var isForumIndex = !isBoardPage && document.querySelectorAll('[id^="forum_"], .fl_tb').length > 0;

        if (isForumIndex) {
            setTimeout(function () { initBoardFilter(); }, 400);
        }
    }

    function isBoardListPage() {
        if (/forum-(\d+)-/.test(window.location.pathname)) return true;
        var url = window.location.href;
        if (/[?&]mod=forumdisplay(&|#|$)/.test(url)) return true;
        if (document.querySelector('#threadlist, .threadlist')) return true;
        return false;
    }

    async function delegatePageHandlers(settings, buttonContainer) {
        const isPostPage = () => /forum\.php\?mod=viewthread|\/thread-\d+-\d+-\d+\.html/.test(window.location.href);
        const isForumDisplayPage = () => /forum\.php\?mod=forumdisplay|\/forum-\d+-\d+\.html/.test(window.location.href);
        const isSpacePage = () => /home\.php\?mod=space(.*&&uid=\d+)?.*&do=thread&view=me(.*&from=space)?.*&(type=(reply|thread))?/.test(window.location.href);
        const isMySpacePage = () => /(forum|home)\.php\?mod=(guide|space|misc)&(view=(hot|digest|new|newthread|sofa|my)|action=showdarkroom|do=favorite)(&type=(thread|reply|postcomment))?/.test(window.location.href);
        const isMyfavoritePage = () => isFavoritePageURL(window.location.href);

        if (isPostPage()) {
            handlePostPage(settings, buttonContainer);
        } else if (isForumDisplayPage()) {
            await handleForumDisplayPage(settings, buttonContainer);
        } else if (isSpacePage()) {
            await displayThreadBuyInfoOther(settings);
            initInfiniteScroll("isSpacePage");
            setTimeout(function() { displayAdvanThreadImages(settings); }, 500);
        } else if (isMyfavoritePage()) {
            initInfiniteScroll("isMyfavoritePage");
        } else if (isMySpacePage()) {
            await displayThreadBuyInfoOther(settings);
            initInfiniteScroll("isMySpacePage");
            setTimeout(function() { displayAdvanThreadImages(settings); }, 500);
        }
    }

    

    // ===== 预览图片大小调节 =====
    function getPreviewSize() { return parseInt(GM_getValue('bgsh_previewSize', 180), 10) || 180; }
    function normalizePreviewSize(val) {
        return Math.max(80, Math.min(400, parseInt(val, 10) || 180));
    }
    function syncPreviewBoxSize(box, requestedSize) {
        if (!box || !box.isConnected) return;
        var images = Array.from(box.querySelectorAll(':scope > img')).filter(function(img) {
            return img.style.display !== 'none';
        });
        if (!images.length) return;
        var columns = parseInt(box.dataset.bgshPreviewColumns, 10) ||
            getPreviewColumnCount(images.length);
        var availableWidth = box.clientWidth || box.getBoundingClientRect().width;
        if (!availableWidth) return;
        var gap = 4;
        var maximumCellWidth = Math.max(1, (availableWidth - gap * (columns - 1)) / columns);
        var effectiveSize = Math.max(1, Math.min(normalizePreviewSize(requestedSize), Math.floor(maximumCellWidth)));
        var effectiveHeight = Math.round(effectiveSize * 0.75);
        box.style.setProperty('--bgsh-effective-preview-size', effectiveSize + 'px');
        box.style.setProperty('--bgsh-effective-preview-height', effectiveHeight + 'px');
        box.style.gridTemplateColumns = 'repeat(' + columns + ', minmax(0, ' + effectiveSize + 'px))';
    }
    function syncAllPreviewBoxSizes(val) {
        document.querySelectorAll('.bgsh-pt, .bgsh-favorite-preview').forEach(function(box) {
            syncPreviewBoxSize(box, val);
        });
    }
    function applyPreviewSize(val) {
        val = normalizePreviewSize(val);
        var height = Math.round(val * 0.75);
        document.documentElement.style.setProperty('--bgsh-preview-size', val + 'px');
        document.documentElement.style.setProperty('--bgsh-preview-height', height + 'px');
        requestAnimationFrame(function() {
            syncAllPreviewBoxSizes(val);
        });
    }
    function setPreviewSize(val) {
        val = normalizePreviewSize(val);
        GM_setValue('bgsh_previewSize', val);
        applyPreviewSize(val);
        updatePreviewSizeButton(val);
    }

    function updatePreviewSizeButton(size) {
        var button = document.getElementById('bgshPreviewSizeButton');
        if (!button) return;
        var normalized = normalizePreviewSize(size);
        button.textContent = '🖼️ 预览 ' + normalized + 'px';
        button.title = '调节主题预览图片大小，当前 ' + normalized + 'px';
    }

    function createPreviewSizeAdjustButton() {
        var button = createButton('bgshPreviewSizeButton', '', function() {
            showPreviewSizeAdjustDialog();
        });
        var size = normalizePreviewSize(getPreviewSize());
        button.textContent = '🖼️ 预览 ' + size + 'px';
        button.title = '调节主题预览图片大小，当前 ' + size + 'px';
        return button;
    }

    function showPreviewSizeAdjustDialog() {
        var existing = document.getElementById('bgshPreviewSizeDialog');
        if (existing) {
            if (typeof existing.bgshCloseDialog === 'function') existing.bgshCloseDialog();
            else existing.remove();
        }

        var overlay = createElement('div', {
            className: 'bgsh-dialog-overlay',
            id: 'bgshPreviewSizeDialog'
        });
        var dialog = createElement('div', { className: 'bgsh-dialog' });
        dialog.style.width = 'min(430px, 94vw)';
        dialog.style.maxHeight = 'none';

        var header = createElement('div', { className: 'bgsh-dialog-header' });
        var title = createElement('div', {
            className: 'bgsh-dialog-title',
            text: '🖼️ 调节预览图片大小'
        });
        var closeButton = createElement('button', {
            className: 'bgsh-dialog-close',
            text: '×'
        });
        header.append(title, closeButton);

        var body = createElement('div', { className: 'bgsh-dialog-body' });
        var valueLabel = createElement('div');
        Object.assign(valueLabel.style, {
            marginBottom: '14px',
            textAlign: 'center',
            fontSize: '20px',
            fontWeight: '700',
            color: 'var(--bgsh-primary, #f7971e)'
        });

        var sliderRow = createElement('div');
        Object.assign(sliderRow.style, {
            display: 'grid',
            gridTemplateColumns: '44px minmax(0, 1fr) 44px',
            alignItems: 'center',
            gap: '10px'
        });
        var decreaseButton = createElement('button', {
            className: 'bgsh-customBtn',
            text: '－',
            attrs: { type: 'button', title: '缩小 10px' }
        });
        var rangeInput = createElement('input', {
            attrs: { type: 'range', min: '80', max: '400', step: '10' }
        });
        rangeInput.style.width = '100%';
        var increaseButton = createElement('button', {
            className: 'bgsh-customBtn',
            text: '＋',
            attrs: { type: 'button', title: '放大 10px' }
        });
        [decreaseButton, increaseButton].forEach(function(button) {
            button.style.width = '44px';
            button.style.minWidth = '44px';
            button.style.margin = '0';
            button.style.padding = '7px 0';
            button.style.fontSize = '20px';
        });
        sliderRow.append(decreaseButton, rangeInput, increaseButton);

        var hint = createElement('div', {
            text: '范围 80–400px；修改后立即应用到当前及之后加载的预览图，并自动保存。'
        });
        Object.assign(hint.style, {
            marginTop: '12px',
            color: '#888',
            fontSize: '12px',
            lineHeight: '1.6'
        });

        var wheelToggleWrap = createElement('div', { className: 'bgsh-setting-item' });
        Object.assign(wheelToggleWrap.style, {
            marginTop: '16px',
            paddingTop: '14px',
            borderTop: '1px solid rgba(247,151,30,.22)'
        });
        var wheelToggleLabel = createElement('label', { className: 'bgsh-switch-label' });
        var wheelToggle = createElement('input', {
            id: 'bgshPreviewWheelResizeToggle',
            attrs: { type: 'checkbox' }
        });
        wheelToggle.checked = GM_getValue('previewWheelResizeEnabled', true) !== false;
        var wheelToggleSlider = createElement('span', { className: 'bgsh-switch-slider' });
        var wheelToggleText = createElement('span', {
            className: 'bgsh-switch-text',
            text: '🖱️ 鼠标滚轮调节预览图片大小'
        });
        wheelToggleLabel.append(wheelToggle, wheelToggleSlider, wheelToggleText);
        var wheelToggleHint = createElement('div', {
            text: '开启：悬停预览图时滚轮缩放；关闭：滚轮保持正常页面滚动。'
        });
        Object.assign(wheelToggleHint.style, {
            marginTop: '6px',
            color: '#888',
            fontSize: '12px',
            lineHeight: '1.6'
        });
        wheelToggleWrap.append(wheelToggleLabel, wheelToggleHint);
        body.append(valueLabel, sliderRow, hint, wheelToggleWrap);

        var footer = createElement('div', { className: 'bgsh-dialog-footer' });
        var resetButton = createElement('button', {
            className: 'bgsh-customBtn',
            text: '↺ 恢复 180px',
            attrs: { type: 'button' }
        });
        var doneButton = createElement('button', {
            className: 'bgsh-customBtn',
            text: '完成',
            attrs: { type: 'button' }
        });
        resetButton.style.width = 'auto';
        resetButton.style.background = 'rgba(0,0,0,.07)';
        resetButton.style.color = '#666';
        doneButton.style.width = 'auto';
        footer.append(resetButton, doneButton);
        dialog.append(header, body, footer);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);

        function applyValue(value) {
            var normalized = normalizePreviewSize(value);
            rangeInput.value = String(normalized);
            valueLabel.textContent = normalized + ' px';
            setPreviewSize(normalized);
        }

        function closeDialog() {
            document.removeEventListener('keydown', handleKeydown);
            overlay.remove();
        }

        function handleKeydown(event) {
            if (event.key === 'Escape') closeDialog();
        }

        overlay.bgshCloseDialog = closeDialog;

        var initialSize = normalizePreviewSize(getPreviewSize());
        rangeInput.value = String(initialSize);
        valueLabel.textContent = initialSize + ' px';
        addSafeEventListener(rangeInput, 'input', function() {
            applyValue(rangeInput.value);
        });
        addSafeEventListener(decreaseButton, 'click', function() {
            applyValue(parseInt(rangeInput.value, 10) - 10);
        });
        addSafeEventListener(increaseButton, 'click', function() {
            applyValue(parseInt(rangeInput.value, 10) + 10);
        });
        addSafeEventListener(wheelToggle, 'change', function() {
            var enabled = wheelToggle.checked;
            GM_setValue('previewWheelResizeEnabled', enabled);
            var settingsToggle = document.getElementById('previewWheelResizeEnabledCheckbox');
            if (settingsToggle) settingsToggle.checked = enabled;
            showToast(enabled ? '已开启鼠标滚轮预览图缩放' : '已关闭鼠标滚轮预览图缩放', 'success', 1400);
        });
        addSafeEventListener(resetButton, 'click', function() { applyValue(180); });
        addSafeEventListener(doneButton, 'click', closeDialog);
        addSafeEventListener(closeButton, 'click', closeDialog);
        addSafeEventListener(overlay, 'click', function(event) {
            if (event.target === overlay) closeDialog();
        });
        document.addEventListener('keydown', handleKeydown);
    }

    function setupPreviewWheelScaling() {
        if (document.documentElement.dataset.bgshPreviewWheel === '1') return;
        document.documentElement.dataset.bgshPreviewWheel = '1';
        var lastWheelTime = 0;
        var lastLimitToast = 0;
        document.addEventListener('wheel', function(event) {
            if (!GM_getValue("previewWheelResizeEnabled", true)) return;
            var target = event.target;
            if (!target || !target.closest) return;
            var hoveredImage = target.closest('.bgsh-pt > img, .bgsh-favorite-preview > img');
            if (!hoveredImage) return;
            var preview = hoveredImage.closest('.bgsh-pt, .bgsh-favorite-preview');
            if (!preview) return;

            event.preventDefault();
            var now = Date.now();
            if (now - lastWheelTime < 55 || event.deltaY === 0) return;
            lastWheelTime = now;

            var effectiveValue = parseFloat(
                getComputedStyle(preview).getPropertyValue('--bgsh-effective-preview-size')
            );
            var firstImage = preview.querySelector(':scope > img');
            var current = Number.isFinite(effectiveValue) && effectiveValue > 0
                ? effectiveValue
                : firstImage
                    ? firstImage.getBoundingClientRect().width
                    : getPreviewSize();
            var step = event.shiftKey ? 5 : 10;
            var next = Math.round(current + (event.deltaY < 0 ? step : -step));
            var columns = parseInt(preview.dataset.bgshPreviewColumns, 10) ||
                getPreviewColumnCount(preview.querySelectorAll(':scope > img').length);
            var maximum = Math.floor(
                (preview.clientWidth - Math.max(0, columns - 1) * 4) / columns
            );
            if (event.deltaY < 0 && maximum > 0 && next > maximum) {
                next = maximum;
                if (now - lastLimitToast > 1200) {
                    lastLimitToast = now;
                    showToast('已达到当前标题栏可容纳的最大尺寸', 'info', 1200);
                }
            }
            setPreviewSize(next);
            requestAnimationFrame(function() {
                var actual = parseFloat(
                    getComputedStyle(preview).getPropertyValue('--bgsh-effective-preview-size')
                ) || getPreviewSize();
                preview.title = '预览图实际尺寸：' + Math.round(actual) + 'px（滚轮继续调节）';
            });
        }, { passive: false });

        var resizeTimer = null;
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                syncAllPreviewBoxSizes(getPreviewSize());
            }, 120);
        });
    }

    if (typeof GM_addValueChangeListener === 'function') {
        GM_addValueChangeListener('bgsh_previewSize', function(name, oldValue, newValue) {
            applyPreviewSize(newValue);
            updatePreviewSizeButton(newValue);
        });
    }

    
async function main() {
        if (await maybeHandleOneDriveOAuthRedirectPage()) {
            return;
        }
        var hasFavPage = isFavoritePageURL(window.location.href);
        if (document.title.indexOf("色花堂") == -1 && document.title.indexOf("98堂") == -1 && !hasFavPage) {
            return;
        }
        ensureSyncMetaInitialized();

        // 1.2.1 已移除每日签到检测，清理旧版遗留设置。
        ["signCheckEnabled", "bgshSignCheckedDate", "qiandaoTip"].forEach(function(key) {
            GM_deleteValue(key);
        });
        // 4.10.0 已移除楼内关键词订阅提醒，清理旧版遗留设置。
        ["keywordSubscriptionEnabled", "keywordSubscriptions", "keywordPollSeconds"].forEach(function(key) {
            GM_deleteValue(key);
        });

        const settings = getSettings();

        const lastCheckedUpdate = settings.lastCheckedUpdate;
        const oneDayInMillis = 24 * 60 * 60 * 1000;
        if (Date.now() - lastCheckedUpdate > oneDayInMillis) {
            checkForUpdates();
        }

        await baseFunction(settings);
    }

    GM_registerMenuCommand("⚙️ 九八堂设置", () => {
        createSettingsUI(getSettings());
    });

    GM_registerMenuCommand("🌓 切换主题", () => {
        const current = getTheme();
        const themes = ['auto', 'light', 'dark'];
        const next = themes[(themes.indexOf(current) + 1) % themes.length];
        setTheme(next);
        showToast(`🌓 主题已切换: ${next === 'auto' ? '跟随系统' : next}`, 'success');
    });


    // #region 搜索加强版（内嵌：98堂搜索加强版 v1.9.5）
    // 来源：98堂搜索加强版 v1.9.5（作者 etai2019；优化修改 Codex），GPL-3.0 许可。完整内嵌，保留其自身页面界面与样式。
    // 对外暴露 window.__bgshSearchEnhancer，供主设置「搜索」页签读写。
(() => {
    'use strict';
    if (window.top !== window.self) return; // 原脚本 @noframes：不在 iframe 内运行
    if (document.getElementById('s98-installed')) return;
    const marker = document.createElement('meta');
    marker.id = 's98-installed';
    document.head.append(marker);

    // 启动失败时恢复原生搜索列表，保留原始节点和由论坛绑定的事件。
    let startupRollback = null, startupCommit = null;
    const startupObservers = [];
    function reportStartupFailure(error) {
        for (const observer of startupObservers) { try { observer.disconnect(); } catch { /* 避免异常后继续改动原生列表。 */ } }
        startupObservers.length = 0;
        try { startupRollback?.(); } catch { /* 即使恢复出错也必须显示失败原因。 */ }
        startupRollback = startupCommit = null;
        document.querySelectorAll('.s98-toolbar, .s98-footer').forEach(node => node.remove());
        document.getElementById('s98-installed')?.remove();
        const existing = document.getElementById('s98-startup-error');
        const notice = existing || document.createElement('div');
        notice.id = 's98-startup-error';
        notice.setAttribute('role', 'alert');
        notice.style.cssText = 'border:1px solid #db8b34;background:#fff3df;color:#6b3d00;padding:10px;margin:8px 0;border-radius:6px';
        notice.textContent = '98堂搜索加强版启动失败：' + (error?.message || String(error));
        if (!existing) (document.getElementById('threadlist') || document.body).before(notice);
    }
    try {
    const STORE = '_98enhanced_settings_v2';
    const DEFAULTS = {
        autoPage: true, previewMode: 'manual', previewHeight: 240, resultLayout: '1',
        mergePages: true, resultsPerPage: 30, maxFillPages: 20, pageIntervalMs: 5000,
        includes: ['综合讨论区', '高清中文字幕'],
        excludes: ['资源出售', '求片问答', '内容隐藏', '搬运', 'SHA1'], banned: [],
        included: [], excluded: [], includeMode: 'any', filterScope: 'all',
        quickIncludeBoards: [], quickExcludeBoards: [], includedBoards: [], excludedBoards: [], boardKeywordsMigrated: false,
        selectSearch: true, wheelZoom: true, shareHotwords: false,
    };
    const clone = value => JSON.parse(JSON.stringify(value));
    const words = value => Array.isArray(value)
        ? [...new Set(value.filter(x => typeof x === 'string').map(x => x.trim()).filter(Boolean))]
            .slice(0, 100).map(x => x.slice(0, 160)) : [];
    const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase();
    const boardIDs = value => Array.isArray(value) ? [...new Set(value.filter(x => typeof x === 'string' && /^[1-9]\d{0,9}$/.test(x)))].slice(0, 1000) : [];
    function validate(value) {
        const s = clone(DEFAULTS);
        if (!value || typeof value !== 'object' || Array.isArray(value)) return s;
        for (const key of ['autoPage', 'selectSearch', 'wheelZoom', 'mergePages', 'boardKeywordsMigrated', 'shareHotwords']) {
            if (typeof value[key] === 'boolean') s[key] = value[key];
        }
        for (const key of ['includes', 'excludes', 'banned', 'included', 'excluded']) {
            if (Array.isArray(value[key])) s[key] = words(value[key]);
        }
        for (const key of ['quickIncludeBoards', 'quickExcludeBoards', 'includedBoards', 'excludedBoards']) {
            if (Array.isArray(value[key])) s[key] = boardIDs(value[key]);
        }
        if (['manual', 'hover', 'auto', 'all'].includes(value.previewMode)) s.previewMode = value.previewMode;
        if (['auto', '1', '2', '3'].includes(value.resultLayout)) s.resultLayout = value.resultLayout;
        if (['any', 'all'].includes(value.includeMode)) s.includeMode = value.includeMode;
        if (['all', 'title'].includes(value.filterScope)) s.filterScope = value.filterScope;
        if (Number.isFinite(value.previewHeight)) s.previewHeight = Math.min(600, Math.max(120, value.previewHeight));
        if (Number.isFinite(value.pageIntervalMs)) s.pageIntervalMs = Math.min(60000, Math.max(1000, Math.round(value.pageIntervalMs)));
        for (const [key, max] of [['resultsPerPage', 100], ['maxFillPages', 100]]) {
            if (Number.isFinite(value[key])) s[key] = Math.min(max, Math.max(1, Math.round(value[key])));
        }
        s.included = s.included.filter(x => s.includes.includes(x));
        s.excluded = s.excluded.filter(x => s.excludes.includes(x));
        return s;
    }
    function readSettings() {
        const saved = GM_getValue(STORE, null);
        if (saved && typeof saved === 'object') return validate(saved);
        const old = GM_getValue('_98settings', {}) || {};
        const state = GM_getValue('_98settings2', {}) || {};
        const migrated = validate({
            autoPage: old.AutoScroll?.Enable, selectSearch: old.SelectSearch?.Enable,
            previewMode: old.PreviewImage?.Enable ? 'auto' : 'manual',
            includes: old.Includes?.Keywords, excludes: old.Excludes?.Keywords, banned: old.Banned?.Keywords,
            included: state.IncludedValues, excluded: state.ExcludedValues,
            wheelZoom: old.ScaleImageByWheel?.Enable,
        });
        GM_setValue(STORE, migrated);
        return migrated;
    }
    let settings = readSettings();
    const persist = () => GM_setValue(STORE, clone(settings));
    const HOTWORD_URL = 'https://uqpmlqbufzltjalvwydl.supabase.co/functions/v1/hotwords/v1/keywords';
    function hotwordRequest(options) {
        let handle, settled = false;
        const finish = (name, result) => { if (settled) return; settled = true; clearTimeout(timer); options[name]?.(result); };
        const timer = setTimeout(() => { finish('ontimeout', {}); try { handle?.abort(); } catch {} }, options.timeout || 15000);
        const wrapped = { ...options, redirect: 'error', nocache: true };
        for (const name of ['onload','onerror','ontimeout','onabort']) wrapped[name] = result => finish(name, result);
        try { handle = GM_xmlhttpRequest(wrapped); } catch { finish('onerror', {}); }
        return { abort() { finish('onabort', {}); try { handle?.abort(); } catch {} } };
    }
    const HOTWORD_RECENT_STORE = '_98enhanced_hotword_recent_v1';
    const HOTWORD_INSTALL_STORE = '_98enhanced_hotword_install_v1';
    const HOTWORD_DAILY_SEARCH_STORE = '_98enhanced_hotword_daily_search_v1';
    const HOTWORD_UPLOAD_WAIT_STORE = '_98enhanced_hotword_upload_wait_v1';
    const HOTWORD_RANK_STORE = '_98enhanced_hotword_rank_v1';
    const HOTWORD_RANK_ATTEMPT_STORE = '_98enhanced_hotword_rank_attempt_supabase_v1';
    const HOTWORD_DEFAULT_REFRESH = 900;
    const HOTWORD_MAX_ITEMS = 1000;
    const hotwordRefreshSeconds = value => [60, 300, 600, 900, 1800].includes(value) ? value : HOTWORD_DEFAULT_REFRESH;
    let hotwordMemoryCache = null, hotwordMemoryAttempt = null, hotwordGeneration = 0, cancelHotwordLoad = null;
    function validHotwordRanking(data) {
        const seen = new Set();
        return data?.days === 7 && Array.isArray(data.items) && data.items.length <= HOTWORD_MAX_ITEMS && !data.items.some(item => {
            if (!item || hotwordKeyword(item.keyword) !== item.keyword || !Number.isSafeInteger(item.hits) || item.hits <= 0 || seen.has(item.keyword)) return true;
            seen.add(item.keyword); return false;
        });
    }
    function readHotwordCache(now, accessTag) {
        let cached = hotwordMemoryCache;
        try { const saved = GM_getValue(HOTWORD_RANK_STORE, null); if (!cached || saved?.fetchedAt > cached.fetchedAt) cached = saved; } catch { /* 存储异常使用本页面内存。 */ }
        if (!cached || cached.accessTag !== accessTag || !Number.isSafeInteger(cached.fetchedAt) || cached.fetchedAt > now || now - cached.fetchedAt > 86400000 || !validHotwordRanking(cached.data)) return null;
        return { ...cached, refreshAfterSeconds: hotwordRefreshSeconds(cached.refreshAfterSeconds) };
    }
    function readHotwordAttempt(now) {
        let attempt = hotwordMemoryAttempt;
        try { const saved = GM_getValue(HOTWORD_RANK_ATTEMPT_STORE, null); if (!attempt || saved?.at > attempt.at) attempt = saved; } catch { /* 存储异常使用本页面内存。 */ }
        return attempt && Number.isSafeInteger(attempt.at) && attempt.at <= now && now - attempt.at < HOTWORD_DEFAULT_REFRESH * 1000 ? attempt : null;
    }
    function hotwordSharingEnabled() {
        try { return settings.shareHotwords && GM_getValue(STORE, null)?.shareHotwords === true; }
        catch { return false; }
    }
    async function hotwordDigest(value) {
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))), b => b.toString(16).padStart(2, '0')).join('');
    }
    function ensureHotwordInstallSeed() {
        let seed = GM_getValue(HOTWORD_INSTALL_STORE, '');
        if (!/^[a-f0-9]{64}$/.test(seed)) {
            seed = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
            GM_setValue(HOTWORD_INSTALL_STORE, seed);
            if (GM_getValue(HOTWORD_INSTALL_STORE, '') !== seed) throw new Error('storage_unavailable');
        }
        return seed;
    }
    const hotwordDay = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
    function dailyContributionBucket(day) {
        const value = GM_getValue(HOTWORD_DAILY_SEARCH_STORE, null);
        return value?.day === day && value.items && typeof value.items === 'object' && !Array.isArray(value.items) ? value.items : {};
    }
    async function hotwordContributionId(keyword, day) {
        const seed = ensureHotwordInstallSeed();
        const bytes = Uint8Array.from(seed.match(/../g), pair => parseInt(pair, 16));
        const key = await crypto.subtle.importKey('raw', bytes, {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
        return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode('daily-search-v1:' + day + ':' + keyword))),b=>b.toString(16).padStart(2,'0')).join('');
    }
    // 与 Worker 保持一致：这里只接收普通短关键词，疑似隐私信息宁可漏计。
    function hotwordKeyword(raw) {
        if (typeof raw !== 'string' || raw.length > 200 || /[\p{C}]/u.test(raw)) return null;
        const word = raw.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu, ' ');
        if ([...word].length < 2 || [...word].length > 80 || !/^[\p{L}\p{N} _-]+$/u.test(word)
            || !/\p{L}/u.test(word) || /\d{7,}/u.test(word) || /[a-z0-9_-]{32,}/u.test(word)) return null;
        return word;
    }
    function queueHotword(raw, source = 'search') {
        // 不挂入原站请求队列、不等待响应、不重试；重新检查开关以免关闭后仍发送。
        if (!hotwordSharingEnabled() || !['search', 'hotword'].includes(source)) return;
        const keyword = hotwordKeyword(raw);
        if (!keyword) return;
        setTimeout(async () => {
            try {
                if (!hotwordSharingEnabled()) return;
                const day = hotwordDay();
                // 日期参与摘要与凭证，零点前的10分钟尝试记录不拦住次日主动搜索。
                const digest = await hotwordDigest(source === 'search' ? 'daily-search-v1:' + day + ':' + keyword : 'source-v1:hotword:' + keyword);
                if (source === 'search' && dailyContributionBucket(day)[digest] === 1) return;
                // 主动搜索按北京时间自然日去重；热榜每次提交使用独立幂等凭证。
                const receipt = source === 'search' ? await hotwordContributionId(keyword, day)
                    : Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
                const send = () => {
                    if (!hotwordSharingEnabled()) return;
                    if (source === 'search' && (hotwordDay() !== day || dailyContributionBucket(day)[digest] === 1)) return;
                    const now = Date.now();
                    const wait = GM_getValue(HOTWORD_UPLOAD_WAIT_STORE, 0);
                    if (Number.isFinite(wait) && wait > now && wait - now <= 86400000) return;
                    const saved = GM_getValue(HOTWORD_RECENT_STORE, []);
                    const recent = (Array.isArray(saved) ? saved : []).filter(row => row && /^[a-f0-9]{64}$/.test(row.digest)
                        && Number.isFinite(row.at) && row.at <= now && now - row.at < 600000).slice(-60);
                    if (recent.some(row => row.digest === digest && now - row.at < (source === 'hotword' ? 3000 : 600000))) return;
                    recent.push({ digest, at: now }); GM_setValue(HOTWORD_RECENT_STORE, recent.slice(-60));
                    hotwordRequest({
                        method: 'POST', url: HOTWORD_URL, data: JSON.stringify({ keyword }),
                        headers: { 'Content-Type': 'application/json', 'X-Hotword-Contribution': receipt, 'X-Hotword-Source': source, ...(source === 'search' ? {'X-Hotword-Day':day} : {}), Referer: '' },
                        anonymous: true, timeout: 15000,
                        onload(response) {
                            try {
                                if (response.status === 202 && JSON.parse(response.responseText).accepted === true && source === 'search') {
                                    // 迟到的昨日回执不能覆盖今日已记录的贡献。
                                    if (hotwordDay() !== day) return;
                                    const bucket = dailyContributionBucket(day); bucket[digest] = 1;
                                    GM_setValue(HOTWORD_DAILY_SEARCH_STORE, {day,items:bucket});
                                } else if (response.status === 429) {
                                    const match = /^retry-after:\s*(\d+)\s*$/im.exec(response.responseHeaders || '');
                                    const seconds = match ? Math.min(86400, Math.max(1, Number(match[1]))) : 900;
                                    GM_setValue(HOTWORD_UPLOAD_WAIT_STORE, Date.now() + seconds * 1000);
                                }
                            } catch { /* 不记录请求或凭证；丢失回执时仍使用同一贡献凭证，服务器不会再次计数。 */ }
                        }, onerror() {}, ontimeout() {}, onabort() {},
                    });
                };
                // 同源标签页可用 Web Locks 时避免去重读写竞争，跨镜像仍由服务端限额兜底。
                if (navigator.locks?.request) await navigator.locks.request('s98-hotword-upload', send);
                else send();
            } catch { /* 上传和存储故障都不能影响搜索，也不向日志打印关键词。 */ }
        }, 0);
    }
    function setupHotwordForms() {
        document.addEventListener('submit', event => {
            try {
                const form = event.target;
                if (!(form instanceof HTMLFormElement) || form.closest('.s98')) return;
                const action = new URL(event.submitter?.hasAttribute('formaction') ? event.submitter.formAction : form.action, location.href);
                if (action.origin !== location.origin || !/\/search\.php$/.test(action.pathname)) return;
                const fields = new FormData(form);
                if ((fields.get('mod') || action.searchParams.get('mod')) !== 'forum') return;
                const keyword = fields.get('srchtxt');
                // 其他监听器仍可取消本次提交；不监听键入、URL、结果DOM或分页。
                queueMicrotask(() => { if (!event.defaultPrevented) { noteSearchAttempt(); rememberPendingSearch(keyword); queueHotword(keyword); } });
            } catch { /* 原站表单照常提交。 */ }
        }, true);
    }
    function setupHotwordPanel() {
        if (!hotwordSharingEnabled() || !/\/search\.php$/.test(location.pathname) || document.getElementById('s98-hotwords')) return;
        const mod = new URL(location.href).searchParams.get('mod');
        if (mod && mod !== 'forum') return;
        const form = [...document.forms].find(candidate => {
            try { return candidate.elements.namedItem('srchtxt') && !!searchURL(candidate.action); }
            catch { return false; }
        });
        const root = resultRoot(document);
        if (!form && !root) return; // 不在登录/验证页或普通帖子注入榜单。
        const panel = el('section', { id: 's98-hotwords', class: 's98 s98-hotwords', 'aria-label': '近7天热搜' });
        const generation = ++hotwordGeneration;
        const active = () => generation === hotwordGeneration && hotwordSharingEnabled() && panel.isConnected;
        const heading = el('div', { class: 's98-row' });
        heading.append(el('strong', {}, '近7天热搜'), el('span', { class: 's98-status' }, '点击词语搜索'));
        const status = el('div', { class: 's98-status', role: 'status' }, '正在加载热搜…');
        const list = el('div', { class: 's98-hotword-list' });
        const feedback = el('div');
        panel.append(heading, status, list, feedback);
        if (form) form.after(panel);
        else (toolbar?.isConnected ? toolbar : root).before(panel);
        let loading = false, searching = false;
        const retry = button('重试热搜', () => load()); retry.hidden = true; panel.append(retry);
        function fail() { if (!active()) return; list.replaceChildren(); status.hidden = false; status.textContent = '热搜暂不可用'; retry.hidden = false; }
        function render(data, stale = false) {
            if (!active()) return;
            list.replaceChildren();
            for (const [i, item] of data.items.entries()) {
                const chip = button('', async () => {
                    if (searching) return;
                    searching = true;
                    const output = el('div'); feedback.replaceChildren(output);
                    try { await searchSelected(item.keyword, output, chip, { respectCooldown: true, hotwordSource: 'hotword' }); }
                    finally { searching = false; }
                }, { class: 's98-hotword', 'aria-label': `搜索热词：${item.keyword}` });
                chip.append(el('span', { class: 's98-hotword-rank', 'aria-hidden': 'true' }, String(i + 1)),
                    el('span', { class: 's98-hotword-word' }, item.keyword));
                list.append(chip);
            }
            status.hidden = !stale && data.items.length > 0;
            status.textContent = stale ? '更新暂不可用，显示上次榜单；15分钟后可重试' : data.items.length ? '' : '近7天暂无热词';
        }
        async function load() {
            if (loading || !active()) return;
            loading = true; retry.hidden = true; status.hidden = false; status.textContent = '正在加载热搜…';
            const refresh = async () => {
                if (!active()) return;
                const accessTag = 'public-supabase-v1';
                if (!active()) return;
                const now = Date.now(), cached = readHotwordCache(now, accessTag);
                if (cached && now - cached.fetchedAt < cached.refreshAfterSeconds * 1000) { render(cached.data); return; }
                if (readHotwordAttempt(now)) {
                    if (cached) render(cached.data, true);
                    else { fail(); status.textContent = '热搜暂不可用；15分钟冷却结束后可重试'; }
                    retry.hidden = false; return;
                }
                // 先记录尝试，挂起或页面跳转也不会造成跨页面连续请求。
                hotwordMemoryAttempt = { at: now };
                try { GM_setValue(HOTWORD_RANK_ATTEMPT_STORE, hotwordMemoryAttempt); } catch { /* 仍保留本页冷却。 */ }
                try {
                    const response = await new Promise((resolve, reject) => {
                        let handle;
                        cancelHotwordLoad = { generation, cancel() { reject(new Error('cancelled')); try { handle?.abort(); } catch {} } };
                        handle = hotwordRequest({
                            method: 'GET', url: HOTWORD_URL.replace('/keywords', '/hotwords'),
                            anonymous: true, headers: { Referer: '' }, timeout: 15000,
                            onload: resolve, onerror: reject, ontimeout: reject, onabort: reject,
                        });
                    });
                    if (!active()) return;
                    if (response.status === 401 || response.status === 403) {
                        hotwordMemoryCache = null;
                        try { GM_setValue(HOTWORD_RANK_STORE, null); } catch {}
                        list.replaceChildren(); status.textContent = '热搜服务暂不可用，请稍后再试。'; status.hidden = false; return;
                    }
                    if (response.status !== 200 || typeof response.responseText !== 'string' || response.responseText.length > 512000) throw new Error('invalid_response');
                    const data = JSON.parse(response.responseText);
                    if (!validHotwordRanking(data)) throw new Error('invalid_response');
                    const receivedAt = Date.now();
                    hotwordMemoryCache = { fetchedAt: receivedAt, accessTag, refreshAfterSeconds: hotwordRefreshSeconds(data.refreshAfterSeconds), data };
                    // 成功时清除冷却，确保5/10分钟配置不会被15分钟失败兜底覆盖。
                    hotwordMemoryAttempt = null;
                    try { GM_setValue(HOTWORD_RANK_STORE, hotwordMemoryCache); GM_setValue(HOTWORD_RANK_ATTEMPT_STORE, null); } catch { /* 显示已收到的数据，不把存储失败当成取榜失败。 */ }
                    render(data);
                } catch {
                    if (!active()) return;
                    if (cached) render(cached.data, true); else fail();
                    retry.hidden = false;
                } finally {
                    if (cancelHotwordLoad?.generation === generation) cancelHotwordLoad = null;
                }
            };
            try {
                if (navigator.locks?.request) await navigator.locks.request('s98-hotword-ranking', refresh);
                else await refresh();
            } catch { fail(); }
            finally { loading = false; }
        }
        void load();
    }
    function syncHotwordPanel() {
        if (!hotwordSharingEnabled()) {
            ++hotwordGeneration;
            if (cancelHotwordLoad) {
                cancelHotwordLoad.cancel(); cancelHotwordLoad = null; hotwordMemoryAttempt = null;
                try { GM_setValue(HOTWORD_RANK_ATTEMPT_STORE, null); } catch {}
            }
            document.getElementById('s98-hotwords')?.remove();
        } else setupHotwordPanel();
    }
    const PRESET_STORE = '_98enhanced_filter_presets_v1';
    const FILTER_KEYS = ['includes', 'excludes', 'banned', 'included', 'excluded', 'includeMode', 'filterScope', 'includedBoards', 'excludedBoards'];
    const filterSnapshot = (value = settings) => Object.fromEntries(FILTER_KEYS.map(key => [key, clone(value[key])]));
    function readPresets() {
        const saved = GM_getValue(PRESET_STORE, []);
        if (!Array.isArray(saved)) return [];
        const ids = new Set();
        return saved.filter(p => {
            if (!p || typeof p.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(p.id) || ids.has(p.id) || typeof p.name !== 'string' || !p.name.trim()) return false;
            const f = p.filters;
            if (!f || !['includes', 'excludes', 'banned', 'included', 'excluded'].every(key => Array.isArray(f[key])) || !['any', 'all'].includes(f.includeMode) || !['all', 'title'].includes(f.filterScope)) return false;
            ids.add(p.id); return true;
        }).slice(0, 30).map(p => ({ id: p.id, name: p.name.trim().slice(0, 60), boardRulesVersion: p.boardRulesVersion === 0 ? 0 : p.boardRulesVersion === 1 || (Array.isArray(p.filters.includedBoards) && Array.isArray(p.filters.excludedBoards)) ? 1 : 0, filters: filterSnapshot(validate(p.filters)) }));
    }
    let presets = readPresets(), activePresetId = '';
    let presetSelect, presetStatus, managePresetsButton;
    const persistPresets = () => GM_setValue(PRESET_STORE, clone(presets));
    function refreshPresetControls() {
        if (!presetSelect?.isConnected) return;
        const snapshot = JSON.stringify(filterSnapshot());
        const active = presets.find(p => p.id === activePresetId);
        const matching = active && JSON.stringify(active.filters) === snapshot ? active : presets.find(p => JSON.stringify(p.filters) === snapshot);
        if (matching) activePresetId = matching.id;
        const options = JSON.stringify(presets.map(p => [p.id, p.name]));
        if (presetSelect.dataset.options !== options) {
            presetSelect.replaceChildren(el('option', { value: '', disabled: '' }, '当前自定义'), ...presets.map(p => el('option', { value: p.id }, p.name)));
            presetSelect.dataset.options = options;
        }
        if (presetSelect.value !== (matching?.id || '')) presetSelect.value = matching?.id || '';
        presetSelect.disabled = !presets.length;
        presetStatus.textContent = matching ? `当前方案：${matching.name}` : active ? `${active.name} · 已修改，尚未更新方案` : '可收藏当前筛选，下次直接选择';
        managePresetsButton.disabled = !presets.length;
    }
    function applyPreset(preset) {
        settings = validate({ ...settings, ...clone(preset.filters) });
        activePresetId = preset.id; showAll = false; autoBurst = 0;
        persist(); resetResultPage(); rebuildToolbar(); applyFilters(); noteSearchSessionActivity(true);
    }
    function savePresetDialog(existing = null) {
        const modal = dialog(existing ? '重命名筛选方案' : '收藏当前筛选');
        const form = el('form');
        const label = el('label', { class: 's98-field' });
        const name = el('input', { type: 'text', maxlength: '60', required: '', placeholder: '例如：只看中文字幕' });
        name.value = existing?.name || '';
        label.append(el('span', {}, '方案名称'), name);
        const message = el('p', { class: 's98-status', role: 'status' });
        form.append(label, el('p', { class: 's98-help' }, '保存当前板块筛选、关键词筛选、自动排除关键词及匹配方式。快捷项展示偏好、布局、预览和每页条数保持当前设置，最多收藏30个方案。'),
            message, el('button', { type: 'submit' }, existing ? '保存名称' : '保存方案'));
        modal.box.append(form); name.focus();
        form.addEventListener('submit', e => {
            e.preventDefault(); const title = name.value.trim();
            if (!title) { message.textContent = '请输入方案名称'; return; }
            if (presets.some(p => p.id !== existing?.id && normalize(p.name) === normalize(title))) {
                message.textContent = '已存在同名方案，请使用其他名称，或到管理方案中更新'; return;
            }
            if (existing) existing.name = title;
            else {
                if (presets.length >= 30) { message.textContent = '最多收藏30个方案，请先到管理方案中删除不再使用的方案'; return; }
                const preset = { id: crypto.randomUUID(), name: title, filters: filterSnapshot(), boardRulesVersion: 1 };
                presets.push(preset); activePresetId = preset.id;
            }
            persistPresets(); refreshPresetControls(); modal.close();
        });
    }
    function managePresets() {
        const modal = dialog('管理筛选方案');
        const list = el('div'); modal.box.append(list);
        const render = () => {
            list.replaceChildren(el('p', { class: 's98-help' }, '“更新为当前筛选”会用当前的筛选规则替换该方案；删除方案不会改变正在使用的筛选条件。'));
            if (!presets.length) list.append(el('p', {}, '暂无收藏的筛选方案'));
            for (const preset of presets) {
                const row = el('div', { class: 's98-row s98-preset-entry' });
                row.append(el('strong', {}, preset.name), button('应用', () => { modal.close(); applyPreset(preset); }),
                    button('更新为当前筛选', () => {
                        preset.filters = filterSnapshot(); preset.boardRulesVersion = 1; activePresetId = preset.id;
                        persistPresets(); refreshPresetControls(); render();
                    }), button('重命名', () => savePresetDialog(preset)), button('删除', () => {
                        const confirmation = el('div', { class: 's98-row' });
                        confirmation.append(el('span', {}, `删除“${preset.name}”？`), button('确认删除', () => {
                            presets = presets.filter(p => p.id !== preset.id);
                            if (activePresetId === preset.id) activePresetId = '';
                            persistPresets(); refreshPresetControls(); render();
                        }), button('取消', () => confirmation.remove()));
                        if (!row.querySelector('.s98-delete-confirm')) { confirmation.classList.add('s98-delete-confirm'); row.append(confirmation); }
                    }));
                list.append(row);
            }
        };
        render();
    }
    function el(tag, attrs = {}, text) {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs)) {
            if (key === 'class') node.className = value;
            else node.setAttribute(key, value);
        }
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function button(text, fn, attrs = {}) {
        const node = el('button', { type: 'button', ...attrs }, text);
        node.addEventListener('click', fn);
        return node;
    }
    const safeURL = (raw, base = location.href) => {
        try { const url = new URL(raw, base); return /^https?:$/.test(url.protocol) ? url.href : null; }
        catch { return null; }
    };
    const searchURL = (raw, base = location.href) => {
        const href = raw && safeURL(raw, base);
        if (!href) return null;
        const url = new URL(href);
        return url.origin === location.origin && /\/search\.php$/.test(url.pathname) ? url.href : null;
    };
    function request(url, options = {}) {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'GET', url, timeout: 15000, ...options,
                onload(response) {
                    if (response.status < 200 || response.status >= 300) {
                        reject(Object.assign(new Error(response.status === 522 ? '原站连接超时（HTTP 522）' : `请求失败（HTTP ${response.status}）`), {
                            status: response.status, retryable: response.status === 429 || response.status === 408 || response.status >= 500,
                            retryDelayMs: retryAfterMs(response.responseHeaders),
                        }));
                    } else resolve(response);
                },
                onerror: () => reject(Object.assign(new Error('网络请求失败'), { retryable: true })),
                ontimeout: () => reject(Object.assign(new Error('请求超时，未收到原站响应（不能据此确定是限频）'), { retryable: true })),
                onabort: () => reject(new Error('请求已取消')),
            });
        });
    }
    function retryAfterMs(headers = '') {
        const value = String(headers).match(/^retry-after:\s*(.+)$/im)?.[1]?.trim();
        if (!value) return 0;
        const wait = /^\d+(?:\.\d+)?$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
        return Number.isFinite(wait) ? Math.max(0, wait) : 0;
    }
    function searchResponseError(doc) {
        const message = (doc.querySelector('#messagetext, .alert_error, .alert_info, #cf-error-details')?.textContent || doc.body?.textContent || '').trim().replace(/\s+/g, ' ');
        if (/connection timed out|error (?:code[:：]?\s*)?522/i.test(message)) return Object.assign(new Error('原站连接超时（522）'), { retryable: true });
        if (/验证码|安全验证|人机验证|checking your browser|just a moment|captcha/i.test(message)) return new Error('原站需要验证，请打开原站失败页处理后重试');
        if (/尚未登录|未登录|请.{0,6}登录|log ?in/i.test(message) || doc.querySelector('input[type=password]')) return new Error('原站需要登录，请打开原站失败页确认');
        if (/搜索.{0,12}(?:过期|失效|不存在)/.test(message)) return new Error('原站搜索已过期，请重新搜索');
        if (/频繁|频率|间隔|过快|稍后再|too many|rate.?limit|try again.{0,12}later/i.test(message)) {
            let wait = 0;
            for (const match of message.matchAll(/(\d+(?:\.\d+)?)\s*(秒|分钟|小时|seconds?|minutes?|hours?)/gi)) {
                const unit = match[2].toLowerCase();
                wait = Math.max(wait, Number(match[1]) * (/小时|hour/.test(unit) ? 3600000 : /分钟|minute/.test(unit) ? 60000 : 1000));
            }
            return Object.assign(new Error(`原站限制访问频率：${message.slice(0, 160)}`), { retryable: true, retryDelayMs: wait });
        }
        // 无法识别的临时页面仅允许至多2次重试，并由已有30秒起的指数冷却限制请求频率。
        return Object.assign(new Error(message.slice(0, 160) || '返回页面没有可识别的搜索结果，请打开原站失败页确认'), { retryable: true });
    }
    const parse = html => new DOMParser().parseFromString(html, 'text/html');
    const resultRoot = doc => doc.querySelector('#threadlist, .slst');
    const titleLink = item => item.querySelector('h3 a[href], .xs3 a[href], a[href*="mod=viewthread"], a[href*="thread-"]');
    const resultItems = root => [...root.querySelectorAll('li')].filter(item => titleLink(item));
    // 仅在原生分页明确给出末页/数字页时安全推导下一页；绝不根据结果总数猜测。
    let knownLastSearchPage = 0;
    function nextLink(doc, base) {
        const source = searchURL(base);
        if (!source) return null;
        const currentPageNumber = Number(new URL(source).searchParams.get('page') || 1);
        if (!Number.isSafeInteger(currentPageNumber) || currentPageNumber < 1) return null;
        let directNext = null;
        for (const anchor of doc.querySelectorAll('.pg a[href], .pages a[href]')) {
            const href = searchURL(anchor.getAttribute('href'), base);
            if (!href || !sameSearchSessionURL(href, source)) continue;
            const number = Number(new URL(href).searchParams.get('page'));
            if (!Number.isSafeInteger(number) || number < 1 || number > 100000) continue;
            if (number > knownLastSearchPage) knownLastSearchPage = number;
            if (number === currentPageNumber + 1) directNext = href;
        }
        for (const a of doc.querySelectorAll('.pg a.nxt, .pages a.next, a.nxt, a.next')) {
            const href = searchURL(a.getAttribute('href'), base);
            if (href && sameSearchSessionURL(href, base)) return href;
        }
        if (directNext) return directNext;
        if (knownLastSearchPage <= currentPageNumber) return null;
        const next = new URL(source); next.searchParams.set('page', String(currentPageNumber + 1));
        return searchURL(next.href, source);
    }
    function parseSearchDocument(responseText) {
        const doc = parse(responseText);
        if (resultRoot(doc)) return doc;
        const source = String(responseText || '');
        const cdata = /^\s*<\?xml\b[\s\S]*?<!\[CDATA\[([\s\S]*?)\]\]>/i.exec(source);
        if (!cdata || cdata[1].length > 1000000) return doc;
        const parsed = parse('<div id="threadlist">' + cdata[1] + '</div>');
        return resultItems(resultRoot(parsed)).length ? parsed : doc;
    }
    const BOARD_STORE = `_98enhanced_board_catalog_v1:${location.origin}`;
    const BOARD_CACHE_AGE = 24 * 60 * 60 * 1000;
    function cleanBoards(value) {
        if (!Array.isArray(value)) return [];
        const seen = new Set();
        return value.filter(board => {
            if (!board || !boardIDs([board.id]).length || typeof board.name !== 'string' || !board.name.trim() || seen.has(board.id)) return false;
            seen.add(board.id); return true;
        }).slice(0, 1000).map(board => ({ id: board.id, name: board.name.trim().slice(0, 100), group: typeof board.group === 'string' && board.group.trim() ? board.group.trim().slice(0, 100) : '其他板块' }));
    }
    function readBoardCatalog() {
        const saved = GM_getValue(BOARD_STORE, {}) || {};
        const boards = cleanBoards(saved.boards);
        return { boards, complete: saved.complete === true && boards.length > 0, updatedAt: Number.isFinite(saved.updatedAt) ? saved.updatedAt : 0 };
    }
    let boardCatalog = readBoardCatalog(), catalogLoading = false, catalogError = '', catalogRequest = null;
    let boardQuickHost, boardQuickMessage = '', settingsBoardView = null;
    const boardName = id => boardCatalog.boards.find(board => board.id === id)?.name || `板块 #${id}`;
    function boardFromLink(link, base = location.href) {
        const href = safeURL(link.getAttribute('href'), base);
        if (!href) return null;
        const url = new URL(href);
        if (url.origin !== location.origin) return null;
        const id = /\/forum\.php$/.test(url.pathname) && url.searchParams.get('mod') === 'forumdisplay'
            ? url.searchParams.get('fid') : url.pathname.match(/\/forum-([1-9]\d*)-\d+\.html$/)?.[1];
        if (!boardIDs([id]).length) return null;
        const name = (link.textContent || '').trim();
        return name ? { id, name: name.slice(0, 100), group: '搜索结果中的板块' } : null;
    }
    function resultBoard(item, base) {
        // 兼容板块链接单独放在 .xi1 信息行中的模板；.xg1 也可能仅包含回复/查看数。
        // 标题或摘要里的板块链接只是内容引用，不代表所属板块。
        const summary = summaryNode(item);
        for (const link of item.querySelectorAll('.xg1 a[href], a.xi1[href], .xi1 a[href]')) {
            if (link.closest('h3, .xs3, .searchsummary, .s98') || summary?.contains(link)) continue;
            const board = boardFromLink(link, base);
            if (board) return board;
        }
        return null;
    }
    function mergeDiscoveredBoards(boards) {
        const merged = new Map(boardCatalog.boards.map(board => [board.id, board]));
        let changed = false;
        for (const board of boards) if (board && !merged.has(board.id) && merged.size < 1000) { merged.set(board.id, board); changed = true; }
        if (changed) {
            boardCatalog.boards = [...merged.values()]; GM_setValue(BOARD_STORE, boardCatalog);
        }
        return changed;
    }
    function migrateBoardWords(value) {
        const draft = validate(value);
        for (const [candidates, selected, quick, active] of [['includes', 'included', 'quickIncludeBoards', 'includedBoards'], ['excludes', 'excluded', 'quickExcludeBoards', 'excludedBoards']]) {
            const activeBoardWords = draft[selected].filter(word => boardCatalog.boards.filter(board => normalize(board.name) === normalize(word)).length === 1);
            const keepMixedRule = candidates === 'includes' && ((draft.includeMode === 'any' && activeBoardWords.length && activeBoardWords.length < draft[selected].length) || (draft.includeMode === 'all' && activeBoardWords.length > 1));
            for (const word of [...draft[candidates]]) {
                if (keepMixedRule && draft[selected].includes(word)) continue;
                const boards = boardCatalog.boards.filter(board => normalize(board.name) === normalize(word));
                if (boards.length !== 1) continue;
                const id = boards[0].id;
                draft[quick] = boardIDs([...draft[quick], id]);
                if (draft[selected].includes(word)) draft[active] = boardIDs([...draft[active], id]);
                draft[candidates] = draft[candidates].filter(item => item !== word);
                draft[selected] = draft[selected].filter(item => item !== word);
            }
        }
        return draft;
    }
    function migrateBoardKeywords() {
        if (!boardCatalog.complete) return false;
        let changed = false;
        if (!settings.boardKeywordsMigrated) {
            settings = migrateBoardWords(settings); settings.boardKeywordsMigrated = true; persist(); changed = true;
        }
        const previous = JSON.stringify(presets);
        presets = presets.map(preset => preset.boardRulesVersion === 1 ? preset : ({ ...preset, boardRulesVersion: 1, filters: filterSnapshot(migrateBoardWords(preset.filters)) }));
        if (JSON.stringify(presets) !== previous) { persistPresets(); changed = true; }
        return changed;
    }
    function readIndexBoards(doc, base) {
        const roots = [...doc.querySelectorAll('.fl, #forumlist, .forumlist')];
        if (!roots.length) {
            const fallback = doc.querySelector('[id^="category_"]')?.parentElement;
            if (fallback) roots.push(fallback); else throw searchResponseError(doc);
        }
        const boards = [];
        for (const link of new Set(roots.flatMap(root => [...root.querySelectorAll('a[href]')]))) {
            const board = boardFromLink(link, base);
            if (!board) continue;
            const category = link.closest('[id^="category_"]') || link.closest('.bm');
            const heading = category?.querySelector('.bm_h h2, .bm_h h3') || category?.parentElement?.querySelector('.bm_h h2, .bm_h h3');
            board.group = heading?.textContent?.trim().slice(0, 100) || '其他板块';
            boards.push(board);
        }
        const cleaned = cleanBoards(boards);
        if (!cleaned.length) throw new Error('目录没有返回可识别的板块，已保留本地列表');
        return cleaned;
    }
    function refreshBoardViews() {
        renderBoardQuickFilters();
        if (settingsBoardView?.root.isConnected) settingsBoardView.render(); else settingsBoardView = null;
    }
    function refreshBoardCatalog() {
        if (catalogRequest) return catalogRequest;
        catalogLoading = true; catalogError = ''; refreshBoardViews();
        catalogRequest = (async () => {
            try {
                const response = await request(`${location.origin}/forum.php?mod=index`, { overrideMimeType: `text/html; charset=${document.characterSet || 'UTF-8'}` });
                const base = safeURL(response.finalUrl || `${location.origin}/forum.php`);
                if (!base || new URL(base).origin !== location.origin) throw new Error('目录跳转到了其他站点，请在当前站点重新打开后刷新列表');
                const boards = readIndexBoards(parse(response.responseText), base);
                const known = new Set(boards.map(board => board.id));
                // 保留已收藏或当前命中的缓存板块，避免刷新列表丢失用户快捷项。
                const kept = new Set([...settings.quickIncludeBoards, ...settings.quickExcludeBoards, ...settings.includedBoards, ...settings.excludedBoards]);
                boardCatalog = { boards: [...boards, ...boardCatalog.boards.filter(board => kept.has(board.id) && !known.has(board.id))].slice(0, 1000), complete: true, updatedAt: Date.now() };
                GM_setValue(BOARD_STORE, boardCatalog);
                if (migrateBoardKeywords()) { rebuildToolbar(); applyFilters(); }
            } catch (error) { catalogError = error.message; }
            finally { catalogLoading = false; catalogRequest = null; refreshBoardViews(); }
        })();
        return catalogRequest;
    }
    function threadKey(href) {
        const u = new URL(href);
        const tid = u.searchParams.get('tid') || u.pathname.match(/thread-(\d+)-/)?.[1];
        return tid ? `tid:${tid}` : u.href;
    }
    const READ_MODE_STORE = '_98enhanced_read_mark_mode_v1';
    const READ_TOPICS_STORE = '_98enhanced_read_topics_v1';
    const SEARCH_PENDING_STORE = '_98enhanced_search_pending_v1';
    const SEARCH_PENDING_SESSION_KEY = 's98-search-pending-v1';
    const SEARCH_RESTORE_STORE = '_98enhanced_search_restore_v1';
    const SEARCH_RESTORE_SESSION_KEY = 's98-search-restore-v1';
    const SEARCH_DB_NAME = 's98-search-enhanced-local-v1';
    const SEARCH_HISTORY_LIMIT = 20;
    const READ_MARK_MODES = new Set(['none', 'hide', 'strike', 'highlight']);
    let searchDBPromise = null;
    let searchKeyword = '', searchSessionKey = '', searchStartURL = '';
    let sessionInitializing = false, sessionRestoring = false, sessionHasUserActivity = false;
    let sessionReplaceCache = false, sessionSaveTimer = null, sessionSaveChain = Promise.resolve();
    let persistedRecordKeys = new Set(), searchSessionError = '';
    let searchSessionInitPromise = Promise.resolve();
    let searchSessionGeneration = '', searchSessionCreatedAt = 0;

    function readReadMarkMode() {
        try {
            const saved = GM_getValue(READ_MODE_STORE, 'none');
            return READ_MARK_MODES.has(saved) ? saved : 'none';
        } catch { return 'none'; }
    }
    function readVisitedTopics() {
        let saved = {};
        try { saved = GM_getValue(READ_TOPICS_STORE, {}); } catch { return new Map(); }
        const rows = Array.isArray(saved) ? saved : Array.isArray(saved?.items) ? saved.items : [];
        return new Map(rows.filter(row => row && typeof row.key === 'string' && row.key && Number.isFinite(row.at) && row.at >= 0)
            .sort((a, b) => a.at - b.at).slice(-5000).map(row => [row.key, row.at]));
    }
    let readMarkMode = readReadMarkMode();
    let visitedTopics = readVisitedTopics();
    let readMarkRevision = 0;
    function persistVisitedTopics() {
        const items = [...visitedTopics.entries()].map(([key, at]) => ({ key, at })).sort((a, b) => a.at - b.at).slice(-5000);
        visitedTopics = new Map(items.map(row => [row.key, row.at]));
        try { GM_setValue(READ_TOPICS_STORE, { version: 1, items }); } catch { /* 标记存储故障不能影响主题导航。 */ }
    }
    function applyReadMark(record) {
        if (!record?.item) return;
        const visited = visitedTopics.has(record.key);
        record.item.classList.toggle('s98-read-strike', visited && readMarkMode === 'strike');
        record.item.classList.toggle('s98-read-highlight', visited && readMarkMode === 'highlight');
    }
    function setReadMarkMode(mode) {
        if (!READ_MARK_MODES.has(mode) || mode === readMarkMode) return;
        readMarkMode = mode;
        try { GM_setValue(READ_MODE_STORE, mode); } catch { /* 当前页面仍应用新选择。 */ }
        readMarkRevision++;
        for (const record of mounted) applyReadMark(record);
        applyFilters();
    }
    function markTopicVisited(key) {
        if (typeof key !== 'string' || !key) return;
        visitedTopics.set(key, Date.now());
        persistVisitedTopics();
        readMarkRevision++;
        for (const record of records.values()) if (record.key === key) applyReadMark(record);
        // 先同步发起进度保存；GM 标记本身也已同步写入，可承受当前标签随即导航。
        noteSearchSessionActivity(true);
        // 隐藏模式延迟到点击默认导航之后再重新过滤，避免先移除链接而阻断打开主题。
        setTimeout(() => {
            if (readMarkMode === 'hide' && searchRoot) applyFilters();
            noteSearchSessionActivity(true);
        }, 0);
    }
    function searchKeyFor(keyword) {
        return normalize(String(keyword || '')).trim().replace(/\s+/g, ' ').slice(0, 200);
    }
    function makeSearchStartURL(raw) {
        try {
            const url = new URL(raw, location.href);
            url.searchParams.set('page', '1');
            url.hash = '';
            return url.href;
        } catch { return ''; }
    }
    function sameSearchSessionURL(left, right) {
        try {
            const a = new URL(left, location.href), b = new URL(right, location.href);
            if (a.origin !== b.origin || a.pathname !== b.pathname) return false;
            const aid = a.searchParams.get('searchid'), bid = b.searchParams.get('searchid');
            if (aid || bid) return !!aid && aid === bid;
            const entries = url => [...url.searchParams.entries()].filter(([key]) => key !== 'page')
                .sort(([ak, av], [bk, bv]) => ak.localeCompare(bk) || av.localeCompare(bv));
            return JSON.stringify(entries(a)) === JSON.stringify(entries(b));
        } catch { return false; }
    }
    function extractSearchKeywordFromURL() {
        try {
            const url = new URL(location.href);
            for (const name of ['kw', 'srchtxt', 'keyword', 'q', 'searchword']) {
                const value = url.searchParams.get(name)?.trim();
                if (value) return value.slice(0, 200);
            }
        } catch { /* 后续尝试读取搜索表单。 */ }
        const input = document.querySelector('input[name="srchtxt"]');
        return typeof input?.value === 'string' ? input.value.trim().slice(0, 200) : '';
    }
    function preciseTimestamp() {
        const perf = window.performance;
        const value = Number.isFinite(perf?.timeOrigin) && typeof perf?.now === 'function' ? perf.timeOrigin + perf.now() : Date.now();
        return Number.isFinite(value) ? value : Date.now();
    }
    function createSearchSessionGeneration(at = Date.now()) {
        return String(Math.max(0, Math.floor(at))).padStart(16, '0') + '-' + Math.random().toString(36).slice(2, 10);
    }
    function rememberPendingSearch(keyword, options = {}) {
        const value = String(keyword || '').trim().slice(0, 200);
        if (!value) return;
        const at = Date.now();
        const createdAt = Number.isFinite(options.createdAt) ? options.createdAt : preciseTimestamp();
        const pending = {
            keyword: value, at, createdAt,
            generation: typeof options.generation === 'string' && options.generation ? options.generation : createSearchSessionGeneration(createdAt),
            targetURL: typeof options.targetURL === 'string' ? options.targetURL : '',
            forceNew: options.forceNew !== false,
            filters: options.filters && typeof options.filters === 'object' ? clone(options.filters) : filterSnapshot(),
        };
        try { sessionStorage.setItem(SEARCH_PENDING_SESSION_KEY, JSON.stringify(pending)); } catch { /* 由 GM 存储作为新标签页的补充。 */ }
        try { GM_setValue(SEARCH_PENDING_STORE, pending); } catch { /* 搜索本身不能被历史记录故障阻断。 */ }
    }
    function clearPendingSearch(pending) {
        try {
            const saved = JSON.parse(sessionStorage.getItem(SEARCH_PENDING_SESSION_KEY) || 'null');
            if (!pending || saved?.at === pending.at) sessionStorage.removeItem(SEARCH_PENDING_SESSION_KEY);
        } catch { /* sessionStorage 可能不可用。 */ }
        try {
            const saved = GM_getValue(SEARCH_PENDING_STORE, null);
            if (!pending || saved?.at === pending.at) GM_setValue(SEARCH_PENDING_STORE, null);
        } catch { /* 不影响搜索。 */ }
    }
    function consumePendingSearch(currentURL) {
        const valid = value => value && typeof value.keyword === 'string' && value.keyword.trim()
            && Number.isFinite(value.at) && Date.now() - value.at >= 0 && Date.now() - value.at < 10 * 60 * 1000;
        const matches = value => valid(value) && (!value.targetURL || sameSearchSessionURL(value.targetURL, currentURL));
        let local = null;
        try { local = JSON.parse(sessionStorage.getItem(SEARCH_PENDING_SESSION_KEY) || 'null'); } catch { /* 使用 GM 备用记录。 */ }
        if (matches(local)) { clearPendingSearch(local); return local; }
        let shared = null;
        try { shared = GM_getValue(SEARCH_PENDING_STORE, null); } catch { /* 无法读取时按普通搜索处理。 */ }
        if (matches(shared) && (shared.targetURL || (resultRoot(document) && new URL(currentURL).searchParams.has('searchid')))) {
            clearPendingSearch(shared); return shared;
        }
        return null;
    }
    function readPendingRestore() {
        let local = null, shared = null;
        try { local = JSON.parse(sessionStorage.getItem(SEARCH_RESTORE_SESSION_KEY) || 'null'); } catch { /* 使用 GM 备用记录。 */ }
        try { shared = GM_getValue(SEARCH_RESTORE_STORE, null); } catch { /* 仅 sessionStorage 可用时仍可恢复。 */ }
        const valid = saved => saved && typeof saved.key === 'string' && saved.key
            && typeof saved.keyword === 'string' && typeof saved.initialURL === 'string'
            && Number.isFinite(saved.at) && Date.now() - saved.at >= 0 && Date.now() - saved.at <= 30 * 60 * 1000;
        const saved = valid(local) ? local : valid(shared) ? shared : null;
        if (!saved) {
            const expired = [local, shared].some(value => value && Number.isFinite(value.at)
                && (Date.now() - value.at < 0 || Date.now() - value.at > 30 * 60 * 1000));
            if (expired) clearPendingRestore();
            return null;
        }
        return saved;
    }
    function clearPendingRestore() {
        try { sessionStorage.removeItem(SEARCH_RESTORE_SESSION_KEY); } catch { /* sessionStorage 可能不可用。 */ }
        try { GM_setValue(SEARCH_RESTORE_STORE, null); } catch { /* 恢复完成不影响当前页面。 */ }
    }
    function openSearchDB() {
        if (!window.indexedDB) return Promise.reject(new Error('浏览器未提供 IndexedDB 本地存储'));
        if (!searchDBPromise) searchDBPromise = new Promise((resolve, reject) => {
            let request;
            try { request = window.indexedDB.open(SEARCH_DB_NAME, 1); }
            catch (error) { reject(error); return; }
            request.onupgradeneeded = () => {
                const db = request.result;
                if (!db.objectStoreNames.contains('sessions')) db.createObjectStore('sessions', { keyPath: 'key' });
                if (!db.objectStoreNames.contains('records')) {
                    const store = db.createObjectStore('records', { keyPath: 'id' });
                    store.createIndex('sessionKey', 'sessionKey', { unique: false });
                }
            };
            request.onsuccess = () => {
                const db = request.result;
                db.onversionchange = () => { db.close(); searchDBPromise = null; };
                resolve(db);
            };
            request.onerror = () => { searchDBPromise = null; reject(request.error || new Error('无法打开本地搜索数据库')); };
            request.onblocked = () => { searchDBPromise = null; reject(new Error('本地搜索数据库正被其他标签页占用，请稍后重试')); };
        });
        return searchDBPromise;
    }
    function readSearchDB(storeName, makeRequest) {
        return openSearchDB().then(db => new Promise((resolve, reject) => {
            let result;
            let tx;
            try {
                tx = db.transaction(storeName, 'readonly');
                const request = makeRequest(tx.objectStore(storeName));
                request.onsuccess = () => { result = request.result; };
                request.onerror = () => reject(request.error || tx.error || new Error('读取本地搜索记录失败'));
                tx.oncomplete = () => resolve(result);
                tx.onerror = () => reject(tx.error || new Error('读取本地搜索记录失败'));
                tx.onabort = () => reject(tx.error || new Error('读取本地搜索记录已中止'));
            } catch (error) { reject(error); }
        }));
    }
    function getSearchSession(key) {
        return readSearchDB('sessions', store => store.get(key)).then(value => value || null);
    }
    function listSearchSessions() {
        return readSearchDB('sessions', store => store.getAll()).then(rows => (Array.isArray(rows) ? rows : [])
            .filter(row => row && typeof row.key === 'string' && typeof row.keyword === 'string')
            .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, SEARCH_HISTORY_LIMIT));
    }
    function getSearchRecords(key) {
        return readSearchDB('records', store => store.index('sessionKey').getAll(key)).then(rows => (Array.isArray(rows) ? rows : [])
            .sort((a, b) => (a.order || 0) - (b.order || 0)));
    }
    function trimSearchHistory(tx, currentKey) {
        const sessions = tx.objectStore('sessions'), storedRecords = tx.objectStore('records');
        const request = sessions.getAll();
        request.onsuccess = () => {
            const stale = request.result.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(SEARCH_HISTORY_LIMIT);
            for (const row of stale) {
                if (row.key === currentKey) continue;
                sessions.delete(row.key);
                const cursorRequest = storedRecords.index('sessionKey').openKeyCursor(window.IDBKeyRange.only(row.key));
                cursorRequest.onsuccess = () => {
                    const cursor = cursorRequest.result;
                    if (cursor) { storedRecords.delete(cursor.primaryKey); cursor.continue(); }
                };
            }
        };
    }
    function writeSearchSnapshot(snapshot, rows) {
        return openSearchDB().then(db => new Promise((resolve, reject) => {
            let tx, skipped = false;
            try {
                tx = db.transaction(['sessions', 'records'], 'readwrite');
                const sessions = tx.objectStore('sessions'), storedRecords = tx.objectStore('records');
                const existingRequest = sessions.get(snapshot.key);
                existingRequest.onsuccess = () => {
                    const existing = existingRequest.result;
                    // 同关键词被更新搜索覆盖后，旧标签页不能再把旧进度写回来。
                    if (existing && existing.generation && snapshot.generation && existing.generation !== snapshot.generation) { skipped = true; return; }
                    if (existing && Number.isFinite(existing.createdAt) && Number.isFinite(snapshot.createdAt) && existing.createdAt > snapshot.createdAt) { skipped = true; return; }
                    sessions.put(snapshot);
                    for (const row of rows) storedRecords.put(row);
                    trimSearchHistory(tx, snapshot.key);
                };
                existingRequest.onerror = () => reject(existingRequest.error || tx.error || new Error('检查搜索会话版本失败'));
                tx.oncomplete = () => resolve(!skipped);
                tx.onerror = () => reject(tx.error || new Error('保存搜索进度失败'));
                tx.onabort = () => reject(tx.error || new Error('保存搜索进度已中止'));
            } catch (error) { reject(error); }
        }));
    }
    function replaceSearchSnapshot(snapshot, rows) {
        return openSearchDB().then(db => new Promise((resolve, reject) => {
            let tx, skipped = false;
            try {
                tx = db.transaction(['sessions', 'records'], 'readwrite');
                const sessions = tx.objectStore('sessions'), storedRecords = tx.objectStore('records');
                const existingRequest = sessions.get(snapshot.key);
                existingRequest.onsuccess = () => {
                    const existing = existingRequest.result;
                    if (existing && Number.isFinite(existing.createdAt) && Number.isFinite(snapshot.createdAt)) {
                        if (existing.createdAt > snapshot.createdAt) { skipped = true; return; }
                        // 时间戳相同但代次不同无法可靠判定新旧；保留现有会话，避免随机令牌排序导致旧标签覆盖。
                        if (existing.createdAt === snapshot.createdAt && existing.generation && snapshot.generation
                            && existing.generation !== snapshot.generation) { skipped = true; return; }
                    }
                    const cursorRequest = storedRecords.index('sessionKey').openKeyCursor(window.IDBKeyRange.only(snapshot.key));
                    cursorRequest.onsuccess = () => {
                        const cursor = cursorRequest.result;
                        if (cursor) { storedRecords.delete(cursor.primaryKey); cursor.continue(); return; }
                        sessions.put(snapshot);
                        for (const row of rows) storedRecords.put(row);
                        trimSearchHistory(tx, snapshot.key);
                    };
                    cursorRequest.onerror = () => reject(cursorRequest.error || tx.error || new Error('替换旧搜索缓存失败'));
                };
                existingRequest.onerror = () => reject(existingRequest.error || tx.error || new Error('检查搜索会话版本失败'));
                tx.oncomplete = () => resolve(!skipped);
                tx.onerror = () => reject(tx.error || new Error('保存新搜索缓存失败'));
                tx.onabort = () => reject(tx.error || new Error('保存新搜索缓存已中止'));
            } catch (error) { reject(error); }
        }));
    }
    function visibleRecordKey() {
        for (const record of mounted) {
            const rect = record.item?.getBoundingClientRect();
            if (rect && rect.bottom > 0 && rect.top < innerHeight) return record.key;
        }
        return '';
    }
    function searchSessionSnapshot() {
        return {
            key: searchSessionKey, keyword: searchKeyword, generation: searchSessionGeneration,
            createdAt: searchSessionCreatedAt || Date.now(), updatedAt: Date.now(), initialURL: searchStartURL,
            currentPage, resultPage, nextURL, loadedPages: [...loadedPages], filters: filterSnapshot(),
            mergePages: settings.mergePages, resultsPerPage: settings.resultsPerPage,
            scannedCount, duplicatesCount, sourceTotal,
            scrollY: Math.max(0, Number(window.scrollY) || 0), anchorKey: visibleRecordKey(), recordCount: allRecords.length,
        };
    }
    function persistSearchSession() {
        if (!searchSessionKey || !searchKeyword || sessionInitializing || sessionRestoring || !sessionHasUserActivity) return Promise.resolve();
        const snapshot = searchSessionSnapshot();
        const replaceCache = sessionReplaceCache;
        const selectedRecords = replaceCache ? allRecords : allRecords.filter(record => !persistedRecordKeys.has(record.key));
        const rows = selectedRecords.map((record, index) => ({
            id: searchSessionKey + '::' + record.key, sessionKey: searchSessionKey, key: record.key,
            order: Number.isFinite(record.order) ? record.order : index, html: record.html, url: record.url,
            boardId: record.boardId || '', title: record.title || '', text: record.text || '',
        }));
        sessionSaveChain = sessionSaveChain.catch(() => {}).then(() => replaceCache
            ? replaceSearchSnapshot(snapshot, rows) : writeSearchSnapshot(snapshot, rows))
            .then(saved => {
                if (saved === false) {
                    sessionReplaceCache = false;
                    sessionHasUserActivity = false;
                    searchSessionError = '该关键词已有更新的搜索会话，已忽略旧标签页的保存';
                    return;
                }
                for (const row of rows) persistedRecordKeys.add(row.key);
                if (replaceCache) sessionReplaceCache = false;
                searchSessionError = '';
            }).catch(error => { searchSessionError = error?.message || '本地保存失败'; });
        return sessionSaveChain;
    }
    function scheduleSearchSessionSave(immediate = false) {
        if (!searchSessionKey || !searchKeyword || sessionInitializing || sessionRestoring || !sessionHasUserActivity) return;
        clearTimeout(sessionSaveTimer);
        if (immediate) { void persistSearchSession(); return; }
        sessionSaveTimer = setTimeout(() => { void persistSearchSession(); }, 350);
    }
    function noteSearchSessionActivity(immediate = false) {
        if (!searchSessionKey || sessionInitializing || sessionRestoring) return;
        sessionHasUserActivity = true;
        scheduleSearchSessionSave(immediate);
    }
    function replaceRecordsFromCache(cached) {
        for (const record of [...mounted]) unmountRecord(record);
        records.clear(); allRecords.length = 0; matchingRecords = []; matchCursor = 0; matchSignature = '';
        for (const row of cached) {
            if (!row || typeof row.key !== 'string' || typeof row.html !== 'string' || typeof row.url !== 'string') continue;
            const record = {
                key: row.key, html: row.html, url: row.url, boardId: row.boardId || '',
                title: row.title || '', text: row.text || '', order: Number.isFinite(row.order) ? row.order : allRecords.length,
                item: null, nodeVersion: 0,
            };
            records.set(record.key, record); allRecords.push(record);
        }
        allRecords.sort((a, b) => a.order - b.order);
    }
    async function restoreSearchSession(session) {
        if (!session || typeof session.key !== 'string') throw new Error('搜索历史记录无效');
        const cached = await getSearchRecords(session.key);
        if (!cached.length) throw new Error('没有找到可恢复的主题缓存，请选择重新开始搜索');
        sessionRestoring = true; sessionInitializing = true;
        replaceRecordsFromCache(cached);
        scannedCount = Number.isFinite(session.scannedCount) ? Math.max(cached.length, session.scannedCount) : cached.length;
        duplicatesCount = Number.isFinite(session.duplicatesCount) ? session.duplicatesCount : 0;
        sourceTotal = Number.isFinite(session.sourceTotal) ? session.sourceTotal : sourceTotal;
        persistedRecordKeys = new Set(cached.map(row => row.key));
        searchKeyword = session.keyword; searchSessionKey = session.key; searchStartURL = session.initialURL;
        searchSessionGeneration = session.generation || searchSessionGeneration || createSearchSessionGeneration(session.createdAt || session.updatedAt || Date.now());
        searchSessionCreatedAt = Number.isFinite(session.createdAt) ? session.createdAt : (Number.isFinite(session.updatedAt) ? session.updatedAt : Date.now());
        settings = validate({
            ...settings, ...(session.filters || {}),
            mergePages: typeof session.mergePages === 'boolean' ? session.mergePages : settings.mergePages,
            resultsPerPage: Number.isFinite(session.resultsPerPage) ? session.resultsPerPage : settings.resultsPerPage,
        });
        persist();
        resultPage = Math.max(1, Number.isFinite(session.resultPage) ? Math.floor(session.resultPage) : 1);
        currentPage = Math.max(1, Number.isFinite(session.currentPage) ? Math.floor(session.currentPage) : 1);
        nextURL = session.nextURL ? searchURL(session.nextURL, location.href) : null;
        loadedPages.clear();
        for (const url of Array.isArray(session.loadedPages) ? session.loadedPages : []) {
            const safe = searchURL(url, location.href); if (safe) loadedPages.add(safe);
        }
        loadedPages.add(location.href);
        sessionHasUserActivity = true; sessionRestoring = false; sessionInitializing = false;
        rebuildToolbar(); applyFilters();
        requestAnimationFrame(() => {
            const anchor = session.anchorKey && records.get(session.anchorKey);
            if (Number.isFinite(session.scrollY) && session.scrollY > 0) window.scrollTo(0, session.scrollY);
            else if (anchor?.item?.isConnected) anchor.item.scrollIntoView({ block: 'start' });
            scheduleSearchSessionSave(true);
        });
        clearPendingRestore();
    }
    async function initializeSearchSession({ restoreToken = null, pendingSearch = null } = {}) {
        if (!searchSessionKey) { sessionInitializing = false; sessionRestoring = false; return; }
        try {
            if (restoreToken) {
                const session = await getSearchSession(restoreToken.key);
                if (!session || !sameSearchSessionURL(session.initialURL, location.href)) throw new Error('当前页面与历史搜索不匹配');
                await restoreSearchSession(session);
                return;
            }
            const existing = await getSearchSession(searchSessionKey);
            const same = existing && sameSearchSessionURL(existing.initialURL, searchStartURL);
            if (pendingSearch?.forceNew || !same) {
                sessionReplaceCache = true; persistedRecordKeys = new Set();
                currentPage = 1; resultPage = 1; loadedPages.clear(); loadedPages.add(location.href);
                nextURL = nextLink(document, location.href);
                sessionHasUserActivity = true; sessionInitializing = false;
                applyFilters();
                await persistSearchSession();
                return;
            }
            searchSessionGeneration = existing.generation || searchSessionGeneration || createSearchSessionGeneration(existing.createdAt || existing.updatedAt || Date.now());
            searchSessionCreatedAt = Number.isFinite(existing.createdAt) ? existing.createdAt : (Number.isFinite(existing.updatedAt) ? existing.updatedAt : Date.now());
            const cached = await getSearchRecords(searchSessionKey);
            if (cached.length) {
                replaceRecordsFromCache(cached);
                scannedCount = Number.isFinite(existing.scannedCount) ? Math.max(cached.length, existing.scannedCount) : cached.length;
                duplicatesCount = Number.isFinite(existing.duplicatesCount) ? existing.duplicatesCount : 0;
                sourceTotal = Number.isFinite(existing.sourceTotal) ? existing.sourceTotal : sourceTotal;
                persistedRecordKeys = new Set(cached.map(row => row.key));
                currentPage = Math.max(1, Number.isFinite(existing.currentPage) ? existing.currentPage : 1);
                nextURL = existing.nextURL ? searchURL(existing.nextURL, location.href) : null;
                loadedPages.clear();
                for (const url of Array.isArray(existing.loadedPages) ? existing.loadedPages : []) {
                    const safe = searchURL(url, location.href); if (safe) loadedPages.add(safe);
                }
                loadedPages.add(location.href);
                // 普通重开从第一页展示；只有点击历史记录并选择“继续上次位置”才跳回上次页码。
                resultPage = 1;
            }
            sessionHasUserActivity = false; sessionInitializing = false; applyFilters();
        } catch (error) {
            searchSessionError = error?.message || '本地搜索历史初始化失败';
            sessionInitializing = false; sessionRestoring = false;
            if (restoreToken) {
                clearPendingRestore(); sessionHasUserActivity = false;
                if (toolbar?.isConnected) toolbar.append(el('p', { class: 's98-status s98-session-notice', role: 'status' }, '历史恢复失败：' + searchSessionError));
            } else if (searchSessionKey) {
                sessionReplaceCache = true; sessionHasUserActivity = true; scheduleSearchSessionSave(true);
            }
            applyFilters();
        }
    }
    function sanitizeImported(node, base) {
        node.querySelectorAll('script, style, iframe, object, embed, link, meta, base, form').forEach(x => x.remove());
        for (const child of [node, ...node.querySelectorAll('*')]) {
            for (const attr of [...child.attributes]) {
                if (/^on/i.test(attr.name) || ['srcdoc', 'srcset'].includes(attr.name)) child.removeAttribute(attr.name);
            }
            for (const attr of ['href', 'src']) {
                if (!child.hasAttribute(attr)) continue;
                const href = safeURL(child.getAttribute(attr), base);
                if (href) child.setAttribute(attr, href);
                else child.removeAttribute(attr);
            }
        }
        return node;
    }

    GM_addStyle(`
        .s98{--s98-border:#b8c4cd;--s98-bg:#fff;--s98-text:#22303b;color:var(--s98-text);font:14px/1.6 system-ui,"Microsoft YaHei",sans-serif;box-sizing:border-box;text-align:left}
        .s98 *{box-sizing:border-box}.s98 [hidden],.s98[hidden],.s98-hidden{display:none!important}
        .s98 button,.s98 select,.s98 input,.s98 textarea{font:inherit;color:inherit}
        .s98 button,.s98 select{border:1px solid var(--s98-border);background:#f6f8fa;border-radius:5px;padding:4px 9px;min-height:32px}
        .s98 button{cursor:pointer}.s98 button:hover{background:#eaf2fa}.s98 button:disabled{opacity:.6;cursor:wait}
        .s98 a{color:#1762a4}.s98 button:focus-visible,.s98 input:focus-visible,.s98 select:focus-visible,.s98 a:focus-visible{outline:2px solid #247cbb;outline-offset:2px}
        .s98-toolbar{background:var(--s98-bg);border:1px solid var(--s98-border);border-radius:7px;padding:10px;margin:12px 0;max-width:100%}
        .s98-toolbar-header{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-width:0}
        .s98 .s98-toolbar-toggle{background:#0969da;color:#fff;border:1px solid #0969da;border-radius:6px;min-height:44px;padding:9px 16px;font-size:15px;font-weight:700;box-shadow:0 2px 4px #0969da24}
        .s98 .s98-toolbar-toggle:hover{background:#0757b5;border-color:#0757b5}
        .s98 .s98-history-button,.s98 .s98-read-mark-button,.s98 .s98-hotword-settings-button{background:#2b73c7;color:#fff;border-color:#2b73c7}
        .s98 .s98-history-button:hover,.s98 .s98-read-mark-button:hover,.s98 .s98-hotword-settings-button:hover{background:#225fa7;border-color:#225fa7}
        .s98-filter-state{font-size:13px;padding:3px 9px;border-radius:4px;background:#edf4ff;color:#18569d;overflow-wrap:anywhere}
        .s98-filter-state.is-warning{background:#fff2d8;color:#805000}
        .s98-summary{margin-left:auto}.s98-toolbar-body{border-top:1px solid var(--s98-border);margin-top:10px;padding-top:6px}
        .s98-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:4px 0}.s98-row label{display:inline-flex;align-items:center;gap:4px;overflow-wrap:anywhere}
        .s98-keywords{display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0}.s98-keywords strong{min-width:32px}
        .s98-hotwords{background:var(--s98-bg);border:1px solid var(--s98-border);border-radius:7px;padding:10px;margin:12px 0;max-width:100%;min-width:0;clear:both}
        .s98-hotword-list{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;min-width:0}
        .s98 .s98-hotword{display:inline-flex;align-items:center;gap:7px;max-width:100%;min-width:0;text-align:left;padding:5px 9px}
        .s98-hotword-rank{color:#1762a4;font-size:12px;flex-shrink:0}.s98-hotword-word{min-width:0;overflow-wrap:anywhere;white-space:normal}
        .s98-status{font-size:13px;color:#4b5c69;overflow-wrap:anywhere}.s98-footer{padding:14px 4px;background:var(--s98-bg);border-top:1px solid var(--s98-border);margin:12px 0}
        .s98-merged-pagination .pg,.s98-merged-pagination .pages{display:none!important}
        .s98-preview-button{margin-right:8px;border:1px solid #b8c4cd;border-radius:5px;background:#f6f8fa;padding:4px 9px;min-height:32px;cursor:pointer}.s98-inline{border-left:3px solid #b5cfe5;padding:6px 10px;margin:8px 0}
        /* 仅解除本脚本处理的结果区宽度，避免影响导航、帖子和站点其他列表。 */
        .s98-results{width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;float:none!important;box-sizing:border-box}
        .s98-results .s98-result-list,.s98-results.s98-result-list{display:grid!important;grid-template-columns:repeat(var(--s98-columns,1),minmax(0,1fr));gap:16px;align-items:start;width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0!important;float:none!important;list-style:none}
        .s98-results .s98-result-list>.s98-result,.s98-results.s98-result-list>.s98-result{width:auto!important;max-width:none!important;min-width:0!important;height:auto!important;margin:0!important;padding:12px!important;float:none!important;clear:none!important;box-sizing:border-box;list-style:none;border:1px solid rgba(128,140,150,.35);border-radius:7px;overflow-wrap:anywhere}
        .s98-result-list>.s98-result>h3,.s98-result-list>.s98-result>p{width:auto!important;max-width:100%!important;min-width:0!important;box-sizing:border-box;white-space:normal!important;overflow-wrap:anywhere}
        .s98-result-list>.s98-result h3 a{white-space:normal!important;overflow-wrap:anywhere}
        .s98-result.s98-read-strike h3 a{text-decoration:line-through!important;opacity:.72}
        .s98-result.s98-read-highlight h3 a{background:#fff0a8!important;color:#654b00!important;border-radius:3px;padding:0 2px}
        .s98-history-list{max-height:60vh;overflow:auto}
        .s98-history-entry{align-items:flex-start;border-bottom:1px solid var(--s98-border);padding:7px 0}
        .s98 .s98-history-keyword{font-weight:700;max-width:55%;overflow-wrap:anywhere}
        .s98-history-entry .s98-status{flex:1;min-width:160px}
        .s98-read-mode-list{border:1px solid var(--s98-border);border-radius:6px;padding:10px;margin:12px 0}
        .s98-read-mode-option{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 9px;align-items:start;padding:9px 4px;border-bottom:1px solid #e0e5e9}
        .s98-read-mode-option:last-child{border-bottom:0}
        .s98-read-mode-option input{grid-row:span 2;margin-top:5px}
        .s98-read-mode-option strong,.s98-read-mode-option .s98-help{min-width:0}
        .s98-session-notice{background:#fff2d8;padding:8px;border-radius:5px}
        @media(max-width:520px){.s98-history-entry .s98-status{flex-basis:100%}.s98 .s98-history-keyword{max-width:100%}}

        .s98-result-list>.s98-result>.s98-inline{max-width:100%;min-width:0}
        .s98-thumbs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:start}
        .s98-thumbs button{padding:0;background:transparent;width:100%;min-width:0;max-width:100%;border:0}
        .s98-thumbs button:only-child{grid-column:1/-1}
        .s98-thumbs img{display:block;max-width:100%;width:100%;height:auto;max-height:var(--s98-preview-height,240px);object-fit:contain}
        .s98-overlay{position:fixed;inset:0;z-index:2147483600;background:#0009;display:flex;align-items:center;justify-content:center;padding:12px}
        .s98-dialog{background:var(--s98-bg);border:1px solid var(--s98-border);border-radius:8px;padding:16px;width:650px;max-width:100%;max-height:94vh;overflow:auto;box-shadow:0 12px 60px #0006}
        .s98-dialog h2{font:600 19px/1.5 system-ui;margin:0 0 12px}.s98-dialog textarea{display:block;width:100%;min-height:76px;border:1px solid var(--s98-border);border-radius:4px;padding:6px;resize:vertical}
        .s98-field{display:block;margin:14px 0}.s98-field>span,.s98-field>label{display:block;font-weight:600}.s98-help{font-size:12px;color:#526574;margin:4px 0 7px}
        .s98-group-heading{flex-basis:100%;min-width:0}.s98-group-heading .s98-help{margin-bottom:0}
        .s98-presets label{max-width:100%;min-width:0}.s98-presets select{max-width:min(260px,100%);min-width:0}
        .s98-preset-entry{padding:8px 0;border-bottom:1px solid #b8c4cd}.s98-preset-entry strong{max-width:100%;overflow-wrap:anywhere}
        .s98-field input[type=text]{width:100%;padding:6px;border:1px solid #b8c4cd;border-radius:4px}
        .s98-board-shortcuts{border-top:1px solid var(--s98-border);margin-top:8px;padding-top:6px}
        .s98-more-keywords{border-top:1px solid var(--s98-border);margin-top:8px;padding-top:6px}.s98-more-keywords>summary{cursor:pointer;font-weight:600}
        .s98-board-preferences{margin:12px 0;padding:10px;border:1px solid var(--s98-border);border-radius:5px;min-width:0}
        .s98-board-search{display:block;width:100%;min-width:0;padding:6px;margin:8px 0}
        .s98-board-options{max-height:320px;overflow:auto;margin-top:8px}.s98-board-options fieldset{border:1px solid var(--s98-border);padding:8px;margin:8px 0;min-width:0}
        .s98-board-options legend{font-weight:600;overflow-wrap:anywhere;max-width:100%}
        .s98-board-choice{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;margin:6px 0;overflow-wrap:anywhere}.s98-board-choice label{white-space:nowrap}
        .s98-viewer{width:1100px}.s98-image-stage{display:flex;align-items:center;justify-content:center;overflow:auto;height:65vh;background:#192027;border-radius:4px}
        .s98-image-stage img{max-width:100%;max-height:100%;object-fit:contain;transform-origin:center center}
        .s98-popup{position:fixed;z-index:2147483599;max-width:calc(100vw - 16px);background:#fff;border:1px solid #b8c4cd;border-radius:6px;padding:8px;box-shadow:0 4px 20px #0003;overflow-wrap:anywhere}
        .s98-popup .s98-status{max-width:300px}
        @media(max-width:520px){.s98-toolbar{padding:8px}.s98-dialog{padding:12px}.s98-overlay{padding:6px}.s98-image-stage{height:60vh}.s98-summary{flex-basis:100%;margin-left:0}}
    `);

    let closeDialog = null;
    function dialog(title, viewer = false) {
        closeDialog?.();
        const previousFocus = document.activeElement;
        const overlay = el('div', { class: 's98 s98-overlay' });
        const box = el('div', { class: `s98-dialog${viewer ? ' s98-viewer' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' });
        const heading = el('div', { class: 's98-row' });
        heading.append(el('h2', {}, title));
        const close = () => {
            overlay.remove(); document.removeEventListener('keydown', keyHandler);
            if (closeDialog === close) closeDialog = null;
            if (previousFocus?.isConnected) previousFocus.focus();
        };
        if (title !== '热搜词') heading.append(button('关闭', close, { 'aria-label': '关闭弹窗' }));
        box.append(heading); overlay.append(box); document.body.append(overlay);
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        function keyHandler(e) {
            if (e.key === 'Escape') { e.preventDefault(); close(); }
            if (e.key !== 'Tab') return;
            const focusable = [...box.querySelectorAll('button, a[href], input, select, textarea')].filter(x => !x.disabled && !x.hidden && x.getClientRects().length);
            const first = focusable[0], last = focusable.at(-1);
            if (!first) { e.preventDefault(); box.focus(); }
            else if (e.shiftKey && (document.activeElement === first || document.activeElement === box || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
        }
        document.addEventListener('keydown', keyHandler);
        closeDialog = close;
        box.focus();
        return { overlay, box, close };
    }

    // 两个帖子请求并发；同一帖子的弹窗和缩略图共享请求，成功缓存最多 80 帖。
    const previewCache = new Map();
    const previewQueue = [];
    let runningPreviews = 0;
    function drainPreviews() {
        while (runningPreviews < 2 && previewQueue.length) {
            const task = previewQueue.shift();
            runningPreviews++;
            task.run().then(task.resolve, task.reject).finally(() => { runningPreviews--; drainPreviews(); });
        }
    }
    function previewImages(url, { isNeeded = () => true, priority = false } = {}) {
        if (previewCache.has(url)) {
            const cached = previewCache.get(url);
            if (!cached.settled) {
                cached.consumers.push(isNeeded);
                const index = previewQueue.indexOf(cached.task);
                if (priority && index >= 0) { previewQueue.splice(index, 1); previewQueue.unshift(cached.task); }
            }
            previewCache.delete(url); previewCache.set(url, cached);
            return cached;
        }
        const consumers = [isNeeded]; let task;
        const promise = new Promise((resolve, reject) => {
            task = { resolve, reject, async run() {
                if (!consumers.some(needed => needed())) {
                    const error = new Error('预览已取消'); error.code = 'S98_PREVIEW_CANCELLED'; throw error;
                }
                const response = await request(url);
                const base = response.finalUrl || url;
                const doc = parse(response.responseText);
                const body = doc.querySelector('[id^="postmessage_"], .t_f');
                if (!body) throw new Error('未找到帖子正文，请确认已登录或打开原帖查看');
                const images = [];
                for (const img of body.querySelectorAll('img.zoom, img[zoomfile], img[file], img[data-src]')) {
                    for (const attr of ['zoomfile', 'file', 'data-src', 'src']) {
                        const raw = img.getAttribute(attr);
                        if (!raw) continue;
                        const href = safeURL(raw, base);
                        if (!href || /\/(?:static|smiley|smilies)\//i.test(new URL(href).pathname) || /(?:loading|placeholder)\.(?:gif|png)/i.test(href)) continue;
                        if (!images.includes(href)) images.push(href);
                        break;
                    }
                    if (images.length >= 12) break;
                }
                if (!images.length) throw new Error('正文没有可预览图片，可打开原帖查看');
                return images;
            } };
            if (priority) previewQueue.unshift(task); else previewQueue.push(task);
        });
        promise.consumers = consumers; promise.task = task;
        previewCache.set(url, promise);
        promise.then(() => {
            // 不移除排队中或执行中的条目，避免重复请求。
            promise.settled = true;
            promise.consumers.length = 0; promise.task = null;
            for (const [key, value] of previewCache) {
                if (previewCache.size <= 80) break;
                if (value.settled) previewCache.delete(key);
            }
        }, () => {
            promise.settled = true; promise.consumers.length = 0; promise.task = null;
            if (previewCache.get(url) === promise) previewCache.delete(url);
        });
        drainPreviews();
        return promise;
    }
    async function openPreview(record) {
        const modal = dialog('图片预览', true);
        const status = el('p', { class: 's98-status', role: 'status' }, '正在加载帖子图片…');
        modal.box.append(status);
        try {
            const images = await previewImages(record.url, { isNeeded: () => modal.overlay.isConnected, priority: true });
            if (!modal.overlay.isConnected) return;
            let index = 0, scale = 1;
            const stage = el('div', { class: 's98-image-stage' });
            const image = el('img', { alt: '帖子预览图片' });
            stage.append(image);
            const original = el('a', { target: '_blank', rel: 'noopener noreferrer' }, '打开原图');
            const post = el('a', { href: record.url, target: '_blank', rel: 'noopener noreferrer' }, '打开原帖');
            post.addEventListener('click', () => markTopicVisited(record.key));
            post.addEventListener('auxclick', event => { if (event.button === 1) markTopicVisited(record.key); });
            const count = el('span');
            function show(delta = 0) {
                index = (index + delta + images.length) % images.length; scale = 1;
                image.style.transform = ''; image.src = images[index]; original.href = images[index];
                count.textContent = `${index + 1} / ${images.length}`;
                status.textContent = settings.wheelZoom ? '按住 Ctrl 滚轮缩放；Esc 关闭' : '点击按钮切换图片；Esc 关闭';
            }
            image.addEventListener('error', () => { status.textContent = '图片加载失败，可打开原图或原帖查看'; });
            image.addEventListener('wheel', e => {
                if (!settings.wheelZoom || !e.ctrlKey) return;
                e.preventDefault(); scale = Math.max(1, Math.min(4, scale + (e.deltaY < 0 ? .2 : -.2)));
                image.style.transform = `scale(${scale})`;
            }, { passive: false });
            const controls = el('div', { class: 's98-row' });
            controls.append(button('上一张', () => show(-1)), count, button('下一张', () => show(1)),
                button('重置缩放', () => { scale = 1; image.style.transform = ''; }), original, post);
            modal.box.append(stage, controls); show();
        } catch (error) {
            if (!modal.overlay.isConnected) return;
            status.textContent = error.message;
            modal.box.append(button('重试', () => openPreview(record)));
        }
    }

    // 缓存纯文本与净化后的HTML；仅已挂载的记录持有DOM引用。
    const records = new Map(), allRecords = [], mounted = new Set();
    const mountedRecords = new WeakMap(), ingestedNodes = new WeakSet();
    let searchRoot, resultHost;
    function applyResultLayout() {
        if (!searchRoot) return;
        const width = searchRoot.getBoundingClientRect().width;
        const available = Math.max(1, Math.min(3, Math.floor((width + 16) / 436)));
        const desired = settings.resultLayout === 'auto' ? (width >= 1800 ? 3 : width >= 1000 ? 2 : 1) : Number(settings.resultLayout);
        const columns = String(Math.min(desired, available));
        if (searchRoot.style.getPropertyValue('--s98-columns') !== columns) searchRoot.style.setProperty('--s98-columns', columns);
    }
    let previewObserver;
    async function inlinePreview(record) {
        if (record.loading || record.previewReady || !record.item?.isConnected || record.item.hidden || settings.previewMode === 'manual') return;
        if (!record.panel) { record.panel = el('div', { class: 's98 s98-inline' }); record.item.append(record.panel); }
        const panel = record.panel, version = record.nodeVersion, mode = settings.previewMode;
        const isNeeded = () => record.nodeVersion === version && record.item?.isConnected && !record.item.hidden && settings.previewMode === mode;
        panel.hidden = false; panel.replaceChildren(el('span', { role: 'status' }, '正在加载预览…'));
        record.loading = true; record.previewAttempted = true;
        try {
            const images = await previewImages(record.url, { isNeeded });
            if (record.nodeVersion !== version || !panel.isConnected) return;
            if (!isNeeded()) { record.previewAttempted = false; panel.replaceChildren(); return; }
            const thumbs = el('div', { class: 's98-thumbs' });
            for (const href of images.slice(0, 2)) {
                const b = button('', () => openPreview(record), { 'aria-label': '放大预览图片' });
                b.append(el('img', { src: href, alt: '帖子缩略图', loading: mode === 'all' ? 'eager' : 'lazy', decoding: 'async' }));
                b.querySelector('img').addEventListener('error', () => { b.textContent = '图片加载失败，点击查看预览'; });
                thumbs.append(b);
            }
            panel.replaceChildren(thumbs); record.previewReady = true;
        } catch (error) {
            if (record.nodeVersion !== version || !panel.isConnected) return;
            if (error.code === 'S98_PREVIEW_CANCELLED' || !isNeeded()) { record.previewAttempted = false; panel.replaceChildren(); return; }
            panel.replaceChildren(el('span', {}, `${error.message} `), button('重试预览', () => inlinePreview(record)));
            // 等待用户重试，避免 IntersectionObserver 对失败请求反复触发。
        } finally {
            if (record.nodeVersion === version) {
                record.loading = false;
                panel.hidden = settings.previewMode === 'manual';
                if (!record.previewAttempted && settings.previewMode !== 'manual') observePreviews();
            }
        }
    }
    function observePreviews() {
        previewObserver?.disconnect();
        if (settings.previewMode === 'all') {
            for (const record of mounted) if (!record.item.hidden && !record.previewReady && !record.previewAttempted) inlinePreview(record);
            return;
        }
        if (settings.previewMode !== 'auto') return;
        if ('IntersectionObserver' in window) {
            previewObserver = new IntersectionObserver(entries => {
                for (const entry of entries) {
                    const record = mountedRecords.get(entry.target);
                    if (entry.isIntersecting && record && !record.item.hidden) {
                        previewObserver.unobserve(entry.target); inlinePreview(record);
                    }
                }
            }, { rootMargin: '350px' });
            for (const record of mounted) if (!record.item.hidden && !record.previewReady && !record.previewAttempted) previewObserver.observe(record.item);
        } else checkPreviewViewport();
    }
    function checkPreviewViewport() {
        if (settings.previewMode !== 'auto' || 'IntersectionObserver' in window) return;
        for (const record of mounted) {
            const rect = record.item.getBoundingClientRect();
            if (!record.item.hidden && !record.previewAttempted && rect.bottom >= -350 && rect.top <= innerHeight + 350) {
                record.previewAttempted = true; inlinePreview(record);
            }
        }
    }
    function summaryNode(item) {
        const link = titleLink(item);
        return item.querySelector('.searchsummary') || [...item.querySelectorAll('p')].find(p => !p.classList.contains('xg1') && !p.contains(link)) || null;
    }
    function mountRecord(record, original = null) {
        if (record.item?.isConnected) return record.item;
        const template = document.createElement('template');
        if (!original) template.innerHTML = record.html;
        const item = original || template.content.firstElementChild;
        const link = titleLink(item);
        Object.assign(record, { item, link, panel: null, loading: false, previewReady: false, previewAttempted: false, nodeVersion: (record.nodeVersion || 0) + 1 });
        mounted.add(record); mountedRecords.set(item, record);
        item.classList.add('s98-result');
        applyReadMark(record);
        const preview = button('预览图片', () => openPreview(record), { class: 's98 s98-preview-button' });
        link.before(preview);
        const hover = () => {
            clearTimeout(record.hoverTimer);
            if (settings.previewMode === 'hover') record.hoverTimer = setTimeout(() => inlinePreview(record), 250);
        };
        link.addEventListener('mouseenter', hover); link.addEventListener('focus', hover);
        link.addEventListener('mouseleave', () => clearTimeout(record.hoverTimer)); link.addEventListener('blur', () => clearTimeout(record.hoverTimer));
        link.addEventListener('click', () => { markTopicVisited(record.key); });
        link.addEventListener('auxclick', event => { if (event.button === 1) markTopicVisited(record.key); });
        if (!item.isConnected) resultHost.append(item);
        return item;
    }
    function unmountRecord(record) {
        clearTimeout(record.hoverTimer); previewObserver?.unobserve(record.item);
        mountedRecords.delete(record.item); record.item.remove(); mounted.delete(record);
        record.nodeVersion++;
        record.item = record.link = record.panel = null;
        record.loading = false; record.previewReady = false; record.previewAttempted = false;
    }
    let scannedCount = 0, duplicatesCount = 0, sourceTotal = null;
    function updateSourceTotal(doc) {
        const text = doc.querySelector('.sttl')?.textContent || '';
        const value = text.match(/([\d,]+)\s*(?:个|条|项)/)?.[1];
        const total = value ? Number(value.replace(/,/g, '')) : NaN;
        if (Number.isSafeInteger(total) && total >= 0) sourceTotal = total;
    }
    function addItems(items, base = location.href) {
        let added = 0; const discovered = [];
        for (const item of items) {
            if (mountedRecords.has(item) || ingestedNodes.has(item)) continue;
            ingestedNodes.add(item);
            const link = titleLink(item);
            const url = link && safeURL(link.getAttribute('href'), base);
            if (!url) continue;
            const key = threadKey(url);
            scannedCount++;
            if (records.has(key)) { duplicatesCount++; item.remove(); continue; }
            const summary = summaryNode(item);
            const title = link.textContent || '';
            const board = resultBoard(item, base);
            if (board) discovered.push(board);
            const forum = board?.name || item.querySelector('.xi1')?.textContent || '';
            const clean = sanitizeImported(item.cloneNode(true), base);
            const record = { key, html: clean.outerHTML, url, boardId: board?.id || '', title: normalize(title), text: normalize([title, forum, summary?.textContent || ''].join('\n')), order: allRecords.length, item: null, nodeVersion: 0 };
            records.set(key, record); allRecords.push(record); added++;
            if (settings.mergePages) item.remove(); else { item.parentElement?.classList.add('s98-result-list'); mountRecord(record, item); }
        }
        if (mergeDiscoveredBoards(discovered)) refreshBoardViews();
        return added;
    }

    let toolbar, footer, summaryStatus, pageStatus, loadButton, nextURL, currentPage = 1;
    let toolbarExpanded = false, toolbarBody, toolbarToggle, toolbarFilterStatus;
    function setToolbarExpanded(expanded) {
        toolbarExpanded = expanded;
        if (!toolbarBody || !toolbarToggle) return;
        const focusInside = toolbarBody.contains(document.activeElement);
        toolbarBody.hidden = !expanded;
        toolbarToggle.textContent = expanded ? '▼ 收起筛选与设置' : '▶ 展开筛选与设置';
        toolbarToggle.setAttribute('aria-expanded', String(expanded));
        if (!expanded && focusInside) toolbarToggle.focus();
    }
    let pageLoading = false, pageError = '', autoBurst = 0, autoTimer, showAll = false;
    let retryableFailure = false, retryAttempts = 0, pendingManual = false, manualTimer, statusTimer, lockBusyUntil = 0;
    const RATE_STORE = `_98enhanced_page_rate_v1:${location.origin}`;
    function readRate() {
        const saved = GM_getValue(RATE_STORE, {}) || {};
        const number = key => Number.isFinite(saved[key]) && saved[key] >= 0 ? saved[key] : 0;
        const failures = Math.min(10, number('failures')), savedPace = Math.min(60000, number('paceMs'));
        let nextAt = number('nextAt');
        // 旧版成功后只清了 failures，留下加倍后的 paceMs；仅修复这类陈旧普通等待。
        // 正在读取的其他标签占用和站点冷却均单独保留，不能因恢复设置而提前请求。
        if (!failures && savedPace && number('leaseUntil') <= Date.now()) nextAt = Math.min(nextAt, number('finishedAt') + settings.pageIntervalMs);
        return { nextAt, blockedUntil: number('blockedUntil'), finishedAt: number('finishedAt'), leaseUntil: number('leaseUntil'), paceMs: failures ? savedPace : 0, failures };
    }
    let rate = readRate();
    // 初始页面也是一次原站访问，首次补页也需留出间隔。
    rate.finishedAt = Date.now();
    rate.nextAt = Math.max(rate.nextAt, Date.now() + settings.pageIntervalMs);
    GM_setValue(RATE_STORE, rate);
    function pageWait() {
        rate = readRate();
        return Math.max(0, rate.nextAt - Date.now(), rate.blockedUntil - Date.now(), lockBusyUntil - Date.now());
    }
    function finishSourceRequest(error) {
        rate = readRate();
        if (error?.retryable) {
            rate.failures++;
            rate.paceMs = Math.min(60000, Math.max(settings.pageIntervalMs, rate.paceMs) * 2);
            rate.blockedUntil = Math.max(rate.blockedUntil, Date.now() + Math.max(Math.min(300000, 30000 * 2 ** Math.min(rate.failures - 1, 4)), error.retryDelayMs || 0));
        } else if (!error) { rate.failures = 0; rate.paceMs = 0; }
        rate.finishedAt = Date.now(); rate.leaseUntil = 0;
        rate.nextAt = rate.finishedAt + Math.max(settings.pageIntervalMs, rate.paceMs);
        GM_setValue(RATE_STORE, rate);
    }
    function refreshIntervalWait() {
        rate = readRate();
        // 仅重算普通等待，不清除服务器冷却或其他标签正在进行的请求占用。
        if (rate.leaseUntil <= Date.now()) {
            rate.nextAt = (rate.finishedAt || Date.now()) + Math.max(settings.pageIntervalMs, rate.paceMs);
            GM_setValue(RATE_STORE, rate);
        }
    }
    function changePageInterval(seconds) {
        settings.pageIntervalMs = Math.round(seconds * 1000); persist(); refreshIntervalWait();
        renderStatus(); scheduleFill(); scheduleAutoPage();
        if (pendingManual) scheduleManual();
    }
    let resultPage = 1, matchingRecords = [], resultPagers = [];
    let matchSignature = '', matchCursor = 0;
    let fillPaused = false, fillLimit = false, filling = false, fillTimer, fillSessionPages = 0;
    const loadedPages = new Set([location.href]);
    const pageGoal = () => resultPage * settings.resultsPerPage;
    const needsFill = () => !sessionInitializing && !sessionRestoring && settings.mergePages && matchingRecords.length < pageGoal() && !!nextURL;
    const mayRetry = () => retryableFailure && retryAttempts < 2;
    function resetResultPage() {
        resultPage = 1; fillPaused = false; fillLimit = false; fillSessionPages = 0;
        pendingManual = false; clearTimeout(manualTimer); clearTimeout(fillTimer);
    }
    function filterChanged() { resetResultPage(); applyFilters(); noteSearchSessionActivity(true); }
    function createResultPager() {
        const node = el('div', { class: 's98-row s98-result-pager', 'aria-label': '筛选结果分页' });
        const move = delta => {
            if (pageLoading || filling) return;
            if (delta < 0 && resultPage <= 1) return;
            if (delta > 0 && (matchingRecords.length < pageGoal() || (matchingRecords.length === pageGoal() && !nextURL))) return;
            resultPage += delta; fillPaused = false; fillLimit = false; fillSessionPages = 0;
            setToolbarExpanded(false);
            applyFilters(); noteSearchSessionActivity(true); toolbar?.scrollIntoView({ block: 'start', behavior: 'smooth' });
        };
        const previous = button('上一页（筛选结果）', () => move(-1));
        const next = button('下一页（筛选结果）', () => move(1));
        const pause = button('暂停补齐', () => {
            if (pageError && mayRetry() && !fillPaused) fillPaused = true;
            else if (fillPaused || fillLimit || pageError) {
                fillPaused = false; fillLimit = false; fillSessionPages = 0;
                if (!mayRetry()) { pageError = ''; retryableFailure = false; retryAttempts = 0; }
            } else fillPaused = true;
            clearTimeout(fillTimer); renderStatus(); scheduleFill();
        });
        const status = el('span', { class: 's98-status', 'aria-live': 'polite' });
        const failureLink = el('a', { target: '_blank', rel: 'noopener noreferrer', hidden: '' }, '打开原站失败页');
        node.append(previous, next, pause, status, failureLink);
        resultPagers.push({ node, previous, next, pause, status, failureLink });
        return node;
    }
    function scheduleFill() {
        clearTimeout(fillTimer);
        if (!summaryStatus || !needsFill() || pageLoading || filling || fillPaused || fillLimit || (pageError && !mayRetry())) return;
        fillTimer = setTimeout(async () => {
            if (!needsFill() || pageLoading || filling || fillPaused || fillLimit || (pageError && !mayRetry())) return;
            if (pageWait() > 0) { scheduleFill(); return; }
            filling = true; renderStatus();
            const before = currentPage;
            await loadNextPage(false, true);
            filling = false;
            if (currentPage > before) fillSessionPages++;
            if (fillSessionPages >= settings.maxFillPages && needsFill()) fillLimit = true;
            renderStatus(); scheduleFill();
        }, Math.min(pageWait(), 1000));
    }
    function renderStatus() {
        if (!summaryStatus) return;
        const visible = [...mounted].filter(r => !r.item.hidden).length;
        const wait = Math.ceil(pageWait() / 1000);
        const cooling = rate.blockedUntil > Date.now();
        const nextWait = rate.leaseUntil > Date.now() ? '其他标签页正在读取，等待完成后继续' : cooling ? `异常后冷却 ${wait} 秒后读取下一页` : rate.paceMs > settings.pageIntervalMs ? `失败后延长等待 ${wait} 秒后读取下一页` : `等待 ${wait} 秒后读取下一页`;
        const filterCount = settings.included.length + settings.excluded.length + settings.banned.length + settings.includedBoards.length + settings.excludedBoards.length;
        const conflict = settings.includedBoards.some(id => settings.excludedBoards.includes(id));
        toolbarFilterStatus.textContent = showAll ? '临时显示全部 · 筛选已暂停' : conflict ? '筛选条件冲突 · 展开调整' : filterCount ? `筛选已启用 · ${filterCount} 项条件` : '未启用筛选';
        toolbarFilterStatus.classList.toggle('is-warning', showAll || conflict);
        summaryStatus.textContent = settings.mergePages
            ? `已读取 ${records.size} 条（去重），累计符合 ${matchingRecords.length} 条，排除 ${records.size - matchingRecords.length} 条；本页显示 ${visible} 条` +
                (sourceTotal === null ? '' : `；原站报告 ${sourceTotal} 条（未筛选）`) +
                `；共扫描 ${scannedCount} 条，重复 ${duplicatesCount} 条`
            : `已加载 ${records.size} 条，显示 ${visible} 条，过滤 ${records.size - visible} 条`;
        pageStatus.hidden = settings.mergePages; loadButton.hidden = settings.mergePages;
        pageStatus.textContent = pageLoading ? '正在加载下一页…' : pageError ||
            (!nextURL ? `已到底 · 已载入 ${currentPage} 页` : autoBurst >= 3 && settings.autoPage ? '已连续补充 3 页，可点击继续加载' : `已载入 ${currentPage} 页`);
        if (!settings.mergePages && wait && (pageError || pendingManual)) pageStatus.textContent += `；${cooling ? '冷却' : '等待'} ${wait} 秒${pendingManual ? '后加载' : '后可重试'}`;
        loadButton.disabled = pageLoading || !nextURL;
        loadButton.textContent = pendingManual ? '取消等待' : pageError ? '重试加载' : !nextURL ? '没有下一页' : '加载下一页';
        resultPagers = resultPagers.filter(pager => pager.node.isConnected);
        for (const pager of resultPagers) {
            pager.node.hidden = !settings.mergePages;
            pager.previous.disabled = resultPage <= 1 || pageLoading || filling;
            pager.next.disabled = pageLoading || filling || matchingRecords.length < pageGoal() || (matchingRecords.length === pageGoal() && !nextURL);
            pager.pause.disabled = !needsFill() && !pageLoading;
            pager.pause.textContent = fillPaused || fillLimit ? '继续补齐' : pageError && mayRetry() ? '暂停重试' : pageError ? '继续补齐' : '暂停补齐';
            const total = !nextURL ? ` / 共 ${Math.max(1, Math.ceil(matchingRecords.length / settings.resultsPerPage))} 页` : '';
            const state = pageLoading ? '正在读取原站下一页…' : fillPaused ? '已暂停（当前请求完成后停止）' : pageError ? `${pageError}${wait ? `；冷却 ${wait} 秒` : ''}${mayRetry() ? `；等待后自动重试（${retryAttempts + 1}/2）` : retryableFailure ? '；自动重试已达上限，请检查原站后继续' : '；请打开原站失败页确认'}` : fillLimit
                ? `本轮已读取 ${fillSessionPages} 页，点击继续补齐` : !nextURL ? '已到底，不足时按实际条数显示' : needsFill() ? (wait ? nextWait : '正在补齐本页…') : '本页已满';
            const remaining = Math.max(0, settings.resultsPerPage - visible);
            const gap = remaining > 0 && nextURL ? ` · 还差 ${remaining} 条` : '';
            pager.status.textContent = `第 ${resultPage} 页${total} · 本页 ${visible} / ${settings.resultsPerPage} 条 · 已读取原站 ${currentPage} 页${gap} · ${state}`;
            pager.failureLink.hidden = !pageError;
            if (pageError) pager.failureLink.href = nextURL || location.href;
        }
        clearTimeout(statusTimer);
        if (wait && (needsFill() || pendingManual || pageError)) statusTimer = setTimeout(renderStatus, 1000);
        refreshPresetControls();
    }
    function applyFilters() {
        if (!searchRoot || !resultHost) return;
        applyResultLayout();
        const include = settings.included.map(normalize), exclude = [...settings.excluded, ...settings.banned].map(normalize);
        const includeBoards = new Set(settings.includedBoards), excludeBoards = new Set(settings.excludedBoards);
        const signature = JSON.stringify([showAll, include, exclude, settings.includeMode, settings.filterScope, [...includeBoards], [...excludeBoards], readMarkMode, readMarkMode === 'hide' ? readMarkRevision : 0]);
        if (signature !== matchSignature) { matchSignature = signature; matchCursor = 0; matchingRecords = []; }
        // 规则未变时只匹配新增的数据；翻页、预览和改变布局都不重复扫描历史结果。
        for (; matchCursor < allRecords.length; matchCursor++) {
            const record = allRecords[matchCursor];
            const text = settings.filterScope === 'title' ? record.title : record.text;
            const matches = !include.length || (settings.includeMode === 'all' ? include.every(x => text.includes(x)) : include.some(x => text.includes(x)));
            const boardMatches = (!includeBoards.size || includeBoards.has(record.boardId)) && !excludeBoards.has(record.boardId);
            const hiddenAsRead = readMarkMode === 'hide' && visitedTopics.has(record.key);
            record.matches = !hiddenAsRead && (showAll || (boardMatches && matches && !exclude.some(x => text.includes(x))));
            if (record.matches) matchingRecords.push(record);
        }
        if (settings.mergePages && !nextURL && !pageLoading) resultPage = Math.min(resultPage, Math.max(1, Math.ceil(matchingRecords.length / settings.resultsPerPage)));
        const currentRecords = settings.mergePages ? matchingRecords.slice((resultPage - 1) * settings.resultsPerPage, pageGoal()) : matchingRecords;
        const currentItems = new Set(currentRecords);
        if (settings.mergePages) {
            for (const record of mounted) if (!currentItems.has(record)) unmountRecord(record);
            for (const record of currentRecords) mountRecord(record);
            const existing = [...resultHost.children].filter(node => mountedRecords.has(node));
            if (existing.length !== currentRecords.length || existing.some((node, i) => node !== currentRecords[i].item)) {
                const fragment = document.createDocumentFragment();
                for (const record of currentRecords) fragment.append(record.item);
                resultHost.append(fragment);
            }
        } else for (const record of allRecords) mountRecord(record);
        for (const record of mounted) {
            applyReadMark(record);
            record.item.hidden = !currentItems.has(record);
            record.item.classList.toggle('s98-hidden', record.item.hidden);
            if (record.panel) record.panel.hidden = settings.previewMode === 'manual';
            record.panel?.querySelectorAll('img').forEach(img => { img.loading = settings.previewMode === 'all' ? 'eager' : 'lazy'; });
            record.item.style.setProperty('--s98-preview-height', `${settings.previewHeight}px`);
        }
        document.documentElement.classList.toggle('s98-merged-pagination', settings.mergePages && !!toolbar);
        renderStatus(); observePreviews(); scheduleAutoPage(); scheduleFill(); scheduleSearchSessionSave();
    }
    function checkbox(text, checked, onChange) {
        const label = el('label'); const input = el('input', { type: 'checkbox' }); input.checked = checked;
        input.addEventListener('change', () => onChange(input.checked));
        label.append(input, document.createTextNode(text)); return label;
    }
    function select(options, value, onChange) {
        const node = el('select');
        for (const [key, title] of options) node.append(el('option', { value: key }, title));
        node.value = value; if (onChange) node.addEventListener('change', () => onChange(node.value));
        return node;
    }
    const previewModes = [['manual', '点击预览'], ['hover', '悬停加载缩略图'], ['auto', '滚动到附近加载缩略图'], ['all', '加载当页全部缩略图']];
    const resultLayouts = [['1', '单列'], ['2', '双列'], ['3', '三列'], ['auto', '自适应列数']];
    function filterHeading(title, explanation) {
        const heading = el('div', { class: 's98-group-heading' });
        heading.append(el('strong', {}, title), el('p', { class: 's98-help' }, explanation));
        return heading;
    }
    function openHelp() {
        const modal = dialog('搜索加强版使用说明');
        for (const [title, explanation] of [
            ['筛选与设置面板', '默认收起，点击蓝色“展开筛选与设置”按钮展开，再点击同一个按钮收起。新搜索或切换结果页后自动收起；修改条件和后台自动补齐不会打断当前展开状态。收起只隐藏控件，不停用筛选。分页、加载进度和重试入口继续显示。'],
            ['板块筛选', '只看板块：保留属于任意一个所选板块的帖子。排除板块：隐藏属于所选板块的帖子。同一板块不能同时选入两边；板块归属只认结果中的板块链接，不看标题或摘要是否提到板块名。'],
            ['选择快捷板块', '设置里勾选的是前台展示哪些快捷项，不是立即启用筛选。保存后，在搜索页勾选具体板块才开始筛选。取消展示某项时，也会取消对应的当前板块筛选，避免留下看不见的条件。'],
            ['关键词筛选', '在“更多筛选”中选择只看关键词或排除关键词。只看关键词可选任意或全部匹配；匹配范围可选仅标题，或标题、板块与摘要。板块筛选与关键词筛选同时启用时，需要同时满足。'],
            ['自动排除关键词（原黑名单）', '在设置中填写后自动生效，无须勾选。按当前关键词匹配范围隐藏命中的搜索结果，例如填写“广告”会自动排除命中该词的结果。这不是封禁作者或账号，也不会删除原帖。'],
            ['清空勾选与临时查看', '“清空勾选”会取消板块和关键词的当前勾选，保留快捷项、收藏方案和自动排除关键词。“临时显示全部”会暂时忽略上述所有筛选，包括自动排除词，取消临时查看后恢复筛选。'],
            ['合并分页', '自动连续读取后续原站页，将符合筛选条件的结果补齐到每页目标条数。补满当前页后停止，点击下一页再按需继续；已读结果可复用。'],
            ['每轮自动补齐上限', '为补满当前结果页，每轮最多继续读取多少个原站页面，不含进入搜索时已有的页面。默认20页，达到上限后暂停，可点击“继续补齐”；已读取结果会保留。失败重试不计入成功读取页数。'],
            ['自动加载间隔与滚动加载', '默认每次处理完成后等待5秒，工具栏可设置1～60秒并自动保存，站点要求的较长冷却优先。关闭合并分页后，“滚动加载更多”才用于在接近列表底部时追加结果。'],
            ['图片预览模式', '可点击预览、悬停加载、滚动到附近加载，或加载当页全部缩略图。全部模式会为当前展示的所有帖子加载缩略图，每帖显示前两张；关闭合并时处理当前已追加的结果。每次最多同时加载两帖，切换结果页后复用缓存并跳过旧页排队任务。'],
            ['筛选方案', '收藏方案会保存当前板块和关键词规则、自动排除词及匹配方式，不改变布局、每页条数、加载间隔或快捷板块展示偏好。'],
        ]) modal.box.append(el('h3', {}, title), el('p', { class: 's98-help' }, explanation));
    }
    function renderBoardQuickFilters() {
        if (!boardQuickHost?.isConnected) return;
        const focus = document.activeElement;
        const focusID = focus?.dataset.boardId, focusSide = focus?.dataset.boardSide;
        boardQuickHost.replaceChildren();
        const conflict = settings.includedBoards.filter(id => settings.excludedBoards.includes(id));
        for (const [title, quick, active, other] of [['只看板块', 'quickIncludeBoards', 'includedBoards', 'excludedBoards'], ['排除板块', 'quickExcludeBoards', 'excludedBoards', 'includedBoards']]) {
            const group = el('div', { class: 's98-keywords', role: 'group', 'aria-label': title });
            group.append(filterHeading(title, active === 'includedBoards' ? '保留属于任意一个已选板块的帖子，按实际板块归属判断。' : '隐藏属于任意一个已选板块的帖子；同一板块不能同时只看和排除。'));
            for (const id of boardIDs([...settings[quick], ...settings[active]])) {
                const control = checkbox(boardName(id), settings[active].includes(id), checked => {
                    if (checked && settings[other].includes(id)) {
                        boardQuickMessage = `“${boardName(id)}”已在另一侧勾选，请先取消另一侧条件。`;
                    } else {
                        settings[active] = checked ? boardIDs([...settings[active], id]) : settings[active].filter(value => value !== id);
                        boardQuickMessage = ''; persist(); filterChanged();
                    }
                    renderBoardQuickFilters();
                });
                const input = control.querySelector('input'); input.dataset.boardId = id; input.dataset.boardSide = active;
                group.append(control);
            }
            if (group.children.length === 1) group.append(el('span', { class: 's98-status' }, '暂无快捷项'));
            boardQuickHost.append(group);
        }
        const info = el('div', { class: 's98-row' });
        info.append(button('选择快捷板块', () => openSettings({ focusBoards: true })), el('span', { class: 's98-status' }, catalogLoading ? '正在读取板块目录…' : catalogError ? `目录读取失败，已保留本地列表：${catalogError}` : `已缓存 ${boardCatalog.boards.length} 个板块；显示哪些快捷项可在设置中调整`));
        boardQuickHost.append(info);
        if (conflict.length || boardQuickMessage) boardQuickHost.append(el('p', { class: 's98-help', role: 'alert' }, conflict.length ? `只看与排除存在冲突：${conflict.map(boardName).join('、')}。请取消其中一侧的勾选。` : boardQuickMessage));
        if (focusID && focusSide) [...boardQuickHost.querySelectorAll('input')].find(input => input.dataset.boardId === focusID && input.dataset.boardSide === focusSide)?.focus();
    }
    function createBoardPreferences() {
        const root = el('section', { class: 's98-board-preferences', 'aria-label': '快捷板块设置' });
        root.append(el('h3', {}, '快捷板块'), el('p', { class: 's98-help' }, '这里只决定前台显示哪些快捷项，不会直接启用筛选。板块列表来自当前账号可读取的论坛目录，使用本地缓存；不需要逐个打开板块。'));
        const chosen = { quickIncludeBoards: new Set([...settings.quickIncludeBoards, ...settings.includedBoards]), quickExcludeBoards: new Set([...settings.quickExcludeBoards, ...settings.excludedBoards]) };
        const touched = { quickIncludeBoards: new Set(), quickExcludeBoards: new Set() };
        const search = el('input', { type: 'search', placeholder: '搜索板块或分区名称', 'aria-label': '搜索板块', class: 's98-board-search' });
        const status = el('p', { class: 's98-status', role: 'status' });
        const refresh = button('刷新板块列表', () => refreshBoardCatalog());
        const list = el('div', { class: 's98-board-options' });
        root.append(search, refresh, status, list);
        function render() {
            refresh.disabled = catalogLoading;
            status.textContent = catalogLoading ? '正在读取当前账号可访问的板块目录…' : catalogError ? `读取失败，保留已有列表。${catalogError}` : `已缓存 ${boardCatalog.boards.length} 个板块。勾选展示位置后，点击“保存设置”生效。`;
            for (const key of Object.keys(chosen)) for (const id of settings[key]) if (!touched[key].has(id)) chosen[key].add(id);
            const boards = [...boardCatalog.boards]; const known = new Set(boards.map(board => board.id));
            for (const id of boardIDs([...chosen.quickIncludeBoards, ...chosen.quickExcludeBoards])) if (!known.has(id)) { known.add(id); boards.push({ id, name: boardName(id), group: '已选但当前目录未返回' }); }
            list.replaceChildren(); const groups = new Map(); const query = normalize(search.value.trim());
            for (const board of boards) {
                if (query && !normalize(`${board.name} ${board.group}`).includes(query)) continue;
                if (!groups.has(board.group)) {
                    const group = el('fieldset'); group.append(el('legend', {}, board.group)); list.append(group); groups.set(board.group, group);
                }
                const row = el('div', { class: 's98-board-choice' }); row.append(el('span', {}, board.name));
                for (const [key, text] of [['quickIncludeBoards', '只看'], ['quickExcludeBoards', '排除']]) {
                    const choice = checkbox(text, chosen[key].has(board.id), checked => { touched[key].add(board.id); if (checked) chosen[key].add(board.id); else chosen[key].delete(board.id); });
                    choice.querySelector('input').setAttribute('aria-label', `在${text}区显示${board.name}`); row.append(choice);
                }
                groups.get(board.group).append(row);
            }
            if (!list.children.length) list.append(el('p', { class: 's98-help' }, boards.length ? '没有匹配的板块，可换个名称搜索。' : '暂未取得板块列表，可点击刷新重试。'));
        }
        search.addEventListener('input', render);
        settingsBoardView = { root, render };
        render();
        return { root, chosen, reset(defaults) {
            for (const key of Object.keys(chosen)) {
                chosen[key].clear();
                for (const board of boardCatalog.boards) touched[key].add(board.id);
                for (const id of settings[key]) touched[key].add(id);
                for (const id of defaults[key]) chosen[key].add(id);
            }
            render();
        } };
    }
    function rebuildToolbar() {
        if (!toolbar) return;
        toolbar.replaceChildren();
        const header = el('div', { class: 's98-toolbar-header' });
        toolbarToggle = button('', () => setToolbarExpanded(!toolbarExpanded), { class: 's98-toolbar-toggle', 'aria-controls': 's98-toolbar-options' });
        toolbarFilterStatus = el('span', { class: 's98-filter-state', 'aria-live': 'polite' });
        summaryStatus = el('div', { class: 's98-status s98-summary', role: 'status' });
        header.append(toolbarToggle,
            button('搜索历史', openSearchHistory, { class: 's98-history-button', 'aria-label': '搜索历史' }),
            button('已读标记', openReadMarkPanel, { class: 's98-read-mark-button', 'aria-label': '已读标记' }),
            button('热搜词', openHotwordSettings, { class: 's98-hotword-settings-button', 'aria-label': '热搜词' }),
            toolbarFilterStatus, summaryStatus);
        toolbarBody = el('div', { class: 's98-toolbar-body', id: 's98-toolbar-options', role: 'region', 'aria-label': '筛选与设置面板' });
        toolbar.append(header, toolbarBody);
        toolbar.addEventListener('change', () => noteSearchSessionActivity(true));
        setToolbarExpanded(toolbarExpanded);
        const controls = el('div', { class: 's98-row' });
        const modeLabel = el('label', {}, '图片：');
        const modeSelect = select(previewModes, settings.previewMode, value => {
            settings.previewMode = value; persist(); applyFilters();
        });
        modeSelect.setAttribute('aria-label', '图片预览模式'); modeLabel.append(modeSelect);
        const layoutLabel = el('label', {}, '布局：');
        const layoutSelect = select(resultLayouts, settings.resultLayout, value => {
            settings.resultLayout = value; persist(); applyResultLayout(); scheduleAutoPage();
        });
        layoutSelect.setAttribute('aria-label', '搜索结果布局'); layoutLabel.append(layoutSelect);
        const autoPageControl = checkbox('滚动加载更多', settings.autoPage, value => {
            settings.autoPage = value; autoBurst = 0; persist(); renderStatus(); scheduleAutoPage();
        });
        autoPageControl.querySelector('input').disabled = settings.mergePages;
        autoPageControl.title = '关闭合并分页时，滚动接近底部会继续追加结果。开启合并分页后会自动补齐当前页，无需开启此项。';
        const pageSizeLabel = el('label', {}, '每页：');
        const sizes = [...new Set([10, 20, 30, 50, 100, settings.resultsPerPage])].sort((a, b) => a - b);
        const pageSize = select(sizes.map(n => [String(n), `${n} 条`]), String(settings.resultsPerPage), value => {
            settings.resultsPerPage = Number(value); persist(); filterChanged();
        });
        pageSize.setAttribute('aria-label', '筛选后每页条数'); pageSize.disabled = !settings.mergePages; pageSizeLabel.append(pageSize);
        const intervalLabel = el('label', {}, '自动加载间隔：');
        const interval = el('input', { type: 'number', min: '1', max: '60', step: 'any', required: '', value: settings.pageIntervalMs / 1000, 'aria-label': '自动加载间隔（秒）' });
        interval.style.width = '5em';
        intervalLabel.title = '连续读取原站页面时，两次加载之间的等待时间。1～60秒，默认5秒，修改后自动保存。站点冷却时间优先。';
        interval.addEventListener('change', () => {
            if (interval.reportValidity()) changePageInterval(Number(interval.value));
        });
        intervalLabel.append(interval, document.createTextNode('秒'));
        const mergeControl = checkbox('合并分页', settings.mergePages, value => {
            settings.mergePages = value; persist(); resetResultPage(); rebuildToolbar(); applyFilters();
        });
        mergeControl.title = '自动读取后续原站页面，将筛选后的结果补齐到每页设定条数。当前页补满后停止，下一页按需继续加载。';
        controls.append(mergeControl, pageSizeLabel, intervalLabel, autoPageControl, modeLabel, layoutLabel, button('设置', openSettings), button('使用说明', openHelp), button('清空勾选', () => {
            settings.included = []; settings.excluded = []; settings.includedBoards = []; settings.excludedBoards = []; boardQuickMessage = '';
            showAll = false; autoBurst = 0; persist(); resetResultPage(); rebuildToolbar(); applyFilters(); noteSearchSessionActivity(true);
        }), checkbox('临时显示全部（忽略筛选）', showAll, value => { showAll = value; autoBurst = 0; filterChanged(); }));
        toolbarBody.append(controls);
        const presetRow = el('div', { class: 's98-row s98-presets' });
        const presetLabel = el('label', {}, '筛选方案：');
        presetSelect = select([], '', id => { const preset = presets.find(p => p.id === id); if (preset) applyPreset(preset); });
        presetSelect.setAttribute('aria-label', '筛选方案'); presetLabel.append(presetSelect);
        managePresetsButton = button('管理方案', managePresets);
        presetStatus = el('span', { class: 's98-status', 'aria-live': 'polite' });
        presetRow.append(presetLabel, button('收藏当前筛选', () => savePresetDialog()), managePresetsButton, presetStatus);
        toolbarBody.append(presetRow);
        boardQuickHost = el('section', { class: 's98-board-shortcuts', 'aria-label': '板块快捷筛选' }); toolbarBody.append(boardQuickHost); renderBoardQuickFilters();
        const more = el('details', { class: 's98-more-keywords' });
        more.open = !!(settings.included.length || settings.excluded.length || settings.banned.length);
        more.append(el('summary', {}, '更多筛选：关键词与自动排除词'), el('p', { class: 's98-help' }, '下面按文字匹配；帖子所属板块请使用上方板块筛选。板块规则与关键词规则需要同时满足。'));
        for (const [label, dict, chosen] of [['排除关键词', 'excludes', 'excluded'], ['只看关键词', 'includes', 'included']]) {
            const group = el('div', { class: 's98-keywords', role: 'group', 'aria-label': label });
            group.append(filterHeading(label, chosen === 'included' ? '只显示匹配已选关键词的结果，可在下方选择满足任意词或全部词。' : '隐藏匹配任意一个已选关键词的结果。候选词可在设置中添加。'));
            if (!settings[dict].length) group.append(el('span', { class: 's98-status' }, '暂无关键词，可在设置中添加'));
            for (const word of settings[dict]) group.append(checkbox(word, settings[chosen].includes(word), checked => {
                settings[chosen] = checked ? [...new Set([...settings[chosen], word])] : settings[chosen].filter(x => x !== word);
                autoBurst = 0; persist(); filterChanged();
            }));
            more.append(group);
        }
        const modes = el('div', { class: 's98-row' });
        const includes = select([['any', '只看：满足任意关键词'], ['all', '只看：满足全部关键词']], settings.includeMode, value => {
            settings.includeMode = value; autoBurst = 0; persist(); filterChanged();
        });
        includes.setAttribute('aria-label', '只看匹配方式');
        const scope = select([['all', '匹配标题、板块和摘要'], ['title', '仅匹配标题']], settings.filterScope, value => {
            settings.filterScope = value; autoBurst = 0; persist(); filterChanged();
        });
        scope.setAttribute('aria-label', '关键词匹配范围'); modes.append(includes, scope);
        more.append(modes, el('p', { class: 's98-help' }, `自动排除关键词：${settings.banned.length} 个，无须勾选，始终按当前匹配范围排除；可在设置中编辑。`));
        toolbarBody.append(more); toolbar.append(createResultPager());
        renderStatus();
    }
    function openHotwordSettings() {
        const modal = dialog('热搜词');
        const form = el('form');
        form.append(el('p', { class: 's98-help' }, '开启后显示近7天热搜，并同意上传符合条件的关键词、来源和主动搜索的统计日期。榜单排序由后台设置，默认按主动搜索贡献；同一安装同词每天最多贡献一次，以北京时间零点换日。热榜点击单独按提交计数，同词3秒内连点去重，仍受服务器限流。'));
        form.append(el('p', { class: 's98-help' }, '显示条数和获取间隔由后台统一设置。缓存有效时直接使用已有榜单，不会反复请求；页面停留时不会定时自动刷新。'));
        const control = checkbox('开启热搜词（同时同意上传搜索关键词）', hotwordSharingEnabled(), () => {});
        const toggle = control.querySelector('input'); toggle.id = 's98-hotwords-consent';
        toggle.setAttribute('aria-describedby', 's98-setting-help-shareHotwords');
        form.append(control, el('p', { class: 's98-help', id: 's98-setting-help-shareHotwords' }, '热词上传不包含账号、Cookie、页面地址或筛选条件。请勿提交含个人信息或其他敏感内容的关键词。关闭后隐藏热搜模块，并停止获取和上传；已汇总的数据不会自动撤回。'));
        form.append(el('p', { class: 's98-help' }, '同一脚本安装同词每天最多成功贡献一次，以北京时间零点换日。本版热搜连接Supabase新后台，取榜和上传无需密钥。清除脚本数据、重装或更换设备会失去本地记录。'));
        const status = el('p', { class: 's98-status', role: 'status' });
        form.append(status, el('button', { type: 'submit' }, '保存热搜设置')); modal.box.append(form);
        form.addEventListener('submit', event => {
            event.preventDefault();
            try {
                if (toggle.checked) ensureHotwordInstallSeed();
                const next = validate({ ...GM_getValue(STORE, settings), shareHotwords: toggle.checked });
                GM_setValue(STORE, clone(next)); settings = next;
                syncHotwordPanel(); modal.close();
            } catch { status.textContent = '保存失败，请重试；当前开关未更改。'; }
        });
    }
    function openSettings(options = {}) {
        const modal = dialog('98堂搜索加强版设置');
        const form = el('form'); const fields = {};
        let resetSelections = false;
        let resetDefaults = null;
        const initiallyMigrated = settings.boardKeywordsMigrated;
        const help = el('p', { class: 's98-help' }, '各项说明位于对应标题下方。修改后需点击底部“保存设置”才生效。');
        form.append(help);
        const boardPreferences = createBoardPreferences(); form.append(boardPreferences.root);
        for (const [key, text, explanation] of [
            ['mergePages', '合并分页：自动补齐筛选后的每页条数', '连续读取后续原站页面，把符合筛选条件的结果补到每页目标条数；补满后停止，多余结果留给下一页。'],
            ['autoPage', '滚动加载更多（关闭合并时使用）', '关闭合并分页后，滚动接近列表底部时追加结果。合并分页开启时，由自动补齐负责加载，此开关不生效。'],
            ['selectSearch', '启用划词搜索', '在网页选中2～200个字符后显示搜索按钮，点击后用所选文字发起站内搜索。'],
            ['wheelZoom', '预览中按住 Ctrl 使用滚轮缩放', '在图片预览窗口内按住Ctrl滚动鼠标滚轮，可以放大或缩小图片；不影响列表缩略图。'],
        ]) {
            const control = checkbox(text, settings[key], () => {}); fields[key] = control.querySelector('input');
            const helpID = `s98-setting-help-${key}`;
            fields[key].setAttribute('aria-describedby', helpID);
            const row = el('div', { class: 's98-field' });
            row.append(control, el('p', { class: 's98-help', id: helpID }, explanation)); form.append(row);
        }
        function field(key, text, explanation, input, unit = '') {
            const id = `s98-setting-${key}`, helpID = `${id}-help`;
            input.id = id; input.setAttribute('aria-describedby', helpID);
            const row = el('div', { class: 's98-field' });
            row.append(el('label', { for: id }, text), el('p', { class: 's98-help', id: helpID }, explanation), input);
            if (unit) row.append(document.createTextNode(` ${unit}`));
            fields[key] = input; form.append(row);
        }
        field('previewMode', '图片预览模式', '可点击预览、悬停加载、滚动到附近加载，或加载当页全部缩略图。全部模式无需滚动，每帖显示前两张，每次最多同时加载两帖；关闭合并时处理当前已追加的结果。', select(previewModes, settings.previewMode));
        field('resultLayout', '搜索结果布局（窄屏自动减少列数）', '默认单列，也可选双列、三列或自适应。屏幕较窄时自动减少列数，避免卡片挤出屏幕。', select(resultLayouts, settings.resultLayout));
        field('resultsPerPage', '筛选后每页条数（1～100）', '合并分页时，每页期望显示的匹配结果条数，默认30条；最后一页不足时按实际数量显示。', el('input', { type: 'number', min: '1', max: '100', required: '', value: settings.resultsPerPage }));
        field('maxFillPages', '每轮自动补齐上限', '为补满当前结果页，每轮最多继续读取多少个原站页面（1～100，默认20），不含进入搜索时已有的页面。达到上限后暂停，可点击“继续补齐”；已读取的结果会保留。失败重试不计入成功读取页数。', el('input', { type: 'number', min: '1', max: '100', required: '', value: settings.maxFillPages }), '个原站页面');
        field('pageIntervalMs', '自动加载间隔（秒，1～60；默认5）', '连续读取原站页面时，从上一页处理完成后开始等待。切换已缓存的结果页无需等待；站点要求等待更久或发生超时时，冷却时间优先。工具栏修改会自动保存。', el('input', { type: 'number', min: '1', max: '60', step: 'any', required: '', value: settings.pageIntervalMs / 1000 }));
        field('previewHeight', '缩略图最大高度（120～600 像素）', '控制结果列表内缩略图的最大高度，默认240像素；保持图片比例，不裁切图片。', el('input', { type: 'number', min: '120', max: '600', required: '', value: settings.previewHeight }));
        for (const [key, title, explanation] of [
            ['includes', '“只看”候选关键词', '每行一个词。保存后在“更多筛选”里勾选才启用，可选择满足任意词或全部词；所属板块请使用上面的快捷板块。'],
            ['excludes', '“排除”候选关键词', '每行一个词。保存后在“更多筛选”里勾选才启用，隐藏匹配任意已选词的结果；所属板块请使用上面的快捷板块。'],
            ['banned', '自动排除关键词（原黑名单）', '每行一个词，保存后按当前匹配范围自动隐藏命中的结果，无须勾选；不会封禁账号或删除帖子。例如填“广告”，会自动排除命中该词的结果。“清空勾选”不会删除这些词，临时显示全部可查看隐藏内容。'],
        ]) {
            const textarea = el('textarea', { rows: '3' }); textarea.value = settings[key].join('\n'); field(key, title, explanation, textarea);
        }
        const actions = el('div', { class: 's98-row' });
        actions.append(button('还原默认设置', () => {
            resetSelections = true;
            resetDefaults = boardCatalog.complete ? { ...migrateBoardWords(DEFAULTS), boardKeywordsMigrated: true } : clone(DEFAULTS);
            boardPreferences.reset(resetDefaults);
            for (const [key, input] of Object.entries(fields)) {
                if (input.type === 'checkbox') input.checked = resetDefaults[key];
                else if (key === 'pageIntervalMs') input.value = resetDefaults[key] / 1000;
                else input.value = Array.isArray(resetDefaults[key]) ? resetDefaults[key].join('\n') : resetDefaults[key];
            }
        }), el('button', { type: 'submit' }, '保存设置'));
        form.append(actions); modal.box.append(form);
        form.addEventListener('submit', e => {
            e.preventDefault();
            const draft = clone(resetDefaults || settings);
            for (const [key, input] of Object.entries(fields)) {
                if (input.type === 'checkbox') draft[key] = input.checked;
                else if (input.tagName === 'TEXTAREA') draft[key] = input.value.split(/\r?\n/);
                else if (key === 'pageIntervalMs') draft[key] = Number(input.value) * 1000;
                else draft[key] = ['previewHeight', 'resultsPerPage', 'maxFillPages'].includes(key) ? Number(input.value) : input.value;
            }
            if (!initiallyMigrated && settings.boardKeywordsMigrated) Object.assign(draft, migrateBoardWords(draft));
            draft.quickIncludeBoards = [...boardPreferences.chosen.quickIncludeBoards];
            draft.quickExcludeBoards = [...boardPreferences.chosen.quickExcludeBoards];
            draft.includedBoards = draft.includedBoards.filter(id => draft.quickIncludeBoards.includes(id));
            draft.excludedBoards = draft.excludedBoards.filter(id => draft.quickExcludeBoards.includes(id));
            if (resetSelections) { draft.included = []; draft.excluded = []; draft.includedBoards = []; draft.excludedBoards = []; }
            const previousInterval = settings.pageIntervalMs;
            settings = validate(draft); persist();
            syncHotwordPanel();
            if (settings.pageIntervalMs !== previousInterval) refreshIntervalWait();
            autoBurst = 0; resetResultPage();
            if (!settings.selectSearch) { searchPopup?.remove(); searchPopup = null; }
            for (const record of mounted) record.previewAttempted = false;
            rebuildToolbar(); applyFilters(); modal.close();
            noteSearchSessionActivity(true);
        });
        if (!boardCatalog.complete || Date.now() - boardCatalog.updatedAt > BOARD_CACHE_AGE) refreshBoardCatalog();
        if (options?.focusBoards) boardPreferences.root.scrollIntoView({ block: 'start' });
    }
    GM_registerMenuCommand('热搜词', openHotwordSettings);

    function nearFooter() {
        if (!footer?.isConnected) return false;
        const rect = footer.getBoundingClientRect();
        return rect.top <= innerHeight + 600 && rect.bottom >= 0;
    }
    function scheduleAutoPage() {
        clearTimeout(autoTimer);
        if (!settings.mergePages && settings.autoPage && !pageLoading && !pageError && nextURL && autoBurst < 3 && nearFooter()) {
            autoTimer = setTimeout(() => { if (!settings.mergePages && settings.autoPage && nearFooter()) loadNextPage(true); }, Math.max(400, pageWait()));
        }
    }
    function scheduleManual() {
        clearTimeout(manualTimer);
        manualTimer = setTimeout(() => {
            if (!pendingManual || settings.mergePages) return;
            if (pageWait() > 0) { scheduleManual(); return; }
            pendingManual = false; loadNextPage(false, false, true);
        }, Math.min(pageWait(), 1000));
    }
    async function loadNextPage(automatic = false, forMerge = false, queued = false) {
        if (settings.mergePages && !forMerge) return;
        if (pageLoading || !nextURL || (automatic && (pageError || autoBurst >= 3))) return;
        if (!forMerge && !automatic && !queued && !pendingManual) setToolbarExpanded(false);
        if (!forMerge && !automatic && !queued && pendingManual) { pendingManual = false; clearTimeout(manualTimer); renderStatus(); return; }
        if (pageWait() > 0) {
            if (!forMerge && !automatic) { pendingManual = true; scheduleManual(); }
            renderStatus(); return;
        }
        if (!automatic) autoBurst = 0;
        const url = nextURL;
        if (loadedPages.has(url)) { nextURL = null; renderStatus(); return; }
        pageLoading = true; renderStatus();
        let deferred = false;
        const perform = async () => {
            if (pageWait() > 0) { deferred = true; return; }
            // 保留同源请求占用时间；Web Locks可用时，同源多个标签页也不会同时补页。
            rate = readRate(); rate.leaseUntil = Date.now() + 45000; rate.nextAt = rate.leaseUntil + settings.pageIntervalMs; GM_setValue(RATE_STORE, rate);
            const requestAt = Date.now();
            console.info(`[98搜索] 开始读取原站第 ${new URL(url).searchParams.get('page') || 1} 页；${new Date(requestAt).toISOString()}；最小间隔 ${settings.pageIntervalMs}ms`);
            if (pageError) retryAttempts++;
            pageError = ''; retryableFailure = false;
            try {
            const response = await request(url, { timeout: 45000, overrideMimeType: `text/html; charset=${document.characterSet || 'UTF-8'}` });
            const base = searchURL(response.finalUrl || url, url);
            if (!base) throw new Error('返回页面不是当前站点的搜索页，请确认登录状态');
            if (!sameSearchSessionURL(base, url)) throw new Error('返回页面的搜索编号与请求不一致，已拒绝混入结果');
            const doc = parseSearchDocument(response.responseText), root = resultRoot(doc);
            if (!root) throw searchResponseError(doc);
            const pageMarker = doc.querySelector('.pg strong, .pages strong')?.textContent?.trim();
            const expectedPage = Number(new URL(url).searchParams.get('page') || 1);
            if (pageMarker && /^\d+$/.test(pageMarker) && Number(pageMarker) !== expectedPage)
                throw new Error('返回页面的页码与请求不一致，已保留当前搜索进度');
            const items = resultItems(root);
            if (!items.length) throw searchResponseError(doc);
            const target = resultHost;
            if (!target?.isConnected || !searchRoot.contains(target)) throw new Error('当前结果容器已改变，请刷新页面');
            const fragment = document.createDocumentFragment(); const imported = [];
            for (const item of items) {
                const copy = sanitizeImported(document.importNode(item, true), base); imported.push(copy); fragment.append(copy);
            }
            // 先校验响应，再推进分页状态；失败保留同一下一页供重试。
            if (!settings.mergePages) target.append(fragment);
            updateSourceTotal(doc);
            addItems(imported, base);
            loadedPages.add(url); loadedPages.add(base); currentPage++;
            nextURL = nextLink(doc, base);
            if (nextURL && loadedPages.has(nextURL)) nextURL = null;
            const pagers = [...doc.querySelectorAll('.pg, .pages')];
            if (pagers.length) document.querySelectorAll('.pg, .pages').forEach((old, i) => {
                if (!old.closest('.s98')) old.replaceWith(sanitizeImported(document.importNode(pagers[i] || pagers[0], true), base));
            });
            if (automatic) autoBurst++;
            retryAttempts = 0; finishSourceRequest(null);
            console.info(`[98搜索] 原站分页成功；耗时 ${Date.now() - requestAt}ms；下一次至少等待 ${Math.ceil(pageWait() / 1000)} 秒`);
            } catch (error) {
                pageError = error.message; retryableFailure = error.retryable === true;
                finishSourceRequest(error);
                console.info(`[98搜索] 原站分页失败：${error.message}；耗时 ${Date.now() - requestAt}ms；等待 ${Math.ceil(pageWait() / 1000)} 秒`);
            }
        };
        try {
            if (navigator.locks?.request) await navigator.locks.request(`s98-source-page:${location.origin}`, { ifAvailable: true }, async lock => {
                if (!lock) { deferred = true; lockBusyUntil = Date.now() + 1000; return; }
                await perform();
            });
            else await perform();
        } catch (error) { pageError = `分页协调失败：${error.message}`; retryableFailure = false; }
        finally {
            pageLoading = false;
            if (deferred && !forMerge && !automatic) { pendingManual = true; scheduleManual(); }
            applyFilters();
            scheduleSearchSessionSave(true);
        }
    }
    function openHistoryChoice(session) {
        const modal = dialog('搜索历史操作');
        modal.box.append(
            el('p', {}, '关键词：' + session.keyword),
            el('p', { class: 's98-help' }, session.mergePages
                ? '上次筛选结果第 ' + (session.resultPage || 1) + ' 页 · 已读取原站 ' + (session.currentPage || 1) + ' 页。'
                : '上次已读取原站第 ' + (session.currentPage || 1) + ' 页 · 已缓存 ' + (session.recordCount || 0) + ' 条主题。')
        );
        const status = el('p', { class: 's98-status', role: 'status' });
        const actions = el('div', { class: 's98-row s98-history-actions' });
        const resume = button('继续上次位置', async () => {
            resume.disabled = true;
            status.textContent = '正在恢复本地搜索缓存…';
            if (sameSearchSessionURL(session.initialURL, location.href)) {
                try { await restoreSearchSession(session); modal.close(); }
                catch (error) { status.textContent = error?.message || '恢复失败，请重试或重新开始搜索。'; resume.disabled = false; }
                return;
            }
            try {
                const token = { key: session.key, keyword: session.keyword, initialURL: session.initialURL, at: Date.now(), generation: session.generation, createdAt: session.createdAt };
                GM_setValue(SEARCH_RESTORE_STORE, token);
                try { sessionStorage.setItem(SEARCH_RESTORE_SESSION_KEY, JSON.stringify(token)); } catch { /* 由 GM 存储补充。 */ }
                location.href = session.initialURL;
            } catch (error) {
                status.textContent = '无法打开历史搜索：' + (error?.message || '未知错误');
                resume.disabled = false;
            }
        });
        const restart = button('重新开始搜索', () => {
            void searchSelected(session.keyword, modal.box, restart, { forceNew: true, filters: session.filters });
        });
        actions.append(resume, restart, button('取消', () => modal.close()));
        modal.box.append(actions, status);
    }
    async function openSearchHistory() {
        const modal = dialog('搜索历史');
        const status = el('p', { class: 's98-status', role: 'status' }, '正在读取搜索历史…');
        const list = el('div', { class: 's98-history-list' });
        modal.box.append(el('p', { class: 's98-help' }, '同一个关键词只保留最近一次搜索。继续上次会恢复筛选条件、已加载结果和翻页位置；重新开始会重新获取结果并覆盖该关键词的旧进度。'), status, list);
        try {
            await searchSessionInitPromise.catch(() => {});
            await sessionSaveChain.catch(() => {});
            const sessions = await listSearchSessions();
            if (!modal.overlay.isConnected) return;
            list.replaceChildren();
            if (!sessions.length) {
                status.textContent = searchSessionError ? '本地搜索历史暂不可用：' + searchSessionError : '暂无搜索历史。完成一次关键词搜索后会自动记录。';
                return;
            }
            status.textContent = '最近 ' + sessions.length + ' 条关键词记录（最多保留 ' + SEARCH_HISTORY_LIMIT + ' 条）。' +
                (searchSessionError ? ' 最新进度保存异常：' + searchSessionError : '');
            for (const session of sessions) {
                const row = el('div', { class: 's98-row s98-history-entry' });
                const open = button(session.keyword, () => openHistoryChoice(session), { class: 's98-history-keyword' });
                const progress = session.mergePages
                    ? '筛选结果第 ' + (session.resultPage || 1) + ' 页'
                    : '已读取原站第 ' + (session.currentPage || 1) + ' 页';
                const details = el('span', { class: 's98-status' },
                    progress + ' · 已缓存 ' + (session.recordCount || 0) + ' 条 · ' +
                    new Date(session.updatedAt || Date.now()).toLocaleString());
                row.append(open, details);
                list.append(row);
            }
        } catch (error) {
            if (!modal.overlay.isConnected) return;
            status.textContent = '读取搜索历史失败：' + (error?.message || '本地数据库不可用');
        }
    }
    function openReadMarkPanel() {
        const modal = dialog('已读标记');
        modal.box.append(el('p', { class: 's98-help' }, '只有点击进入主题或点击“打开原帖”后才自动记录已访问，不提供手动标记主题的按钮。标记状态按主题 ID 跨关键词保留。'));
        modal.box.append(el('p', { class: 's98-status', role: 'status' }, '已自动记录访问主题 ' + visitedTopics.size + ' 条。'));
        const group = el('fieldset', { class: 's98-read-mode-list', role: 'radiogroup', 'aria-label': '已访问主题处理方式' });
        group.append(el('legend', {}, '已访问主题处理方式'));
        const options = [
            ['none', '不做标记', '已访问主题保持正常显示。'],
            ['hide', '直接隐藏', '已访问主题从所有关键词的搜索结果中排除，包括临时显示全部；切换其他模式后会恢复显示。'],
            ['strike', '文字删除线', '保留主题，已访问标题显示删除线。'],
            ['highlight', '文字高亮', '保留主题，已访问标题使用浅黄色背景高亮。'],
        ];
        for (const [mode, title, description] of options) {
            const label = el('label', { class: 's98-read-mode-option' });
            const radio = el('input', { type: 'radio', name: 's98-read-mode', value: mode });
            radio.checked = readMarkMode === mode;
            radio.addEventListener('change', () => setReadMarkMode(mode));
            label.append(radio, el('strong', {}, title), el('span', { class: 's98-help' }, description));
            group.append(label);
        }
        modal.box.append(group);
    }
    function setupSearch() {
        if (!/\/search\.php$/.test(location.pathname)) return true;
        const root = resultRoot(document);
        if (!root) return false; // 搜索首页、登录页、验证页不注入结果控件。
        const items = resultItems(root);
        if (!items.length) return false;
        // 在首次修改原站 DOM 之前验证模板机制，避免失败后原生事件和列表节点丢失。
        const preflight = document.createElement('template');
        preflight.innerHTML = '<li></li>';
        const nativeRootClass = root.className;
        const nativeHost = items[0].parentElement, nativeHostClass = nativeHost?.className;
        const originals = items.map(item => {
            const anchor = document.createComment('s98-native-position');
            item.before(anchor);
            return { item, anchor, className: item.className };
        });
        startupRollback = () => {
            const nativeItems = new Set(originals.map(({ item }) => item));
            // 合并分页已挂载的副本必须先移除，否则恢复原生节点会产生双份主题。
            for (const node of root.querySelectorAll('li.s98-result')) {
                if (!nativeItems.has(node)) node.remove();
            }
            for (const { item, anchor, className } of originals) {
                item.querySelectorAll('.s98-preview-button').forEach(node => node.remove());
                item.className = className;
                if (anchor.parentNode) anchor.replaceWith(item);
            }
            root.className = nativeRootClass;
            if (nativeHost) nativeHost.className = nativeHostClass;
            document.documentElement.classList.remove('s98-merged-pagination');
        };
        startupCommit = () => originals.forEach(({ anchor }) => anchor.remove());
        migrateBoardKeywords();
        const restoreCandidate = readPendingRestore();
        const restoreMatches = !!restoreCandidate && sameSearchSessionURL(restoreCandidate.initialURL, location.href);
        const pendingSearch = restoreMatches ? null : consumePendingSearch(location.href);
        const keywordFromURL = extractSearchKeywordFromURL();
        searchKeyword = restoreMatches ? restoreCandidate.keyword : (pendingSearch?.keyword || keywordFromURL || '');
        searchSessionKey = restoreMatches ? restoreCandidate.key : searchKeyFor(searchKeyword);
        searchStartURL = restoreMatches ? restoreCandidate.initialURL : makeSearchStartURL(location.href);
        searchSessionGeneration = restoreMatches ? (restoreCandidate.generation || '') : (pendingSearch?.generation || '');
        searchSessionCreatedAt = restoreMatches ? (restoreCandidate.createdAt || restoreCandidate.at || 0) : (pendingSearch?.createdAt || pendingSearch?.at || 0);
        if (!searchSessionGeneration) searchSessionGeneration = createSearchSessionGeneration(searchSessionCreatedAt || Date.now());
        if (!searchSessionCreatedAt) searchSessionCreatedAt = preciseTimestamp();
        sessionRestoring = restoreMatches;
        sessionInitializing = !!searchSessionKey;
        sessionHasUserActivity = false;
        if (pendingSearch?.filters && pendingSearch.forceNew) {
            settings = validate({ ...settings, ...pendingSearch.filters }); persist();
        }
        searchRoot = root; resultHost = items[0].parentElement;
        root.classList.add('s98-results'); resultHost.classList.add('s98-result-list');
        updateSourceTotal(document);
        addItems(items);
        if (!records.size) {
            // 当前原站列表不含可识别的主题：保留原生页面，不重复插入占位锚点。
            startupRollback?.();
            startupRollback = startupCommit = null;
            return true;
        }
        toolbar = el('section', { class: 's98 s98-toolbar', 'aria-label': '搜索增强' }); root.before(toolbar);
        footer = el('div', { class: 's98 s98-footer' });
        pageStatus = el('div', { class: 's98-status', role: 'status' });
        loadButton = button('加载下一页', () => { noteSearchSessionActivity(true); loadNextPage(); }); footer.append(pageStatus, loadButton, createResultPager()); root.after(footer);
        nextURL = nextLink(document, location.href); rebuildToolbar(); applyFilters();
        searchSessionInitPromise = initializeSearchSession({ restoreToken: restoreMatches ? restoreCandidate : null, pendingSearch });
        if (!boardCatalog.complete || Date.now() - boardCatalog.updatedAt > BOARD_CACHE_AGE) refreshBoardCatalog();
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(() => scheduleAutoPage(), { rootMargin: '600px' });
            startupObservers.push(observer); observer.observe(footer);
        }
        // 兼容站点或其他脚本后来插入的结果；仅处理新增列表节点。
        const observer = new MutationObserver(mutations => {
            const candidates = new Set();
            for (const mutation of mutations) for (const node of mutation.addedNodes) {
                if (node.nodeType !== 1 || !root.contains(node)) continue;
                if (node.matches('li') && !mountedRecords.has(node)) candidates.add(node);
                else if (!mountedRecords.has(node)) for (const item of node.querySelectorAll('li')) if (!mountedRecords.has(item)) candidates.add(item);
            }
            if (candidates.size && addItems([...candidates])) applyFilters();
        });
        startupObservers.push(observer); observer.observe(root, { childList: true, subtree: true });
        if ('ResizeObserver' in window) new ResizeObserver(() => applyResultLayout()).observe(root);
        return true;
    }

    let searchPopup = null, hashPromise = null, cachedHash = null;
    const SEARCH_MIN_INTERVAL_MS = 3000;
    const SEARCH_ATTEMPT_STORE = '_98enhanced_last_search_attempt_v1:' + location.origin;
    function lastSearchAttemptAt() {
        try {
            const value = Number(GM_getValue(SEARCH_ATTEMPT_STORE, 0));
            return Number.isFinite(value) && value > 0 && value <= Date.now() ? value : 0;
        } catch { return 0; }
    }
    function noteSearchAttempt() {
        const at = Date.now();
        try { GM_setValue(SEARCH_ATTEMPT_STORE, at); } catch { /* 限频记录不可用时仍允许用户搜索。 */ }
        return at;
    }
    async function waitForSearchInterval(onStatus) {
        const remaining = SEARCH_MIN_INTERVAL_MS - (Date.now() - lastSearchAttemptAt());
        if (remaining <= 0) return;
        onStatus?.('原站要求搜索间隔至少3秒，正在等待约 ' + Math.ceil(remaining / 1000) + ' 秒…');
        await new Promise(resolve => setTimeout(resolve, remaining));
    }
    function searchRateLimitError(message) {
        const text = String(message || '').replace(/\s+/g, ' ').trim();
        if (!/频繁|频率|间隔|过快|稍后再|too many|rate.?limit|try again.{0,12}later/i.test(text)) return null;
        let wait = 0;
        for (const match of text.matchAll(/(\d+(?:\.\d+)?)\s*(秒|分钟|小时|seconds?|minutes?|hours?)/gi)) {
            const unit = match[2].toLowerCase();
            wait = Math.max(wait, Number(match[1]) * (/小时|hour/.test(unit) ? 3600000 : /分钟|minute/.test(unit) ? 60000 : 1000));
        }
        return Object.assign(new Error('原站限制访问频率：' + text.slice(0, 160)), {
            retryable: true, rateLimited: true, retryDelayMs: wait || SEARCH_MIN_INTERVAL_MS,
        });
    }
    const currentSearchURL = new URL(location.href);
    if (/\/search\.php$/.test(currentSearchURL.pathname)
        && (currentSearchURL.searchParams.has('searchid') || currentSearchURL.searchParams.has('srchtxt'))) {
        // 结果页本身也是一次原站搜索请求；记录时间以免用户立即再搜触发“3秒后再试”。
        noteSearchAttempt();
    }
    async function getFormHash(force = false, onStatus = null, respectCooldown = false) {
        if (force) cachedHash = null;
        const current = document.querySelector('input[name="formhash"]')?.value;
        if (current && !force) return current;
        if (cachedHash && Date.now() - cachedHash.time < 600000) return cachedHash.value;
        if (hashPromise) return hashPromise;
        hashPromise = (async () => {
            if (respectCooldown) await waitForSearchInterval(onStatus);
            // 热词搜索缺少校验码时，额外读取搜索表单后仍需遵守原站间隔。
            if (respectCooldown) noteSearchAttempt();
            const response = await request(location.origin + '/search.php?mod=forum');
            if (new URL(response.finalUrl || location.href).origin !== location.origin) throw new Error('站点已跳转，请在新站点重新搜索');
            const doc = parse(response.responseText);
            const limited = searchRateLimitError(doc.querySelector('#messagetext, .alert_error, .alert_info')?.textContent);
            if (limited) throw limited;
            const hash = doc.querySelector('input[name="formhash"]')?.value;
            if (!hash) throw new Error('未取得搜索校验码，请确认登录状态');
            cachedHash = { value: hash, time: Date.now() }; return hash;
        })();
        try { return await hashPromise; } finally { hashPromise = null; }
    }
    function searchDestination(response) {
        const doc = parse(response.responseText);
        // 必须先识别限频错误，再信任最终URL；部分原站错误页也会保留searchid参数。
        const limited = searchRateLimitError(doc.querySelector('#messagetext, .alert_error, .alert_info')?.textContent);
        if (limited) throw limited;
        const urls = [response.finalUrl];
        for (const a of doc.querySelectorAll('a[href*="searchid="]')) urls.push(a.getAttribute('href'));
        // 只提取跳转地址，绝不执行响应中的脚本。
        const redirect = response.responseText.match(/(?:location\.href|location)\s*=\s*['"]([^'"]+)['"]/);
        if (redirect) urls.push(redirect[1].replace(/&amp;/g, '&'));
        for (const raw of urls) {
            const href = searchURL(raw, response.finalUrl || location.href);
            if (href && new URL(href).searchParams.has('searchid')) return href;
        }
        const message = doc.querySelector('#messagetext, .alert_error, .alert_info')?.textContent?.trim();
        throw new Error(message?.slice(0, 160) || '搜索没有返回结果地址，可能需要登录、验证或等待搜索间隔');
    }
    function showSearchLoadingPage(target, keyword) {
        if (!target) return () => {};
        try {
            const doc = target.document;
            doc.open();
            doc.write('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>正在搜索</title><style>body{margin:0;background:#111318;color:#e7eaf0;font:16px/1.6 system-ui,"Microsoft YaHei",sans-serif;display:grid;min-height:100vh;place-items:center}main{width:min(520px,calc(100% - 48px));padding:28px;border:1px solid #343945;border-radius:12px;background:#191c23;box-sizing:border-box}.spinner{width:24px;height:24px;border:3px solid #454b59;border-top-color:#82b7ff;border-radius:50%;animation:spin .8s linear infinite}h1{font-size:19px;margin:18px 0 6px}p{color:#b5bdcc;overflow-wrap:anywhere}#s98-search-status{font-size:14px}@keyframes spin{to{transform:rotate(360deg)}}</style><main><div class="spinner" aria-hidden="true"></div><h1>正在搜索热词</h1><p id="s98-search-keyword"></p><p id="s98-search-status" role="status">正在连接原站…</p></main></html>');
            doc.close();
            const word = doc.getElementById('s98-search-keyword');
            if (word) word.textContent = keyword;
            return message => {
                try { const node = doc.getElementById('s98-search-status'); if (node) node.textContent = message; } catch { /* 页面可能已经开始跳转。 */ }
            };
        } catch { return () => {}; }
    }
    function findNativeSearchForm(doc) {
        return [...(doc?.forms || [])].find(form => {
            const input = form.elements?.namedItem('srchtxt');
            return input && !!searchURL(form.action, doc.URL || location.href);
        }) || null;
    }
    function nativeFormHash(form) {
        const doc = form?.ownerDocument;
        const value = form?.elements?.namedItem('formhash')?.value
            || doc?.querySelector('input[name="formhash"]')?.value;
        if (value) return String(value);
        return cachedHash && Date.now() - cachedHash.time < 600000 ? cachedHash.value : '';
    }
    function appendNativeHidden(form, name, value) {
        const input = form.ownerDocument.createElement('input');
        input.type = 'hidden'; input.name = name; input.value = value;
        form.append(input);
    }
    function createNativeHotwordForm(target, sourceForm, keyword) {
        const doc = target.document;
        const action = searchURL(sourceForm.action, sourceForm.ownerDocument?.URL || location.href);
        if (!action) throw new Error('无法确认原站搜索表单地址');
        const hash = nativeFormHash(sourceForm);
        if (!hash) throw new Error('原站搜索表单没有可用的 formhash');
        const form = doc.importNode(sourceForm, true);
        const nativeMethod = String(sourceForm.getAttribute('method') || 'get').toLowerCase();
        form.action = action; form.method = nativeMethod === 'post' ? 'post' : 'get'; form.target = '';
        form.style.display = 'none';
        const field = form.elements.namedItem('srchtxt');
        if (!field) throw new Error('原站搜索表单缺少关键词输入框');
        field.value = keyword;
        const hashField = form.elements.namedItem('formhash');
        if (hashField) hashField.value = hash;
        else appendNativeHidden(form, 'formhash', hash);
        const submitField = [...form.elements].find(control =>
            control.name === 'searchsubmit' && control.tagName === 'INPUT' && control.type === 'hidden');
        if (submitField) submitField.value = 'yes';
        else appendNativeHidden(form, 'searchsubmit', 'yes');
        doc.body.append(form);
        return form;
    }
    function submitNativeForm(target, form) {
        const submit = target.document.defaultView?.HTMLFormElement?.prototype?.submit;
        if (typeof submit === 'function') submit.call(form);
        else form.submit();
    }
    function closeHotwordSearchPopup(popup) {
        if (popup.closest?.('.s98-overlay')) closeDialog?.();
        else popup.remove();
    }
    async function submitHotwordNatively(text, target, popup, updateStatus, options = {}) {
        if (!target) throw new Error('浏览器阻止了新窗口，请允许弹出窗口后重试');
        const pendingOptions = {
            forceNew: options.forceNew !== false,
            filters: options.filters || filterSnapshot(),
        };
        const currentForm = findNativeSearchForm(document);
        if (currentForm && nativeFormHash(currentForm)) {
            await waitForSearchInterval(updateStatus);
            const form = createNativeHotwordForm(target, currentForm, text);
            noteSearchAttempt();
            rememberPendingSearch(text, pendingOptions);
            updateStatus('已通过原站网页表单提交；若原站仍限频，将直接显示原站提示。');
            submitNativeForm(target, form);
            queueHotword(text, options.hotwordSource || 'search');
            closeHotwordSearchPopup(popup);
            return;
        }
        updateStatus('当前页面没有可复用的搜索校验码，正在打开原站搜索表单…');
        await waitForSearchInterval(updateStatus);
        noteSearchAttempt();
        await new Promise((resolve, reject) => {
            let finished = false;
            const fail = error => {
                if (finished) return;
                finished = true;
                try { target.removeEventListener('load', onLoad); } catch { /* 窗口可能已关闭。 */ }
                error.keepTarget = true;
                reject(error);
            };
            const onLoad = async () => {
                try {
                    if (target.closed) throw new Error('搜索窗口已关闭');
                    const doc = target.document;
                    if (doc.URL === 'about:blank') return;
                    target.removeEventListener('load', onLoad);
                    const message = doc.querySelector('#messagetext, .alert_error, .alert_info, #cf-error-details')?.textContent
                        || doc.body?.textContent || '';
                    const limited = searchRateLimitError(message);
                    if (limited) { limited.keepTarget = true; throw limited; }
                    const form = findNativeSearchForm(doc);
                    if (!form || !nativeFormHash(form)) {
                        const error = new Error('原站没有返回可用的搜索表单或 formhash；已保留新窗口供核验');
                        error.keepTarget = true; throw error;
                    }
                    await waitForSearchInterval(updateStatus);
                    const nativeForm = createNativeHotwordForm(target, form, text);
                    noteSearchAttempt();
                    rememberPendingSearch(text, pendingOptions);
                    updateStatus('正在通过原站网页表单提交…');
                    submitNativeForm(target, nativeForm);
                    queueHotword(text, options.hotwordSource || 'search');
                    closeHotwordSearchPopup(popup);
                    finished = true; resolve();
                } catch (error) { fail(error); }
            };
            target.addEventListener('load', onLoad);
            try { target.location.replace(location.origin + '/search.php?mod=forum'); }
            catch (error) { fail(error); }
        });
    }
    async function searchSelected(text, popup, trigger, options = {}) {
        trigger.disabled = true;
        // 在用户点击时创建窗口，避免异步回调被浏览器当作弹窗拦截；立即显示进度，不留空白页。
        let target = null;
        try { target = window.open('about:blank', '_blank'); if (target) target.opener = null; } catch { /* 提供可点击链接 */ }
        const status = el('div', { class: 's98-status', role: 'status' }, '正在搜索…'); popup.append(status);
        const updateLoading = showSearchLoadingPage(target, text);
        const updateStatus = message => { status.textContent = message; updateLoading(message); };
        const fallback = new URL('/search.php?mod=forum', location.origin);
        fallback.searchParams.set('srchtxt', text);
        try {
            if (options.respectCooldown === true) {
                await submitHotwordNatively(text, target, popup, updateStatus, options);
                return;
            }
            let url = null;
            // 原站明确返回限频时最多自动等待后重试一次，不无限重复搜索。
            const respectCooldown = options.respectCooldown === true;
            for (let attempt = 0; attempt < 2; attempt++) {
                try {
                    if (respectCooldown) await waitForSearchInterval(updateStatus);
                    const hash = await getFormHash(false, updateStatus, respectCooldown);
                    if (respectCooldown) await waitForSearchInterval(updateStatus);
                    noteSearchAttempt();
                    const data = new URLSearchParams({ formhash: hash, srchtxt: text, searchsubmit: 'yes' }).toString();
                    updateStatus('正在提交搜索请求…');
                    const response = await request(location.origin + '/search.php?mod=forum', {
                        method: 'POST', data, headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    });
                    url = searchDestination(response);
                    break;
                } catch (error) {
                    const rateLimited = error?.rateLimited || error?.status === 429;
                    if (!respectCooldown || attempt !== 0 || !rateLimited) throw error;
                    const wait = Math.max(SEARCH_MIN_INTERVAL_MS, Number(error.retryDelayMs) || 0) + 250;
                    noteSearchAttempt();
                    updateStatus('原站要求搜索间隔，等待约 ' + Math.ceil(wait / 1000) + ' 秒后自动重试一次…');
                    await new Promise(resolve => setTimeout(resolve, wait));
                }
            }
            if (!url) throw new Error('搜索没有返回结果地址，请重试');
            queueHotword(text, options.hotwordSource || 'search');
            rememberPendingSearch(text, { targetURL: url, forceNew: options.forceNew !== false, filters: options.filters || filterSnapshot() });
            if (target && !target.closed) {
                target.location.replace(url);
                if (popup.closest?.('.s98-overlay')) closeDialog?.(); else popup.remove();
            }
            else { status.textContent = '搜索完成：'; popup.append(el('a', { href: url, target: '_blank', rel: 'noopener' }, '打开搜索结果')); }
        } catch (error) {
            cachedHash = null; trigger.disabled = false;
            updateStatus(error.message);
            if (target && !target.closed && !error?.keepTarget) target.close();
            if (!error?.keepTarget && !popup.querySelector('a')) popup.append(el('a', { href: fallback.href, target: '_blank', rel: 'noopener' }, '打开站内搜索页'));
        } finally { trigger.disabled = false; }
    }
    document.addEventListener('mouseup', e => {
        if (!settings.selectSearch || e.button !== 0 || e.target.closest?.('.s98, input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
        const selection = window.getSelection(); const text = selection?.toString().trim();
        searchPopup?.remove(); searchPopup = null;
        if (!text || text.length < 2 || text.length > 200 || !selection.rangeCount) return;
        if (selection.anchorNode?.parentElement?.closest('.s98, input, textarea, [contenteditable]:not([contenteditable="false"])')) return;
        const popup = el('div', { class: 's98 s98-popup' });
        const trigger = button('搜索选中文字', () => searchSelected(text, popup, trigger));
        popup.append(trigger, el('div', { class: 's98-status' }, text.length > 45 ? `${text.slice(0, 45)}…` : text));
        document.body.append(popup); searchPopup = popup;
        const rect = popup.getBoundingClientRect();
        popup.style.left = `${Math.max(8, Math.min(innerWidth - rect.width - 8, e.clientX))}px`;
        popup.style.top = `${Math.max(8, Math.min(innerHeight - rect.height - 8, e.clientY + 12))}px`;
    });
    document.addEventListener('pointerdown', e => {
        if (searchPopup && !searchPopup.contains(e.target)) { searchPopup.remove(); searchPopup = null; }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { searchPopup?.remove(); searchPopup = null; } });
    let scrollScheduled = false, lastScroll = window.scrollY;
    window.addEventListener('scroll', () => {
        if (scrollScheduled) return;
        scrollScheduled = true;
        requestAnimationFrame(() => {
            scrollScheduled = false;
            if (Math.abs(window.scrollY - lastScroll) > 100) { autoBurst = 0; lastScroll = window.scrollY; }
            scheduleAutoPage(); checkPreviewViewport();
            scheduleSearchSessionSave();
        });
    }, { passive: true });
    window.addEventListener('resize', () => { applyResultLayout(); scheduleAutoPage(); checkPreviewViewport(); });
    setupHotwordForms();
    const startSearchWhenReady = () => {
        if (document.querySelector('.s98-toolbar')) return true;
        try {
            const started = setupSearch();
            if (started) {
                startupCommit?.();
                startupCommit = startupRollback = null;
            }
            return started;
        } catch (error) {
            reportStartupFailure(error);
            return true;
        }
    };
    if (!startSearchWhenReady() && /\/search\.php$/.test(location.pathname)) {
        // 监听原站稍后插入完整结果；一旦初始化或发生错误即停止，避免重复工具栏。
        const pendingObserver = new MutationObserver(() => {
            if (startSearchWhenReady()) pendingObserver.disconnect();
        });
        pendingObserver.observe(document.documentElement, { childList: true, subtree: true });
    }
    setTimeout(() => { try { setupHotwordPanel(); } catch { /* 热搜不影响原站搜索和筛选。 */ } }, 0);
    // 供主脚本「功能设置 → 搜索」页签读写；搜索加强版自身的界面与设置弹窗保持不变。
    window.__bgshSearchEnhancer = {
        STORE: STORE,
        DEFAULTS: function () { return clone(DEFAULTS); },
        getSettings: function () { return clone(settings); },
        previewModes: previewModes,
        resultLayouts: resultLayouts,
        applySettings: function (patch) {
            settings = validate(Object.assign({}, settings, patch || {}));
            persist();
            if (settings.shareHotwords) { try { ensureHotwordInstallSeed(); } catch (e) { /* 忽略热搜种子失败 */ } }
            try { syncHotwordPanel(); } catch (e) { /* 忽略热搜同步失败 */ }
            try { rebuildToolbar(); } catch (e) { /* 工具栏可能尚未创建 */ }
            try { applyFilters(); } catch (e) { /* 非搜索页忽略 */ }
            try { noteSearchSessionActivity(true); } catch (e) { /* 忽略会话记录失败 */ }
        },
        openSettings: function (options) { try { openSettings(options || {}); } catch (e) { /* 忽略 */ } },
        managePresets: function () { try { managePresets(); } catch (e) { /* 忽略 */ } },
        openHotwordSettings: function () { try { openHotwordSettings(); } catch (e) { /* 忽略 */ } }
    };
    } catch (error) { reportStartupFailure(error); }
})();
    // #endregion
    // #region 115 离线推送（内嵌：98堂-115离线助手 v3.0.0）
    // 来源：98堂-115离线助手 v3.0.0（作者 Mr-jello，Apache-2.0 许可）。完整内嵌，界面已统一为主脚本橙黄风格。
    // 悬浮入口与独立设置弹窗已移除；配置统一并入主设置「📤 115推送」页签，通过 window.__bgsh115 桥接读写。
    // 整体用 try/catch 隔离：115 模块若初始化异常，仅跳过 115 推送，不影响主脚本其余功能。
    try {
(function () {
  "use strict";

  // 主脚本以 *://*/* 匹配，这里自行限定只在论坛站点或 115.com 运行。
  var TM115_FORUM_HOST = /(^|\.)(sehuatang\.(net|org)|30fjp\.com|dmn12\.vip|jq2t4\.com|kpqq4\.com|xo6c5\.com|md5cr\.com|98t\.la)$/i;
  var TM115_ON_115 = /(^|\.)115\.com$/i.test(location.hostname);
  if (!TM115_ON_115 && !TM115_FORUM_HOST.test(location.hostname)) return;

  const config = {
    webDownloadFolderId: GM_getValue("webDownloadFolderId", ""),
    botDownloadUrl: GM_getValue("botDownloadUrl", ""),

    signUrl: "https://115.com/?ct=offline&ac=space&_=",
    addTaskUrl: "https://115.com/web/lixian/?ct=lixian&ac=add_task_url",
    addTaskUrls: "https://115.com/web/lixian/?ct=lixian&ac=add_task_urls",
    getUserUrl: "https://webapi.115.com/offine/downpath",

    addFolderUrl: "https://webapi.115.com/files/add",
    listFilesUrl: "https://webapi.115.com/files",

    enableAutoFolderByTitle: GM_getValue("enableAutoFolderByTitle", true),

    pushExtractUrl: "https://webapi.115.com/files/push_extract",
    extractInfoUrl: "https://webapi.115.com/files/extract_info",
    addExtractFileUrl: "https://webapi.115.com/files/add_extract_file",
    deleteFileUrl: "https://webapi.115.com/rb/delete",

    enableDeleteArchiveAfterExtract: GM_getValue(
      "enableDeleteArchiveAfterExtract",
      false,
    ),

    enableAutoExtractAfterDownload: GM_getValue(
      "enableAutoExtractAfterDownload",
      false,
    ),

    // 推送成功后，延迟多久开始第一次自动解压监控
    autoExtractStartDelaySec:
      Number(GM_getValue("autoExtractStartDelaySec", 10)) || 10,

    // 自动解压监控最多启动几轮
    // 每一轮都会去检查当前标题文件夹里有没有压缩包
    autoExtractStartRetryCount:
      Number(GM_getValue("autoExtractStartRetryCount", 3)) || 3,

    // 每一轮中，等待压缩包出现的检查次数
    autoExtractPollCount: Number(GM_getValue("autoExtractPollCount", 3)) || 3,

    // 每次等待压缩包出现的间隔秒数
    autoExtractPollIntervalSec:
      Number(GM_getValue("autoExtractPollIntervalSec", 20)) || 20,

    // 解压释放进度轮询，保持原来即可
    extractProgressPollCount:
      Number(GM_getValue("extractProgressPollCount", 80)) || 80,

    extractProgressPollIntervalSec:
      Number(GM_getValue("extractProgressPollIntervalSec", 10)) || 10,

    extractPassword: GM_getValue("extractPassword", ""),

    // 未手动填写密码时，自动从当前帖子正文识别解压密码
    enableAutoExtractPassword: GM_getValue(
      "enableAutoExtractPassword",
      true,
    ),

    // 压缩包根层只有一个文件夹时，直接将其内容解压到标题目录（避免双层嵌套）
    enableUnwrapSingleFolder: GM_getValue("enableUnwrapSingleFolder", false),
  };

  const requireCookieNames = ["UID", "CID", "SEID"];

  const TITLE_CLEAN_CONFIG = {
    defaultRemoveWords: ["【ED2K】", "【自转】", "【自整理】", "压缩包"],
    defaultMaxLength: 80,
  };

  function uniqueArray(arr) {
    return Array.from(new Set(arr.filter(Boolean)));
  }

  function encodeForm(data) {
    const parts = [];

    Object.keys(data).forEach((key) => {
      const value = data[key];

      if (Array.isArray(value)) {
        value.forEach((item) => {
          parts.push(
            `${encodeURIComponent(key)}=${encodeURIComponent(item == null ? "" : String(item))}`,
          );
        });
      } else {
        parts.push(
          `${encodeURIComponent(key)}=${encodeURIComponent(value == null ? "" : String(value))}`,
        );
      }
    });

    return parts.join("&");
  }

  function gmRequest(options) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        ...options,
        onload: (res) => resolve(res),
        onerror: (err) => reject(err),
        ontimeout: () => reject(new Error("请求超时")),
      });
    });
  }

  async function gmJsonRequest(options) {
    const res = await gmRequest(options);

    try {
      return JSON.parse(res.responseText || res.response || "{}");
    } catch (e) {
      throw new Error("接口返回不是有效 JSON");
    }
  }

  function list115Cookies() {
    return new Promise((resolve) => {
      if (
        typeof GM_cookie === "undefined" ||
        typeof GM_cookie.list !== "function"
      ) {
        resolve([]);
        return;
      }

      GM_cookie.list({ domain: ".115.com" }, function (cookieInfos, error) {
        resolve(error ? [] : cookieInfos || []);
      });
    });
  }

  async function get115CookieValue(name) {
    const cookies = await list115Cookies();
    const cookie = cookies.find((item) => item.name === name && item.value);
    return cookie ? String(cookie.value).trim() : "";
  }

  function extract115UserIDFromUidCookie(uidCookie) {
    const value = String(uidCookie || "").trim();
    if (!value) return "";

    const match = value.match(/^\d+/);
    return match ? match[0] : value;
  }

  function notify(message) {
    customNotify(message);

    try {
      if (
        typeof GM_notification === "function" &&
        typeof message === "string"
      ) {
        GM_notification({
          title: "115 归档下载",
          text: message,
          timeout: 3000,
        });
      }
    } catch (e) {}
  }

  function decodeHtmlEntities(text) {
    if (!text) return "";

    const textarea = document.createElement("textarea");
    textarea.innerHTML = text;
    return textarea.value;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function getPostTitle() {
    const selectors = [
      "#thread_subject",
      "h1.ts #thread_subject",
      "h1.ts",
      "h1",
      ".thread-title",
      ".post-title",
      ".title",
    ];

    for (const selector of selectors) {
      const el = document.querySelector(selector);

      if (el && el.textContent && el.textContent.trim()) {
        return el.textContent.trim();
      }
    }

    return (document.title || "未命名任务").trim();
  }

  // 读取当前帖子正文纯文本（用于识别解压密码）
  function getPostContentText() {
    const selectors = [
      "#postlist [id^='postmessage_']",
      "[id^='postmessage_']",
      ".pcb .t_f",
      ".plc .t_f",
      "#postlist .t_f",
    ];

    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el && el.textContent && el.textContent.trim()) {
        return el.textContent;
      }
    }

    return document.body ? document.body.innerText || "" : "";
  }

  // 站点密码固定包含域名 www.98t.la，据此作为识别锚点
  const PASSWORD_DOMAIN_RE = /www\.98t\.la/i;
  const PASSWORD_TOKEN_RE =
    /[A-Za-z0-9@._%!#$^&*+\-]*www\.98t\.la[A-Za-z0-9@._%!#$^&*+\-]*/i;
  // 强关键词优先级高于泛化的「密码」
  const PASSWORD_STRONG_KEYWORD_RE =
    /(解压密码|解压密碼|解压口令|压缩密码|压缩包密码|解压码)/;
  const PASSWORD_KEYWORD_RE = /密码/;

  function cleanExtractedPassword(value) {
    let v = String(value || "").trim();
    v = v.replace(/^[「『“"'（(【\[<]+/, "");
    v = v.replace(/[」』”"'）)】\]>，。；、,;]+$/, "");
    return v.trim();
  }

  // 从单行中取出含域名的密码串；无则返回空串
  function pickPasswordFromLine(line) {
    if (!PASSWORD_DOMAIN_RE.test(line)) return "";
    const m = line.match(PASSWORD_TOKEN_RE);
    return m ? cleanExtractedPassword(m[0]) : "";
  }

  // 从帖子正文自动识别解压密码；未识别到返回空串
  function extractArchivePasswordFromPost() {
    try {
      const text = getPostContentText();
      if (!text) return "";

      const lines = text.split(/[\r\n]+/);

      // 1) 优先匹配「解压密码」等强关键词所在行
      for (const line of lines) {
        if (!PASSWORD_STRONG_KEYWORD_RE.test(line)) continue;
        const pwd = pickPasswordFromLine(line);
        if (pwd) return pwd;
      }

      // 2) 退而匹配任意含「密码」的行
      for (const line of lines) {
        if (!PASSWORD_KEYWORD_RE.test(line)) continue;
        const pwd = pickPasswordFromLine(line);
        if (pwd) return pwd;
      }

      // 3) 关键词所在行的后续 1~2 行内出现密码（应对换行书写）
      for (let i = 0; i < lines.length; i++) {
        if (
          !PASSWORD_STRONG_KEYWORD_RE.test(lines[i]) &&
          !PASSWORD_KEYWORD_RE.test(lines[i])
        ) {
          continue;
        }

        const end = Math.min(i + 2, lines.length - 1);
        for (let j = i + 1; j <= end; j++) {
          const pwd = pickPasswordFromLine(lines[j]);
          if (pwd) return pwd;
        }
      }
    } catch (e) {}

    return "";
  }

  // 解压密码候选（按优先级）：帖子自动识别优先，其次手动「默认解压密码」
  function getExtractPasswordCandidates() {
    const list = [];

    if (config.enableAutoExtractPassword) {
      const auto = extractArchivePasswordFromPost();
      if (auto) list.push(auto);
    }

    const manual = String(config.extractPassword || "").trim();
    if (manual) list.push(manual);

    return uniqueArray(list);
  }

  function sanitizeFolderName(title) {
    return sanitizeFolderNamePreview(
      title,
      GM_getValue("titleRemoveWords", ""),
      GM_getValue("titleMaxLength", TITLE_CLEAN_CONFIG.defaultMaxLength),
    );
  }

  function sanitizeFolderNamePreview(
    title,
    userRemoveWordsText,
    maxLengthValue,
  ) {
    let name = title || "未命名任务";

    try {
      name = name.normalize("NFKC");
    } catch (e) {}

    TITLE_CLEAN_CONFIG.defaultRemoveWords.forEach((word) => {
      name = name.split(word).join("");
    });

    const userRemoveWords = String(userRemoveWordsText || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    userRemoveWords.forEach((word) => {
      name = name.split(word).join("");
    });

    name = name.replace(/\d+\s*配额/gi, "");

    try {
      name = name.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "");
    } catch (e) {}

    name = name.replace(/\//g, "");
    name = name.replace(/[\\:*?"<>|]/g, " ");
    name = name.replace(/[~`!@#$%^&+=\[\]{};'"，。！？、…￥（）()《》]/g, " ");
    name = name.replace(/【\s+/g, "【");
    name = name.replace(/\s+】/g, "】");
    name = name.replace(/【\s*】/g, "");
    name = name.replace(/\s+/g, " ").trim();

    const maxLength =
      Number(maxLengthValue) || TITLE_CLEAN_CONFIG.defaultMaxLength;

    if (name.length > maxLength) {
      name = name.slice(0, maxLength).trim();
    }

    return name || "未命名任务";
  }

  let _linksCache = { href: "", links: [] };

  function extractLinksFromPage() {
    if (_linksCache.href === location.href && _linksCache.links.length > 0) {
      return _linksCache.links;
    }

    let rawLinks = [];

    const codeBlocks = document.querySelectorAll(
      '.blockcode [id*="code_"], .blockcode',
    );

    codeBlocks.forEach((code) => {
      const text = code.textContent || "";
      rawLinks = rawLinks.concat(matchLinks(text));
    });

    if (rawLinks.length === 0 && document.body) {
      rawLinks = matchLinks(document.body.innerText || "");
    }

    const normalizedLinks = rawLinks
      .map((link) => normalizeDownloadLink(link))
      .filter(Boolean);

    const uniqueLinks = uniqueArray(normalizedLinks);
    const result = uniqueLinks.filter((link) => isValidDownloadLink(link));

    _linksCache = { href: location.href, links: result };

    return result;
  }

  function matchLinks(text) {
    if (!text) return [];

    const normalizedText = decodeHtmlEntities(text)
      .replace(/\u200B/g, "")
      .replace(/\u200C/g, "")
      .replace(/\u200D/g, "")
      .replace(/\uFEFF/g, "");

    const links = [];

    const magnetLinks =
      normalizedText.match(/magnet:\?[^\s<>"'，。；、]+/gi) || [];
    links.push(...magnetLinks);

    // 兼容多条 ed2k 链接首尾相连、中间无分隔符的情况：把「下一个 ed2k://」也作为边界，
    // 否则惰性匹配会一路吞到最后一个 |/，把多条链接并成一条。
    const ed2kRegex =
      /ed2k:\/\/\|file\|[\s\S]*?\|\/(?=$|\s|[<>"'，。；、\])】）)]|ed2k:\/\/)/gi;
    const ed2kLinks = normalizedText.match(ed2kRegex) || [];
    links.push(...ed2kLinks);

    return links;
  }

  function normalizeDownloadLink(link) {
    let value = decodeHtmlEntities(String(link || ""));

    value = value
      .replace(/\u200B/g, "")
      .replace(/\u200C/g, "")
      .replace(/\u200D/g, "")
      .replace(/\uFEFF/g, "")
      .trim();

    value = value.replace(/[)\]】》>，。；;、]+$/g, "");

    if (/^magnet:\?/i.test(value)) {
      value = value.replace(/&amp;/gi, "&");
    }

    if (/^ed2k:\/\//i.test(value)) {
      value = value.replace(/\s+/g, "%20");
    }

    return value;
  }

  function isValidDownloadLink(link) {
    if (!link) return false;

    if (/^magnet:\?/i.test(link)) {
      return /[?&]xt=/i.test(link);
    }

    if (/^ed2k:\/\//i.test(link)) {
      return /^ed2k:\/\/\|file\|.+\|\d+\|[a-f0-9]{32}\|\/$/i.test(link);
    }

    return false;
  }

  async function get115UserID() {
    const cachedUserID = GM_getValue("X_userID", "");

    if (cachedUserID) return cachedUserID;

    const uidFromCookie = extract115UserIDFromUidCookie(
      await get115CookieValue("UID"),
    );

    if (uidFromCookie) {
      GM_setValue("X_userID", uidFromCookie);
      return uidFromCookie;
    }

    const resData = await gmJsonRequest({
      method: "GET",
      url: config.getUserUrl,
    });

    if (!resData.state) {
      throw new Error("获取 115 用户信息失败，请确认已经登录 115");
    }

    const userID =
      resData.data && resData.data[0] ? resData.data[0].user_id : "";

    if (!userID) {
      throw new Error("获取 115 用户信息失败：未找到 user_id");
    }

    GM_setValue("X_userID", userID);
    return userID;
  }

  async function get115SignData(timeout) {
    const res = await gmRequest({
      method: "GET",
      url: config.signUrl + timeout,
      headers: {
        Accept: "application/json, text/javascript, */*; q=0.01",
        "X-Requested-With": "XMLHttpRequest",
        Origin: "https://115.com",
      },
    });

    if ((res.responseText || "").includes("<html")) {
      throw new Error("还没有登录 115，或者登录状态已经失效");
    }

    let signData;

    try {
      signData = JSON.parse(res.responseText || res.response || "{}");
    } catch (e) {
      throw new Error("获取 115 签名失败：返回不是有效 JSON");
    }

    if (!signData.sign) {
      throw new Error("获取 115 签名失败：sign 为空");
    }

    return {
      sign: signData.sign,
      time: signData.time || timeout,
    };
  }

  async function list115Files(cid, limit = 115) {
    const url =
      `${config.listFilesUrl}?aid=1&cid=${encodeURIComponent(cid)}` +
      `&o=user_ptime&asc=0&offset=0&show_dir=1&limit=${limit}` +
      `&natsort=1&record_open_time=1&format=json`;

    const resData = await gmJsonRequest({
      method: "GET",
      url,
    });

    if (!resData.state && !Array.isArray(resData.data)) {
      throw new Error(resData.error || resData.msg || "读取 115 目录失败");
    }

    return Array.isArray(resData.data) ? resData.data : [];
  }

  async function findChildFolder(parentCid, folderName) {
    const files = await list115Files(parentCid, 1150);

    const hit = files.find((item) => {
      const name = item.n || item.name || item.file_name || "";
      const isFolder = item.cid && !item.fid && !item.pc && !item.sha;

      return isFolder && String(name) === String(folderName);
    });

    return hit ? String(hit.cid) : "";
  }

  async function create115Folder(parentCid, folderName) {
    parentCid = String(parentCid || "").trim();
    folderName = String(folderName || "").trim();

    if (!parentCid) {
      throw new Error("父目录 ID 为空，请检查设置");
    }

    if (!folderName) {
      throw new Error("标题文件夹名称为空");
    }

    const existsCid = await findChildFolder(parentCid, folderName);

    if (existsCid) {
      return existsCid;
    }

    const body = encodeForm({
      pid: parentCid,
      cname: folderName,
    });

    const resData = await gmJsonRequest({
      method: "POST",
      url: config.addFolderUrl,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Accept: "application/json, text/javascript, */*; q=0.01",
        "X-Requested-With": "XMLHttpRequest",
        Origin: "https://115.com",
      },
      data: body,
    });

    if (!resData.state) {
      const retryCid = await findChildFolder(parentCid, folderName);

      if (retryCid) {
        return retryCid;
      }

      throw new Error(resData.error || resData.msg || "创建标题文件夹失败");
    }

    const cid =
      resData.cid ||
      resData.file_id ||
      resData.id ||
      resData.folder_id ||
      (resData.data &&
        (resData.data.cid ||
          resData.data.file_id ||
          resData.data.id ||
          resData.data.folder_id));

    if (cid) {
      return String(cid);
    }

    const createdCid = await findChildFolder(parentCid, folderName);

    if (createdCid) {
      return createdCid;
    }

    throw new Error(
      "标题文件夹创建成功，但未能获取新目录 ID，已停止提交离线任务",
    );
  }

  async function addWebTorrents(urls, options = {}) {
    if (!config.webDownloadFolderId) {
      throw new Error("请先设置 115 父目录 ID");
    }

    if (!urls || urls.length === 0) {
      throw new Error("没有可提交的有效链接");
    }

    const parentFolderId = String(config.webDownloadFolderId).trim();
    const folderName = String(options.folderName || "").trim();

    const timeout = Date.now();
    const userID = await get115UserID();
    const signData = await get115SignData(timeout);

    let targetFolderId = parentFolderId;
    let targetFolderName = "";

    if (config.enableAutoFolderByTitle) {
      if (!folderName) {
        throw new Error("清洗后的标题为空，无法创建标题文件夹");
      }

      targetFolderName = folderName;
      targetFolderId = await create115Folder(parentFolderId, targetFolderName);

      if (!targetFolderId || targetFolderId === parentFolderId) {
        throw new Error(
          `标题文件夹 cid 异常，已停止提交任务。parentFolderId=${parentFolderId}, targetFolderId=${targetFolderId}`,
        );
      }
    }

    const isSingle = urls.length === 1;

    const encodedUrls = isSingle
      ? `url=${encodeURIComponent(urls[0])}`
      : urls
          .map((url, index) => `url[${index}]=${encodeURIComponent(url)}`)
          .join("&");

    const baseParams = encodeForm({
      uid: userID,
      sign: signData.sign,
      time: signData.time,
      wp_path_id: targetFolderId,
      savepath: "",
    });

    const body = `${baseParams}&${encodedUrls}`;

    const resData = await gmJsonRequest({
      method: "POST",
      url: isSingle ? config.addTaskUrl : config.addTaskUrls,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Accept: "application/json, text/javascript, */*; q=0.01",
        "X-Requested-With": "XMLHttpRequest",
        Origin: "https://115.com",
      },
      data: body,
    });

    if (isSingle) {
      if (resData.state === false) {
        throw new Error(
          `${resData.error_msg || resData.error || "添加离线任务失败"}；链接：${urls[0]}`,
        );
      }

      scheduleAutoExtractMonitor(
        targetFolderId,
        targetFolderName || "指定目录",
      );

      return targetFolderName
        ? `添加成功：${targetFolderName}，已启动自动解压监控`
        : "添加成功：指定目录，已启动自动解压监控";
    }

    const result = Array.isArray(resData.result) ? resData.result : [];

    if (!result.length && resData.state === false) {
      throw new Error(
        resData.error_msg || resData.error || "批量添加离线任务失败",
      );
    }

    const messages = result.map((item, index) => {
      if (item.state === true) {
        return targetFolderName
          ? `链接 ${index + 1}：添加成功 → ${targetFolderName}`
          : `链接 ${index + 1}：添加成功`;
      }

      return `链接 ${index + 1}：添加失败：${item.error_msg || item.error || "未知错误"}`;
    });

    scheduleAutoExtractMonitor(targetFolderId, targetFolderName || "指定目录");

    return messages.length
      ? messages
      : `批量添加完成：${targetFolderName || "指定目录"}`;
  }

  async function addBotTorrents(urls) {
    if (!/^(http|https):\/\/.+(\/)?$/i.test(config.botDownloadUrl)) {
      throw new Error("Bot 下载地址格式不正确");
    }

    const url =
      (config.botDownloadUrl.endsWith("/")
        ? config.botDownloadUrl
        : config.botDownloadUrl + "/") + "ghs/addTaskUrls";

    const formData = new FormData();
    formData.append("urls", JSON.stringify(urls));

    const res = await gmRequest({
      method: "POST",
      url,
      data: formData,
    });

    if (res.status !== 200) {
      throw new Error("请检查 Bot 下载地址是否正确");
    }

    const text = res.responseText || "";

    // 优先尝试解析 JSON，避免 try/catch 嵌套吞掉业务错误
    let json = null;
    try {
      json = JSON.parse(text);
    } catch (_) {}

    if (json !== null) {
      if (json.success || json.state) {
        return json.message || "Bot 添加成功";
      }
      throw new Error(json.message || json.error || "Bot 添加失败");
    }

    if (text.includes("成功")) return "添加" + text;
    throw new Error(text || "Bot 添加失败");
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function get115ItemName(item) {
    return item.n || item.name || item.file_name || "";
  }

  function get115PickCode(item) {
    return item.pc || item.pick_code || item.pickcode || "";
  }

  function get115FileId(item) {
    return item.fid || item.file_id || item.id || "";
  }

  function isArchiveFileItem(item) {
    const name = get115ItemName(item);
    const pickCode = get115PickCode(item);

    if (!name) return false;

    const isArchive =
      /\.(zip|rar|7z|tar|gz|bz2|xz)$/i.test(name) ||
      /\.part0*1\.rar$/i.test(name) ||
      /\.001$/i.test(name);

    if (!isArchive) return false;

    if (!pickCode) {
      extractStatus("发现疑似压缩包，但没有识别到 pick_code", {
        name,
        rawItem: item,
      });
      return false;
    }

    return true;
  }

  function isExtractInfoDir(item) {
    return Number(item.size || 0) === 0 && !item.ico;
  }

  function getExtractEntryName(item) {
    return item.file_name || item.name || item.n || "";
  }

  // 提交解析请求；返回 115 的原始响应，供调用方判断密码是否被接受
  async function tryStartArchiveParse(pickCode, password) {
    const body = encodeForm({
      pick_code: pickCode,
      secret: password || "",
    });

    return await gmJsonRequest({
      method: "POST",
      url: config.pushExtractUrl,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Accept: "*/*",
        "X-Requested-With": "XMLHttpRequest",
        Origin: "https://115.com",
        Referer: "https://115.com/",
      },
      data: body,
    });
  }

  // 轮询单个密码的解析进度，成功返回 true，超时抛错
  async function pollArchiveParsed(pickCode) {
    const maxCount = config.extractProgressPollCount;
    const intervalMs = config.extractProgressPollIntervalSec * 1000;

    for (let i = 0; i < maxCount; i++) {
      const url = `${config.pushExtractUrl}?pick_code=${encodeURIComponent(pickCode)}`;

      const resData = await gmJsonRequest({
        method: "GET",
        url,
        headers: {
          Accept: "*/*",
          Referer: "https://115.com/",
        },
      });

      if (!resData.state) {
        throw new Error(
          resData.message || resData.error || "压缩包解析状态查询失败",
        );
      }

      const status = resData.data && resData.data.extract_status;
      const unzipStatus = status ? Number(status.unzip_status) : 0;
      const progress = status ? Number(status.progress || 0) : 0;

      extractStatus(`压缩包解析进度：${progress}%`);
      notify(`压缩包解析中：${progress}%`);

      if (unzipStatus === 4 && progress >= 100) {
        extractStatus("压缩包解析完成");
        return true;
      }

      await sleep(intervalMs);
    }

    throw new Error("压缩包解析超时");
  }

  // 依次尝试候选密码：帖子识别优先，其次默认密码；前一个解析失败才试下一个
  async function waitArchiveParsed(pickCode) {
    extractStatus("开始解析压缩包");

    const candidates = getExtractPasswordCandidates();
    // 无候选密码时，仍以空密码尝试一次，保持原有行为
    const passwordList = candidates.length ? candidates : [""];

    let lastError = null;

    for (let i = 0; i < passwordList.length; i++) {
      const password = passwordList[i];
      const total = passwordList.length;

      if (password) {
        extractStatus(`尝试解压密码（${i + 1}/${total}）：${password}`);
      } else {
        extractStatus("未提供解压密码，尝试无密码解析");
      }

      try {
        const startRes = await tryStartArchiveParse(pickCode, password);

        // 密码错误时 115 直接返回 state=false，立即切换到下一个候选密码
        if (startRes && startRes.state === false) {
          const msg = startRes.message || startRes.error || "密码不正确";
          lastError = new Error(msg);
          extractStatus(`该密码不可用：${msg}`);
          continue;
        }

        return await pollArchiveParsed(pickCode);
      } catch (e) {
        lastError = e;
        extractStatus(`解析失败：${(e && e.message) || e}`);
      }
    }

    throw lastError || new Error("压缩包解析失败");
  }

  async function getArchiveRootEntries(pickCode) {
    const url =
      `${config.extractInfoUrl}?pick_code=${encodeURIComponent(pickCode)}` +
      `&file_name=&paths=${encodeURIComponent("文件")}` +
      `&page_count=999`;

    extractStatus("读取压缩包根目录", {
      url,
    });

    const resData = await gmJsonRequest({
      method: "GET",
      url,
      headers: {
        Accept: "*/*",
        Referer: "https://115.com/",
      },
    });

    const listCount =
      resData.data && Array.isArray(resData.data.list)
        ? resData.data.list.length
        : 0;

    extractStatus(`读取压缩包内容：${listCount} 项`, resData);

    if (!resData.state) {
      throw new Error(resData.message || resData.error || "读取压缩包内容失败");
    }

    const list =
      resData.data && Array.isArray(resData.data.list) ? resData.data.list : [];

    if (!list.length) {
      throw new Error("压缩包内容为空，或无法读取压缩包根目录");
    }

    return list;
  }

  // 读取压缩包内某个子目录的条目列表，用于「展开单层文件夹」
  async function getArchiveSubEntries(pickCode, subFolderName) {
    const url =
      `${config.extractInfoUrl}?pick_code=${encodeURIComponent(pickCode)}` +
      `&file_name=${encodeURIComponent(subFolderName)}` +
      `&paths=${encodeURIComponent("\u6587\u4ef6/" + subFolderName)}` +
      `&page_count=999`;

    extractStatus(`\u8bfb\u53d6\u5b50\u76ee\u5f55\uff1a${subFolderName}`, {
      url,
    });

    const resData = await gmJsonRequest({
      method: "GET",
      url,
      headers: {
        Accept: "*/*",
        Referer: "https://115.com/",
      },
    });

    if (!resData.state) {
      throw new Error(
        resData.message ||
          resData.error ||
          `\u8bfb\u53d6\u5b50\u76ee\u5f55 ${subFolderName} \u5931\u8d25`,
      );
    }

    const list =
      resData.data && Array.isArray(resData.data.list) ? resData.data.list : [];

    extractStatus(
      `\u5b50\u76ee\u5f55 "${subFolderName}" \u5171 ${list.length} \u9879`,
    );

    return list;
  }

  function buildExtractBody(
    pickCode,
    targetFolderId,
    entries,
    paths = "\u6587\u4ef6",
  ) {
    const params = {
      pick_code: pickCode,
      to_pid: targetFolderId,
      paths,
    };

    const extractDirs = [];
    const extractFiles = [];

    entries.forEach((item) => {
      const name = getExtractEntryName(item);
      if (!name) return;

      if (isExtractInfoDir(item)) {
        extractDirs.push(name);
      } else {
        extractFiles.push(name);
      }
    });

    if (!extractDirs.length && !extractFiles.length) {
      throw new Error("未找到可解压的文件或目录");
    }

    if (extractDirs.length) {
      params["extract_dir[]"] = extractDirs;
    }

    if (extractFiles.length) {
      params["extract_file[]"] = extractFiles;
    }

    return encodeForm(params);
  }

  async function delete115File(parentCid, fileItem) {
    const name = get115ItemName(fileItem);
    const fid = get115FileId(fileItem);

    if (!fid) {
      throw new Error(`无法删除压缩包，缺少 fid：${name}`);
    }

    const body = encodeForm({
      pid: parentCid,
      ignore_warn: 1,
      "fid[0]": fid,
    });

    extractStatus(`准备删除原压缩包：${name}`);

    const resData = await gmJsonRequest({
      method: "POST",
      url: config.deleteFileUrl,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Accept: "application/json, text/javascript, */*; q=0.01",
        "X-Requested-With": "XMLHttpRequest",
        Origin: "https://115.com",
        Referer: "https://115.com/",
      },
      data: body,
    });

    if (!resData.state) {
      throw new Error(
        resData.error || resData.message || `删除原压缩包失败：${name}`,
      );
    }

    extractStatus(`已删除原压缩包：${name}`);
    notify(`已删除原压缩包：${name}`);

    return true;
  }

  async function submitExtractTask(
    pickCode,
    targetFolderId,
    entries,
    paths = "\u6587\u4ef6",
  ) {
    const body = buildExtractBody(pickCode, targetFolderId, entries, paths);

    extractStatus(`提交解压任务：${entries.length} 项`);

    const resData = await gmJsonRequest({
      method: "POST",
      url: config.addExtractFileUrl,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "*/*",
        Referer: "https://115.com/",
      },
      data: body,
    });

    extractStatus("add_extract_file POST 返回", resData);

    if (!resData.state) {
      throw new Error(resData.message || resData.error || "提交解压任务失败");
    }

    const extractId = resData.data && resData.data.extract_id;

    if (!extractId) {
      throw new Error("提交解压任务成功，但没有返回 extract_id");
    }

    return String(extractId);
  }

  async function waitExtractDone(extractId) {
    const maxCount = config.extractProgressPollCount;
    const intervalMs = config.extractProgressPollIntervalSec * 1000;

    extractStatus("开始查询解压释放进度");

    for (let i = 0; i < maxCount; i++) {
      const url = `${config.addExtractFileUrl}?extract_id=${encodeURIComponent(extractId)}`;

      const resData = await gmJsonRequest({
        method: "GET",
        url,
        headers: {
          Accept: "*/*",
          Referer: "https://115.com/",
        },
      });

      if (!resData.state) {
        throw new Error(resData.message || resData.error || "查询解压进度失败");
      }

      const percent = Number((resData.data && resData.data.percent) || 0);

      extractStatus(`解压进度：${percent}%`);
      notify(`正在解压：${percent}%`);

      if (percent >= 100) {
        extractStatus("解压释放完成");
        return true;
      }

      await sleep(intervalMs);
    }

    throw new Error("解压进度等待超时");
  }

  async function extractArchiveToCurrentFolder(archiveItem, targetFolderId) {
    const name = get115ItemName(archiveItem);
    const pickCode = get115PickCode(archiveItem);

    if (!pickCode) {
      throw new Error(`压缩包缺少 pick_code：${name}`);
    }

    notify(`准备解压：${name}`);

    await waitArchiveParsed(pickCode);

    const rootEntries = await getArchiveRootEntries(pickCode);

    let finalEntries = rootEntries;
    let finalPaths = "\u6587\u4ef6";

    if (
      config.enableUnwrapSingleFolder &&
      rootEntries.length === 1 &&
      isExtractInfoDir(rootEntries[0])
    ) {
      const wrapperName = getExtractEntryName(rootEntries[0]);
      extractStatus(
        `\u68c0\u6d4b\u5230\u5355\u5c42\u6587\u4ef6\u5939 "${wrapperName}"\uff0c\u5c55\u5f00\u5185\u5bb9\u76f4\u63a5\u89e3\u538b\u5230\u5f53\u524d\u76ee\u5f55`,
      );
      const subEntries = await getArchiveSubEntries(pickCode, wrapperName);
      if (subEntries.length > 0) {
        finalEntries = subEntries;
        finalPaths = "\u6587\u4ef6/" + wrapperName;
      } else {
        extractStatus(
          `\u5b50\u76ee\u5f55 "${wrapperName}" \u4e3a\u7a7a\uff0c\u9000\u56de\u6839\u5c42\u89e3\u538b`,
        );
      }
    }

    const extractId = await submitExtractTask(
      pickCode,
      targetFolderId,
      finalEntries,
      finalPaths,
    );

    await waitExtractDone(extractId);

    notify(`解压完成：${name}`);
    extractStatus(`解压完成：${name}`);

    if (config.enableDeleteArchiveAfterExtract) {
      try {
        await delete115File(targetFolderId, archiveItem);
      } catch (e) {
        extractStatus(`删除原压缩包失败：${name}，${e.message || e}`);
        notify(`删除原压缩包失败：${name}\n${e.message || e}`);
      }
    }

    return true;
  }

  async function waitArchivesInFolder(folderCid) {
    const maxCount = Number(config.autoExtractPollCount) || 3;
    const intervalMs = (Number(config.autoExtractPollIntervalSec) || 20) * 1000;

    for (let i = 0; i < maxCount; i++) {
      extractStatus(`检查压缩包：第 ${i + 1}/${maxCount} 次`);

      const files = await list115Files(folderCid, 1150);
      const archives = files.filter(isArchiveFileItem);

      if (archives.length > 0) {
        extractStatus(`发现 ${archives.length} 个压缩包`);
        return archives;
      }

      if (i < maxCount - 1) {
        extractStatus(
          `暂未发现压缩包，${Math.round(intervalMs / 1000)} 秒后继续`,
        );
        await sleep(intervalMs);
      }
    }

    return [];
  }

  // 记录正在监控的目录 cid，防止同一目录被重复启动多套轮询器
  const _activeExtractMonitors = new Set();

  function scheduleAutoExtractMonitor(folderCid, folderName) {
    if (!config.enableAutoExtractAfterDownload || !folderCid) return;

    if (_activeExtractMonitors.has(folderCid)) {
      extractStatus(
        `自动解压监控已在运行，跳过重复启动：${folderName || folderCid}`,
      );
      return;
    }

    _activeExtractMonitors.add(folderCid);

    const delaySec = Number(config.autoExtractStartDelaySec) || 10;
    const retryCount = Number(config.autoExtractStartRetryCount) || 3;

    extractStatus(`自动解压已准备：${folderName || folderCid}`);
    extractStatus(`${delaySec} 秒后开始检查压缩包，最多启动 ${retryCount} 轮`);

    let currentRound = 0;

    const run = () => {
      currentRound += 1;

      extractStatus(`开始第 ${currentRound}/${retryCount} 轮自动解压检查`);

      autoExtractArchivesInFolder(folderCid, folderName || "指定目录")
        .then((foundAndHandled) => {
          if (foundAndHandled) {
            extractStatus("自动解压流程完成");
            _activeExtractMonitors.delete(folderCid);
            return;
          }

          if (currentRound < retryCount) {
            extractStatus(`本轮未发现压缩包，${delaySec} 秒后重试`);
            setTimeout(run, delaySec * 1000);
          } else {
            extractStatus("未发现可解压压缩包，自动解压监控结束");
            _activeExtractMonitors.delete(folderCid);
          }
        })
        .catch((e) => {
          extractStatus(`自动解压失败：${e.message || e}`);
          notify("自动解压失败：" + (e.message || e));
          _activeExtractMonitors.delete(folderCid);
        });
    };

    setTimeout(run, delaySec * 1000);
  }

  async function autoExtractArchivesInFolder(folderCid, folderName) {
    extractStatus(`检查目录：${folderName || folderCid}`);

    const archives = await waitArchivesInFolder(folderCid);

    if (!archives.length) {
      return false;
    }

    extractStatus(`进入解压队列：${archives.length} 个压缩包`);

    for (let i = 0; i < archives.length; i++) {
      const archive = archives[i];
      const name = get115ItemName(archive);

      try {
        extractStatus(
          `解压 ${i + 1}/${archives.length}：${name}${config.enableDeleteArchiveAfterExtract ? "，完成后将删除原压缩包" : ""}`,
        );
        await extractArchiveToCurrentFolder(archive, folderCid);
        extractStatus(`解压完成：${name}`);
      } catch (e) {
        extractStatus(`解压失败：${name}，${e.message || e}`);
      }
    }

    return true;
  }

  function injectTm115Styles() {
    if (document.getElementById("tm115_ui_styles")) return;

    const style = document.createElement("style");
    style.id = "tm115_ui_styles";
    style.textContent = `
      .tm115-card {
        margin: 12px 0;
        padding: 14px;
        border: 1px solid rgba(247, 151, 30, .38);
        border-radius: 12px;
        background: linear-gradient(180deg, #fffaf1, #fff);
        box-shadow: 0 8px 22px rgba(247, 151, 30, .12);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, "Microsoft YaHei", sans-serif;
        color: #333;
      }

      .tm115-card-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
        font-size: 15px;
        font-weight: 800;
        color: #c47a1a;
      }

      .tm115-pill {
        display: inline-flex;
        align-items: center;
        padding: 3px 8px;
        border-radius: 999px;
        background: #fff2dc;
        color: #a3620a;
        font-size: 12px;
        font-weight: 700;
      }

      .tm115-preview-box {
        padding: 10px 12px;
        border-radius: 10px;
        background: #fff;
        border: 1px dashed rgba(247, 151, 30, .45);
        line-height: 1.7;
        word-break: break-all;
      }

      .tm115-preview-label {
        color: #777;
        font-size: 12px;
        margin-right: 6px;
      }

      .tm115-preview-path {
        color: #c47a1a;
        font-weight: 800;
      }

      .tm115-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
      }

      .tm115-btn {
        border: none;
        border-radius: 9px;
        padding: 8px 13px;
        cursor: pointer;
        font-size: 13px;
        font-weight: 800;
        color: #3d2a1a;
        background: linear-gradient(135deg, #f7971e, #ffd200);
        box-shadow: 0 4px 15px rgba(247, 151, 30, .3);
        transition: transform .14s ease, opacity .14s ease, box-shadow .14s ease;
      }

      .tm115-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 8px 30px rgba(247, 151, 30, .4);
      }

      .tm115-btn.secondary {
        background: linear-gradient(135deg, #8a8a8a, #5a5a5a);
        color: #fff;
        box-shadow: 0 4px 12px rgba(0,0,0,.18);
      }

      .tm115-btn.ghost {
        color: #c47a1a;
        background: #fffaf1;
        border: 1px solid rgba(247, 151, 30, .45);
        box-shadow: none;
      }

      .tm115-btn:disabled {
        opacity: .45;
        cursor: not-allowed;
        transform: none;
        box-shadow: none;
      }

      /* Cookie 登录弹窗（沿用主脚本橙黄风格） */
      .tm115-modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        background: linear-gradient(135deg, #f7971e, #ffd200);
        color: #3d2a1a;
        border-radius: 18px 18px 0 0;
      }

      .tm115-modal-title {
        font-size: 16px;
        font-weight: 900;
      }

      .tm115-modal-close {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: none;
        cursor: pointer;
        background: rgba(255,255,255,.35);
        color: #3d2a1a;
        font-size: 20px;
        line-height: 30px;
      }

      .tm115-modal-body {
        padding: 16px 18px 18px;
      }

      .tm115-field {
        margin-bottom: 14px;
      }

      .tm115-field label {
        display: block;
        margin-bottom: 6px;
        font-weight: 800;
        font-size: 13px;
        color: #333;
      }

      .tm115-input,
      .tm115-textarea {
        box-sizing: border-box;
        width: 100%;
        border: 1px solid #ddd;
        border-radius: 10px;
        padding: 10px 11px;
        outline: none;
        font-size: 13px;
        transition: border-color .15s ease, box-shadow .15s ease;
      }

      .tm115-textarea {
        min-height: 92px;
        resize: vertical;
        line-height: 1.55;
      }

      .tm115-input:focus,
      .tm115-textarea:focus {
        border-color: #f7971e;
        box-shadow: 0 0 0 3px rgba(247, 151, 30, .16);
      }

      .tm115-modal-footer {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding-top: 4px;
      }

      .tm115-txt-btn {
        display: inline-block;
        margin-left: 8px;
        padding: 1px 8px;
        border-radius: 4px;
        border: 1px solid #f7971e;
        color: #c47a1a;
        font-size: 11px;
        cursor: pointer;
        user-select: none;
        vertical-align: middle;
        background: transparent;
        transition: background .15s, color .15s;
      }
      .tm115-txt-btn:hover {
        background: linear-gradient(135deg, #f7971e, #ffd200);
        color: #3d2a1a;
      }

      .tm115-txt-panel {
        position: absolute;
        z-index: 999999;
        width: 520px;
        max-height: 480px;
        display: flex;
        flex-direction: column;
        border-radius: 10px;
        background: #fff;
        box-shadow: 0 8px 32px rgba(0,0,0,.22);
        border: 1px solid #e5e7eb;
        font-size: 13px;
        overflow: hidden;
      }
      .tm115-txt-panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 12px;
        background: #f9fafb;
        border-bottom: 1px solid #e5e7eb;
        gap: 8px;
        flex-shrink: 0;
      }
      .tm115-txt-panel-title {
        font-weight: 600;
        color: #374151;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        flex: 1;
        min-width: 0;
      }
      .tm115-txt-panel-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .tm115-txt-panel-close {
        background: none;
        border: none;
        cursor: pointer;
        font-size: 16px;
        color: #9ca3af;
        line-height: 1;
        padding: 2px 4px;
        border-radius: 4px;
      }
      .tm115-txt-panel-close:hover { background: #f3f4f6; color: #374151; }
      .tm115-txt-panel-links {
        padding: 8px 12px;
        flex: 1;
        overflow-y: auto;
      }
      .tm115-txt-panel-section-title {
        font-size: 11px;
        color: #6b7280;
        margin-bottom: 4px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: .04em;
      }
      .tm115-txt-link-item {
        font-size: 12px;
        color: #374151;
        padding: 2px 0;
        word-break: break-all;
        font-family: Consolas, Monaco, monospace;
      }
    `;

    document.head.appendChild(style);
  }

  // ─────────────────────────────────────────────────────────────

  function initArchiveAttachmentPreview() {
    if (location.hostname.includes("115.com")) return;

    document.querySelectorAll('a[href*="mod=attachment"]').forEach((link) => {
      if (link.dataset.tm115ArchiveDone) return;

      const rawName =
        (link.innerText || link.textContent || "").trim() ||
        decodeURIComponent(link.href.split("?")[0].split("/").pop());

      const ext = rawName.split(".").pop().toLowerCase();
      if (ext !== "zip") return;

      link.dataset.tm115ArchiveDone = "true";

      const btn = document.createElement("span");
      btn.className = "tm115-txt-btn";
      btn.textContent = "解析压缩包";
      btn.title =
        "下载 ZIP 压缩包，解析内部 TXT / XLSX 中的 magnet / ed2k 链接";

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (btn._panel && document.body.contains(btn._panel)) {
          btn._panel.remove();
          btn._panel = null;
          btn.textContent = "解析压缩包";
          return;
        }

        if (typeof zip === "undefined" || !zip.ZipReader) {
          notify("请重新安装脚本并刷新页面（首次需要加载 zip.js 库）");
          return;
        }

        btn.textContent = "解析中…";
        fetchZipAndShowPanel(link.href, btn, rawName);
      });

      link.after(btn);
    });
  }

  async function fetchZipAndShowPanel(
    href,
    btn,
    archiveName,
    password,
    _cachedBuffer,
  ) {
    try {
      // 下载压缩包（有缓存则复用，避免重复下载）
      const buffer =
        _cachedBuffer ||
        (await new Promise((resolve, reject) => {
          GM_xmlhttpRequest({
            method: "GET",
            url: href,
            responseType: "arraybuffer",
            timeout: 60000,
            headers: { Referer: location.href },
            onload: (r) =>
              r.status >= 200 && r.status < 300
                ? resolve(r.response)
                : reject(new Error(`HTTP ${r.status}`)),
            onerror: () => reject(new Error("网络错误")),
            ontimeout: () => reject(new Error("下载超时")),
          });
        }));

      // 使用 zip.js 解析（支持 AES / ZipCrypto 加密）
      const reader = new zip.ZipReader(
        new zip.Uint8ArrayReader(new Uint8Array(buffer)),
        { useWebWorkers: false },
      );
      let entries;
      try {
        entries = await reader.getEntries();
      } catch (e) {
        await reader.close().catch(() => {});
        throw e;
      }

      // 检测是否含加密文件，提前弹密码框（避免逐文件报错）
      const hasEncrypted = entries.some((e) => !e.directory && e.encrypted);
      if (hasEncrypted && !password) {
        await reader.close().catch(() => {});
        showZipPasswordDialog(archiveName, null, (pwd) => {
          if (pwd !== null) {
            btn.textContent = "解析中…";
            fetchZipAndShowPanel(href, btn, archiveName, pwd, buffer);
          }
        });
        return;
      }

      const allLinks = [];
      const fileResults = [];
      const opts = password ? { password } : {};

      for (const entry of entries) {
        if (entry.directory) continue;
        const path = entry.filename;
        const ext = path.split(".").pop().toLowerCase();

        if (ext === "txt") {
          let text = "";
          try {
            text = await entry.getData(new zip.TextWriter("utf-8"), opts);
            if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
          } catch {
            try {
              const buf = await entry.getData(new zip.Uint8ArrayWriter(), opts);
              text = new TextDecoder("gbk").decode(buf);
            } catch {
              continue;
            }
          }
          const links = uniqueArray(
            matchLinks(text)
              .map(normalizeDownloadLink)
              .filter(isValidDownloadLink),
          );
          allLinks.push(...links);
          fileResults.push({ name: path, count: links.length });
        } else if (ext === "xlsx") {
          if (typeof XLSX === "undefined") {
            fileResults.push({ name: path, count: 0 });
            continue;
          }
          let buf;
          try {
            buf = await entry.getData(new zip.Uint8ArrayWriter(), opts);
          } catch {
            continue;
          }
          const wb = XLSX.read(buf, { type: "array" });
          let text = "";
          wb.SheetNames.forEach((s) => {
            const ws = wb.Sheets[s];
            const ref = ws["!ref"];
            if (!ref) return;
            const range = XLSX.utils.decode_range(ref);
            for (let R = range.s.r; R <= range.e.r; R++) {
              for (let C = range.s.c; C <= range.e.c; C++) {
                const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })];
                if (cell && cell.v != null) text += String(cell.v) + "\n";
              }
            }
          });
          const links = uniqueArray(
            matchLinks(text)
              .map(normalizeDownloadLink)
              .filter(isValidDownloadLink),
          );
          allLinks.push(...links);
          fileResults.push({ name: path, count: links.length });
        }
      }

      await reader.close().catch(() => {});

      const finalLinks = uniqueArray(allLinks);
      const sources = fileResults
        .filter((f) => f.count > 0)
        .map((f) => `${f.name}(${f.count})`)
        .join(", ");
      const displayName = sources ? `${archiveName} → ${sources}` : archiveName;

      showTxtLinkPanel(finalLinks, displayName, btn, "解析压缩包");
    } catch (err) {
      btn.textContent = "解析压缩包";
      const msg = (err.message || "").toLowerCase();
      // zip.js 密码错误："invalid password" / "bad crc-32" 等
      const isPasswordErr =
        msg.includes("password") ||
        msg.includes("invalid") ||
        msg.includes("encrypted") ||
        msg.includes("crc");
      if (isPasswordErr) {
        showZipPasswordDialog(
          archiveName,
          password ? "密码错误，请重新输入" : null,
          (pwd) => {
            if (pwd !== null) {
              btn.textContent = "解析中…";
              fetchZipAndShowPanel(href, btn, archiveName, pwd, _cachedBuffer);
            }
          },
        );
      } else {
        notify(`压缩包解析失败：${err.message}`);
      }
    }
  }

  function showZipPasswordDialog(fileName, hint, onConfirm) {
    const overlay = document.createElement("div");
    Object.assign(overlay.style, {
      position: "fixed",
      inset: "0",
      background: "rgba(0,0,0,.45)",
      zIndex: "2147483647",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    });

    const box = document.createElement("div");
    Object.assign(box.style, {
      background: "#fff",
      borderRadius: "8px",
      padding: "20px 24px",
      minWidth: "320px",
      boxShadow: "0 8px 32px rgba(0,0,0,.25)",
      fontFamily: "system-ui,sans-serif",
    });

    const hintHtml = hint
      ? `<div style="font-size:12px;color:#e4393c;margin-bottom:10px">${hint}</div>`
      : "";

    box.innerHTML = `
      <div style="font-weight:600;font-size:14px;margin-bottom:8px;color:#222">压缩包需要密码</div>
      <div style="font-size:12px;color:#666;margin-bottom:10px;word-break:break-all">${fileName}</div>
      ${hintHtml}
      <input type="password" placeholder="请输入解压密码"
        style="width:100%;box-sizing:border-box;padding:7px 10px;border:1px solid #ccc;border-radius:4px;font-size:13px;outline:none;margin-bottom:14px">
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button data-cancel style="padding:6px 16px;border:1px solid #ccc;background:#f5f5f5;border-radius:4px;cursor:pointer;font-size:13px">取消</button>
        <button data-ok style="padding:6px 16px;border:none;background:#e4393c;color:#fff;border-radius:4px;cursor:pointer;font-size:13px">确定</button>
      </div>
    `;

    const input = box.querySelector("input");
    const cancelBtn = box.querySelector("[data-cancel]");
    const okBtn = box.querySelector("[data-ok]");

    function close(val) {
      overlay.remove();
      onConfirm(val);
    }

    cancelBtn.addEventListener("click", () => close(null));
    okBtn.addEventListener("click", () => close(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") close(input.value);
      if (e.key === "Escape") close(null);
    });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close(null);
    });

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    setTimeout(() => input.focus(), 50);
  }

  // ── TXT 附件解析 ──────────────────────────────────────────────

  function initTxtAttachmentPreview() {
    // 仅在论坛页运行，跳过 115.com 本身
    if (location.hostname.includes("115.com")) return;

    document
      .querySelectorAll('a[href*="mod=attachment"], a[href*=".txt"]')
      .forEach((link) => {
        if (link.dataset.tm115TxtDone) return;

        // 获取文件名：优先链接文本，其次 href 路径末尾
        const rawName =
          (link.innerText || link.textContent || "").trim() ||
          decodeURIComponent(link.href.split("?")[0].split("/").pop());

        if (!rawName.toLowerCase().endsWith(".txt")) return;

        link.dataset.tm115TxtDone = "true";

        const btn = document.createElement("span");
        btn.className = "tm115-txt-btn";
        btn.textContent = "解析链接";
        btn.title = "下载 TXT 附件，提取 magnet / ed2k 链接并推送到 115";

        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();

          if (btn._panel && document.body.contains(btn._panel)) {
            btn._panel.remove();
            btn._panel = null;
            btn.textContent = "解析链接";
            return;
          }

          btn.textContent = "加载中…";
          fetchTxtAndShowPanel(link.href, btn, rawName);
        });

        link.after(btn);
      });
  }

  function fetchTxtAndShowPanel(href, btn, fileName) {
    GM_xmlhttpRequest({
      method: "GET",
      url: href,
      responseType: "arraybuffer",
      timeout: 20000,
      headers: { Referer: location.href },
      onload(res) {
        if (res.status < 200 || res.status >= 300) {
          btn.textContent = "加载失败";
          notify(`TXT 附件加载失败：HTTP ${res.status}`);
          return;
        }

        let text = "";
        try {
          text = new TextDecoder("utf-8", { fatal: true }).decode(res.response);
        } catch {
          try {
            text = new TextDecoder("gbk").decode(res.response);
          } catch {
            text = new TextDecoder("utf-8", { fatal: false }).decode(
              res.response,
            );
          }
        }
        // 去掉 BOM
        if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

        const links = uniqueArray(
          matchLinks(text)
            .map(normalizeDownloadLink)
            .filter(isValidDownloadLink),
        );

        showTxtLinkPanel(links, fileName, btn);
      },
      onerror() {
        btn.textContent = "加载失败";
        notify("TXT 附件请求出错");
      },
      ontimeout() {
        btn.textContent = "加载失败";
        notify("TXT 附件请求超时");
      },
    });
  }

  function showTxtLinkPanel(links, fileName, btn, resetLabel = "解析链接") {
    btn.textContent = "关闭面板";

    const panel = document.createElement("div");
    panel.className = "tm115-txt-panel";

    const linkListHtml =
      links.length > 0
        ? links
            .map(
              (l) => `<div class="tm115-txt-link-item">${escapeHtml(l)}</div>`,
            )
            .join("")
        : '<div class="tm115-txt-link-item" style="color:#9ca3af">未找到有效的 magnet / ed2k 链接</div>';

    panel.innerHTML = `
      <div class="tm115-txt-panel-header">
        <span class="tm115-txt-panel-title" title="${escapeHtml(fileName)}">${escapeHtml(fileName)}</span>
        <div class="tm115-txt-panel-actions">
          ${
            links.length > 0 && config.webDownloadFolderId
              ? `<button class="tm115-btn" type="button" id="tm115_txt_push">推送 ${links.length} 个链接</button>`
              : ""
          }
          <button class="tm115-btn" type="button" id="tm115_txt_copy" style="background:#f3f4f6;color:#374151;border-color:#e5e7eb">复制链接</button>
          <button class="tm115-txt-panel-close" type="button" title="关闭">✕</button>
        </div>
      </div>
      <div class="tm115-txt-panel-links">
        <div class="tm115-txt-panel-section-title">识别到的下载链接（${links.length} 个）</div>
        ${linkListHtml}
      </div>
    `;

    document.body.appendChild(panel);

    // 定位到按钮正下方
    const rect = btn.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft =
      window.pageXOffset || document.documentElement.scrollLeft;
    const leftPos = Math.min(
      rect.left + scrollLeft,
      Math.max(10, window.innerWidth - 530),
    );
    panel.style.top = `${rect.bottom + scrollTop + 6}px`;
    panel.style.left = `${leftPos}px`;

    btn._panel = panel;

    panel
      .querySelector(".tm115-txt-panel-close")
      .addEventListener("click", () => {
        panel.remove();
        btn._panel = null;
        btn.textContent = resetLabel;
      });

    panel.querySelector("#tm115_txt_copy")?.addEventListener("click", () => {
      if (!links.length) {
        notify("没有找到有效链接");
        return;
      }
      GM_setClipboard(links.join("\n"));
      notify(`已复制 ${links.length} 个链接`);
    });

    panel.querySelector("#tm115_txt_push")?.addEventListener("click", () => {
      handleLinks(links, addWebTorrents);
    });
  }

  // ─────────────────────────────────────────────────────────────

  function findLinksAndCreateButtons() {
    const links = extractLinksFromPage();

    if (!links.length) return;

    createDownloadButtons(links);
  }

  function createDownloadButtons(links) {
    if (document.getElementById("tm115_download_buttons")) return;

    const blockcode = document.querySelector(".blockcode");
    if (!blockcode) return;

    const rawTitle = getPostTitle();
    const cleanTitle = sanitizeFolderName(rawTitle);

    const container = document.createElement("div");
    container.id = "tm115_download_buttons";
    container.className = "tm115-card";

    container.innerHTML = `
      <div class="tm115-card-title">
        <span>115 归档下载</span>
        <span class="tm115-pill">${links.length} 个有效链接</span>
      </div>

      <div class="tm115-preview-box">
        <div>
          <span class="tm115-preview-label">原始标题</span>
          ${escapeHtml(rawTitle)}
        </div>
        <div>
          <span class="tm115-preview-label">保存目录</span>
          <span class="tm115-preview-path">${escapeHtml(cleanTitle)}</span>
        </div>
        <div>
          <span class="tm115-preview-label">父目录 ID</span>
          ${escapeHtml(config.webDownloadFolderId || "未设置")}
        </div>
      </div>

      <div class="tm115-actions" id="tm115_action_area"></div>
    `;

    const actionArea = container.querySelector("#tm115_action_area");

    if (config.webDownloadFolderId) {
      const webButton = createStyledButton("Web 下载到标题文件夹");
      webButton.addEventListener("click", () =>
        handleLinks(links, addWebTorrents),
      );
      actionArea.appendChild(webButton);
    } else {
      const setButton = createStyledButton("先设置 115 父目录");
      setButton.addEventListener("click", openMainSettings);
      actionArea.appendChild(setButton);
    }

    if (config.botDownloadUrl) {
      const botButton = createStyledButton("Bot 下载", "secondary");
      botButton.addEventListener("click", () =>
        handleLinks(links, addBotTorrents),
      );
      actionArea.appendChild(botButton);
    }

    const copyTitleButton = createStyledButton("复制清洗后标题", "ghost");
    copyTitleButton.addEventListener("click", () => {
      GM_setClipboard(cleanTitle);
      notify("已复制清洗后标题");
    });
    actionArea.appendChild(copyTitleButton);

    const copyLinksButton = createStyledButton("复制有效链接", "ghost");
    copyLinksButton.addEventListener("click", () => {
      GM_setClipboard(links.join("\n"));
      notify(`已复制 ${links.length} 个有效链接`);
    });
    actionArea.appendChild(copyLinksButton);

    const settingsButton = createStyledButton("打开设置", "ghost");
    settingsButton.addEventListener("click", openMainSettings);
    actionArea.appendChild(settingsButton);

    blockcode.parentNode.insertBefore(container, blockcode);
  }

  function createStyledButton(text, type = "primary") {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.className = "tm115-btn";

    if (type === "secondary") {
      button.classList.add("secondary");
    }

    if (type === "ghost") {
      button.classList.add("ghost");
    }

    return button;
  }

  function openMainSettings() {
    if (typeof window.__bgshOpenSettings === "function") {
      window.__bgshOpenSettings("tab-115");
    }
  }

  // 同步写入 GM 存储和运行时 config 对象，新增配置项只需在此处调用一次
  function saveConfig(key, value) {
    GM_setValue(key, value);
    config[key] = value;
  }

  function ensureExtractStatusPanel() {
    let panel = document.getElementById("tm115_extract_status_panel");

    if (panel) return panel;

    panel = document.createElement("div");
    panel.id = "tm115_extract_status_panel";
    panel.style.cssText = `
    position: fixed;
    right: 24px;
    bottom: 92px;
    z-index: 999998;
    width: 420px;
    max-height: 360px;
    overflow: auto;
    background: linear-gradient(180deg, #fffaf1, #fff);
    color: #3d2a1a;
    border: 1px solid rgba(247, 151, 30, .38);
    border-radius: 14px;
    box-shadow: 0 12px 34px rgba(247, 151, 30, .22);
    font-size: 12px;
    line-height: 1.6;
    padding: 12px;
    display: none;
    font-family: Consolas, Monaco, "Microsoft YaHei", monospace;
  `;

    panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
      <strong style="font-size:13px;color:#c47a1a;">115 自动解压状态</strong>
      <button id="tm115_extract_status_clear" style="
        border:none;
        border-radius:8px;
        padding:3px 8px;
        cursor:pointer;
        background: linear-gradient(135deg, #f7971e, #ffd200);
        color:#3d2a1a;
        font-weight:700;
        font-size:12px;
      ">清空</button>
    </div>
    <div id="tm115_extract_status_body"></div>
  `;

    document.body.appendChild(panel);

    panel
      .querySelector("#tm115_extract_status_clear")
      .addEventListener("click", () => {
        const body = panel.querySelector("#tm115_extract_status_body");
        if (body) body.innerHTML = "";
      });

    return panel;
  }

  function extractStatus(message, data) {
    const panel = ensureExtractStatusPanel();
    const body = panel.querySelector("#tm115_extract_status_body");

    panel.style.display = "block";

    const time = new Date().toLocaleTimeString();
    const line = document.createElement("div");
    line.style.cssText = `
    border-top: 1px solid rgba(247, 151, 30, .2);
    padding: 6px 0;
    word-break: break-all;
    white-space: pre-wrap;
  `;

    line.textContent = `[${time}] ${message}`;
    body.appendChild(line);

    const MAX_LOG_LINES = 100;
    while (body.children.length > MAX_LOG_LINES) {
      body.removeChild(body.firstChild);
    }

    panel.scrollTop = panel.scrollHeight;

    // 面板只展示关键信息，详细数据只留给 Console
    if (data !== undefined) {
      try {
        console.log("[115自动解压详情]", message, data);
      } catch (e) {}
    }
  }

  // 提示统一改用主脚本的 Toast，样式与主脚本保持一致
  function customNotify(message) {
    const text = Array.isArray(message) ? message.join(" ") : String(message);
    if (typeof showToast === "function") {
      showToast(text, "info", 4200);
      return;
    }
    console.log("[115]", text);
  }

  function handleLinks(links, addUrlFunction) {
    const rawTitle = getPostTitle();
    const cleanTitle = sanitizeFolderName(rawTitle);

    addUrlFunction(links, {
      rawTitle,
      folderName: cleanTitle,
    })
      .then((res) => customNotify(res))
      .catch((error) => {
        customNotify("添加链接失败：" + (error.message || error));
      });
  }

  function showCookie() {
    GM_cookie.list({ domain: ".115.com" }, function (cookieInfos, error) {
      if (!error) {
        const cookieOutputs = [];

        cookieInfos.forEach(function (cookieInfo) {
          if (requireCookieNames.includes(cookieInfo.name)) {
            cookieOutputs.push(`${cookieInfo.name}=${cookieInfo.value}`);
          }
        });

        alert(
          `Cookie 信息为：\n---------------------------\n${cookieOutputs.join("\n")}\n---------------------------\n内容已复制到剪切板！`,
        );

        GM_setClipboard(`${cookieOutputs.join(";")};`);
      } else {
        alert("获取 cookie 失败，请检查当前 Tampermonkey 是否支持 GM_cookie");
      }
    });
  }

  function initCopyCookieButton() {
    const btnGroupDiv = document.querySelector('div.left-tvf[rel="left_tvf"]');

    if (btnGroupDiv && !document.getElementById("tm115_copy_cookie")) {
      const copyButton = document.createElement("a");
      copyButton.id = "tm115_copy_cookie";
      copyButton.href = "javascript:;";
      copyButton.className = "button btn-line btn-upload";
      copyButton.innerHTML =
        '<i class="icon-operate ifo-copy"></i><span>复制Cookie</span>';
      copyButton.addEventListener("click", showCookie);
      btnGroupDiv.appendChild(copyButton);
    }
  }

  function getRequireFieldFromCookie(requireFields, cookie) {
    const resMap = new Map();

    if (!cookie) return resMap;

    const cookies = cookie.split(";");

    cookies.forEach(function (item) {
      const cookieItem = item.trim();
      if (!cookieItem) return;

      const index = cookieItem.indexOf("=");
      if (index <= 0) return;

      const key = cookieItem.slice(0, index).trim();
      const value = cookieItem.slice(index + 1).trim();

      if (requireFields.includes(key)) {
        resMap.set(key, value);
      }
    });

    return resMap;
  }

  function handleCookieLogin(requireCookieMap, validDuration) {
    requireCookieMap.forEach((value, key) => {
      GM_cookie.delete(
        { name: key, domain: ".115.com", path: "/" },
        function () {
          GM_cookie.set(
            {
              name: key,
              value,
              domain: ".115.com",
              path: "/",
              secure: false,
              httpOnly: false,
              expirationDate:
                Math.floor(Date.now() / 1000) + 60 * 60 * 24 * validDuration,
            },
            function (error) {
              if (error) {
                alert(
                  `设置 Cookie：[${key}] 失败，请检查当前 Tampermonkey 是否支持 GM_cookie`,
                );
              }
            },
          );
        },
      );
    });

    setTimeout(function () {
      location.reload();
    }, 1000);
  }

  function showCookieLoginDialog() {
    injectTm115Styles();

    // 移除残留实例
    document.getElementById("tm115_cookie_modal")?.remove();
    document.getElementById("tm115_cookie_mask")?.remove();

    const mask = document.createElement("div");
    mask.id = "tm115_cookie_mask";
    mask.style.cssText =
      "position:fixed;inset:0;z-index:999998;background:rgba(0,0,0,.38);backdrop-filter:blur(3px);";

    const modal = document.createElement("div");
    modal.id = "tm115_cookie_modal";
    modal.style.cssText = [
      "position:fixed",
      "left:50%",
      "top:50%",
      "transform:translate(-50%,-50%)",
      "z-index:999999",
      "width:min(460px,calc(100vw - 32px))",
      "border-radius:18px",
      "background:#fff",
      "box-shadow:0 22px 60px rgba(0,0,0,.26)",
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,"Microsoft YaHei",sans-serif',
      "color:#222",
    ].join(";");

    modal.innerHTML = `
      <div class="tm115-modal-header">
        <div class="tm115-modal-title">使用 Cookie 登录</div>
        <button type="button" class="tm115-modal-close" id="tm115_cookie_modal_close">×</button>
      </div>
      <div class="tm115-modal-body">
        <div class="tm115-field">
          <label for="tm115_cookie_input">Cookie（需包含 ${escapeHtml(requireCookieNames.join("、"))}）</label>
          <textarea id="tm115_cookie_input" class="tm115-textarea" placeholder="UID=xxx; CID=xxx; SEID=xxx" style="min-height:72px;"></textarea>
          <div id="tm115_cookie_error" style="color:#d42f2f;font-size:12px;margin-top:5px;display:none;"></div>
        </div>
        <div class="tm115-field">
          <label for="tm115_cookie_days">Cookie 有效天数</label>
          <input id="tm115_cookie_days" class="tm115-input" type="number" min="1" max="365" value="30">
        </div>
        <div class="tm115-modal-footer">
          <button type="button" class="tm115-btn" id="tm115_cookie_confirm">确认登录</button>
          <button type="button" class="tm115-btn secondary" id="tm115_cookie_cancel">取消</button>
        </div>
      </div>
    `;

    document.body.appendChild(mask);
    document.body.appendChild(modal);

    const close = () => {
      mask.remove();
      modal.remove();
    };

    modal
      .querySelector("#tm115_cookie_modal_close")
      .addEventListener("click", close);
    modal
      .querySelector("#tm115_cookie_cancel")
      .addEventListener("click", close);
    mask.addEventListener("click", close);

    modal
      .querySelector("#tm115_cookie_confirm")
      .addEventListener("click", () => {
        const cookieText = modal
          .querySelector("#tm115_cookie_input")
          .value.trim();
        const errorEl = modal.querySelector("#tm115_cookie_error");
        const requireCookieMap = getRequireFieldFromCookie(
          requireCookieNames,
          cookieText,
        );

        if (requireCookieMap.size !== requireCookieNames.length) {
          errorEl.textContent = `Cookie 需包含 [${requireCookieNames.join(", ")}]，请重新填写！`;
          errorEl.style.display = "block";
          return;
        }

        const validDuration =
          parseInt(modal.querySelector("#tm115_cookie_days").value, 10) || 30;

        close();
        handleCookieLogin(requireCookieMap, validDuration);
      });
  }

  function initCookieLoginButton() {
    const loginFooter = document.querySelector(
      'div.login-footer[rel="login_footer"]',
    );

    if (loginFooter && !document.getElementById("tm115_cookie_login")) {
      const splitField = document.createElement("i");
      splitField.textContent = "|";

      const loginButton = document.createElement("a");
      loginButton.id = "tm115_cookie_login";
      loginButton.textContent = "使用 Cookie 登录";
      loginButton.href = "javascript:;";
      loginButton.addEventListener("click", showCookieLoginDialog);

      loginFooter.insertBefore(splitField, loginFooter.firstElementChild);
      loginFooter.insertBefore(loginButton, loginFooter.firstElementChild);
    }
  }

  function init() {
    injectTm115Styles();
    findLinksAndCreateButtons();
    initTxtAttachmentPreview();
    initArchiveAttachmentPreview();
    initCookieLoginButton();
    initCopyCookieButton();
  }

  window.tm115ExtractDebug = {
    list115Files,
    waitArchivesInFolder,
    autoExtractArchivesInFolder,
    extractArchiveToCurrentFolder,
    waitArchiveParsed,
    getArchiveRootEntries,
    submitExtractTask,
    waitExtractDone,
    isArchiveFileItem,
    get115ItemName,
    get115PickCode,
  };

  // 供主脚本「⚙️ 功能设置 → 📤 115推送」页签读写配置
  window.__bgsh115 = {
    openSettings: openMainSettings,
    getState() {
      return {
        webDownloadFolderId: config.webDownloadFolderId || "",
        botDownloadUrl: config.botDownloadUrl || "",
        titleRemoveWords: GM_getValue("titleRemoveWords", ""),
        titleMaxLength: Number(GM_getValue("titleMaxLength", 80)) || 80,
        enableAutoFolderByTitle: !!config.enableAutoFolderByTitle,
        enableAutoExtractAfterDownload: !!config.enableAutoExtractAfterDownload,
        enableDeleteArchiveAfterExtract:
          !!config.enableDeleteArchiveAfterExtract,
        enableUnwrapSingleFolder: !!config.enableUnwrapSingleFolder,
        enableAutoExtractPassword: !!config.enableAutoExtractPassword,
        autoExtractStartDelaySec:
          Number(config.autoExtractStartDelaySec) || 10,
        autoExtractStartRetryCount:
          Number(config.autoExtractStartRetryCount) || 3,
        autoExtractPollCount: Number(config.autoExtractPollCount) || 3,
        autoExtractPollIntervalSec:
          Number(config.autoExtractPollIntervalSec) || 20,
        extractPassword: config.extractPassword || "",
      };
    },
    // 标题清洗实时预览（在当前帖子页面调用）
    previewTitle(removeWords, maxLength) {
      return sanitizeFolderNamePreview(getPostTitle(), removeWords, maxLength);
    },
    saveSettings(state) {
      if (!state) return;
      GM_setValue("titleRemoveWords", state.titleRemoveWords || "");
      GM_setValue("titleMaxLength", Number(state.titleMaxLength) || 80);
      saveConfig("webDownloadFolderId", state.webDownloadFolderId || "");
      saveConfig("botDownloadUrl", state.botDownloadUrl || "");
      saveConfig("enableAutoFolderByTitle", !!state.enableAutoFolderByTitle);
      saveConfig(
        "enableAutoExtractAfterDownload",
        !!state.enableAutoExtractAfterDownload,
      );
      saveConfig(
        "enableDeleteArchiveAfterExtract",
        !!state.enableDeleteArchiveAfterExtract,
      );
      saveConfig(
        "enableUnwrapSingleFolder",
        !!state.enableUnwrapSingleFolder,
      );
      saveConfig(
        "enableAutoExtractPassword",
        !!state.enableAutoExtractPassword,
      );
      saveConfig("extractPassword", state.extractPassword || "");
      saveConfig(
        "autoExtractStartDelaySec",
        Number(state.autoExtractStartDelaySec) || 10,
      );
      saveConfig(
        "autoExtractStartRetryCount",
        Number(state.autoExtractStartRetryCount) || 3,
      );
      saveConfig(
        "autoExtractPollCount",
        Number(state.autoExtractPollCount) || 3,
      );
      saveConfig(
        "autoExtractPollIntervalSec",
        Number(state.autoExtractPollIntervalSec) || 20,
      );
    },
  };

  init();

  let _initDebounceTimer = null;
  const observer = new MutationObserver(() => {
    clearTimeout(_initDebounceTimer);
    _initDebounceTimer = setTimeout(init, 300);
  });

  if (document.body) {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
})();
    } catch (error) {
        // 115 模块初始化异常时仅跳过 115 推送，避免影响主脚本其余功能
        try { console.warn("[115推送] 模块初始化失败，已跳过该功能：", error); } catch (e) {}
    }
    // #endregion
    await main();
    // #endregion
})();
