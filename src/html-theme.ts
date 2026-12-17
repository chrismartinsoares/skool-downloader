/**
 * Shared look of the offline backup pages (community, course and lesson).
 *
 * Everything is inline: no fonts, CDNs or network requests, so the pages work
 * from `file://` and from any folder the backup is moved to. Light and dark
 * themes follow the system unless the reader picks one with the toggle
 * (saved in localStorage). Page-to-page animations use the cross-document
 * View Transitions API; browsers without it simply navigate normally.
 */
import type { UiLang, UiStrings } from './i18n.js';

export function esc(value: unknown): string {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/** Encodes each segment of a relative path for use in href/src. */
export function encodePath(relPath: string): string {
    return relPath.split(/[\\/]/).map(encodeURIComponent).join('/');
}

/** A valid, stable CSS identifier for view-transition-name, derived from any string. */
export function vtName(prefix: string, key: string): string {
    let h = 5381;
    for (let i = 0; i < key.length; i++) h = ((h * 33) ^ key.charCodeAt(i)) >>> 0;
    return `${prefix}-${h.toString(36)}`;
}

const svg = (body: string, size = 18) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
    play: svg('<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z" fill="currentColor" stroke="none"/>'),
    text: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
    clip: svg('<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>', 15),
    check: svg('<path d="M20 6 9 17l-5-5"/>', 14),
    checkCircle: svg('<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>'),
    chevronLeft: svg('<path d="m15 18-6-6 6-6"/>'),
    chevronRight: svg('<path d="m9 18 6-6-6-6"/>'),
    chevronDown: svg('<path d="m6 9 6 6 6-6"/>', 16),
    menu: svg('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', 16),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    moon: svg('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>'),
    home: svg('<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>', 15),
    layers: svg('<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>', 15),
    book: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>', 15),
    video: svg('<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>', 15),
    arrowRight: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 16),
    image: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>', 28)
};

export function themeToggle(s: UiStrings): string {
    return `<button type="button" class="icon-btn" data-theme-toggle aria-label="${esc(s.toggleTheme)}" title="${esc(s.toggleTheme)}"><span class="i-sun">${ICONS.sun}</span><span class="i-moon">${ICONS.moon}</span></button>`;
}

export function progressBlock(s: UiStrings, lessonIds: string[], extraClass = ''): string {
    const tpl = s.progressLabel(-1, -2).replace('-1', '{done}').replace('-2', '{total}');
    return `<div class="progress ${extraClass}" data-progress="${esc(lessonIds.join(' '))}" data-progress-template="${esc(tpl)}">
        <div class="progress-track"><div class="progress-bar" style="width:0%"></div></div>
        <span class="progress-text">${esc(s.progressLabel(0, lessonIds.length))}</span>
    </div>`;
}

export const THEME_CSS = String.raw`
:root {
    color-scheme: light;
    --bg: #f6f6f8;
    --surface: #ffffff;
    --surface-2: #f1f1f4;
    --surface-3: #e9e9ee;
    --border: #e3e3e8;
    --text: #17171c;
    --muted: #6b6b76;
    --accent: #5046e5;
    --accent-soft: rgba(80, 70, 229, 0.10);
    --accent-text: #ffffff;
    --success: #16a34a;
    --success-soft: rgba(22, 163, 74, 0.12);
    --shadow-sm: 0 1px 2px rgba(16, 16, 24, 0.06), 0 1px 1px rgba(16, 16, 24, 0.04);
    --shadow: 0 1px 2px rgba(16, 16, 24, 0.05), 0 8px 24px rgba(16, 16, 24, 0.08);
    --shadow-lg: 0 24px 48px -12px rgba(16, 16, 24, 0.25);
    --radius: 16px;
    --radius-sm: 10px;
    --font: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
    --mono: ui-monospace, "Cascadia Code", "SF Mono", Consolas, monospace;
}
:root[data-theme="dark"] {
    color-scheme: dark;
    --bg: #0d0d12;
    --surface: #16161d;
    --surface-2: #1d1d26;
    --surface-3: #262630;
    --border: #2a2a35;
    --text: #ececf1;
    --muted: #9d9daa;
    --accent: #8b84ff;
    --accent-soft: rgba(139, 132, 255, 0.14);
    --accent-text: #0d0d12;
    --success: #34d399;
    --success-soft: rgba(52, 211, 153, 0.14);
    --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
    --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px rgba(0, 0, 0, 0.35);
    --shadow-lg: 0 24px 48px -12px rgba(0, 0, 0, 0.6);
}
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
    margin: 0;
    font-family: var(--font);
    font-size: 16px;
    line-height: 1.6;
    color: var(--text);
    background: var(--bg);
    -webkit-font-smoothing: antialiased;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
img { max-width: 100%; height: auto; }
button { font: inherit; color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 6px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* ---------- shared bits ---------- */
.topbar {
    position: sticky; top: 0; z-index: 20;
    display: flex; align-items: center; gap: 12px;
    padding: 12px 24px;
    background: color-mix(in srgb, var(--bg) 82%, transparent);
    backdrop-filter: saturate(1.4) blur(12px);
    -webkit-backdrop-filter: saturate(1.4) blur(12px);
    border-bottom: 1px solid var(--border);
    view-transition-name: topbar;
}
.topbar .spacer { flex: 1; }
.crumbs { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 0.9rem; color: var(--muted); min-width: 0; }
.crumbs a { color: var(--muted); display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }
.crumbs a:hover { color: var(--text); text-decoration: none; }
.crumbs .sep { opacity: 0.5; }
.crumbs .current { color: var(--text); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 40ch; }
.icon-btn {
    display: inline-grid; place-items: center;
    width: 38px; height: 38px; flex: none;
    border-radius: 10px; border: 1px solid var(--border);
    background: var(--surface); color: var(--text);
    cursor: pointer; transition: background .15s, border-color .15s;
}
.icon-btn:hover { background: var(--surface-2); }
:root:not([data-theme="dark"]) .i-sun, :root[data-theme="dark"] .i-moon { display: none; }
.i-sun, .i-moon { display: grid; }
.btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 16px; border-radius: 10px;
    font-weight: 600; font-size: 0.95rem;
    border: 1px solid var(--border); background: var(--surface); color: var(--text);
    cursor: pointer; text-decoration: none !important;
    transition: transform .15s, background .15s, border-color .15s, box-shadow .15s;
}
.btn:hover { background: var(--surface-2); }
.btn:active { transform: translateY(1px); }
.btn-primary { background: var(--accent); border-color: var(--accent); color: var(--accent-text); }
.btn-primary:hover { background: var(--accent); filter: brightness(1.08); }
.chip {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 11px; border-radius: 999px;
    background: var(--surface-2); border: 1px solid var(--border);
    font-size: 0.85rem; color: var(--muted); white-space: nowrap;
}
.chip strong { color: var(--text); font-weight: 650; }
.eyebrow { font-size: 0.78rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--accent); margin: 0 0 8px; }
.progress { display: flex; align-items: center; gap: 12px; font-size: 0.85rem; color: var(--muted); }
.progress-track { flex: 1; height: 6px; border-radius: 999px; background: var(--surface-3); overflow: hidden; min-width: 80px; }
.progress-bar { height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 60%, var(--success))); transition: width .5s cubic-bezier(.2,.8,.2,1); }
.progress.is-complete .progress-bar { background: var(--success); }
.progress-text { white-space: nowrap; font-variant-numeric: tabular-nums; }
.cover-fallback { width: 100%; height: 100%; display: grid; place-items: center; color: var(--muted); background: linear-gradient(135deg, var(--surface-2), var(--surface-3)); }

/* ---------- community page ---------- */
.shell { max-width: 1180px; margin: 0 auto; padding: 32px 24px 80px; }
.group-hero { padding: 24px 0 28px; }
.group-hero h1 { font-size: clamp(2rem, 4.5vw, 3.1rem); line-height: 1.1; letter-spacing: -0.03em; margin: 0 0 10px; }
.group-hero p { color: var(--muted); margin: 0 0 18px; font-size: 1.05rem; max-width: 60ch; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.continue-card {
    display: flex; align-items: center; gap: 16px;
    margin: 0 0 28px; padding: 16px 18px;
    border-radius: var(--radius); border: 1px solid var(--border);
    background: linear-gradient(135deg, var(--accent-soft), transparent 70%), var(--surface);
    box-shadow: var(--shadow-sm); color: var(--text);
}
.continue-card:hover { text-decoration: none; border-color: color-mix(in srgb, var(--accent) 45%, var(--border)); }
.continue-card[hidden] { display: none; }
.continue-card .play { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: var(--accent); color: var(--accent-text); flex: none; }
.continue-card .meta { min-width: 0; flex: 1; }
.continue-card .label { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--accent); }
.continue-card .title { font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.continue-card .sub { font-size: 0.88rem; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.course-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 20px; }
.course-card {
    display: flex; flex-direction: column;
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    overflow: hidden; color: var(--text); box-shadow: var(--shadow-sm);
    transition: transform .2s cubic-bezier(.2,.8,.2,1), box-shadow .2s, border-color .2s;
}
.course-card:hover { text-decoration: none; transform: translateY(-3px); box-shadow: var(--shadow); border-color: color-mix(in srgb, var(--accent) 30%, var(--border)); }
.course-card .cover { aspect-ratio: 16 / 9; overflow: hidden; background: var(--surface-2); }
.course-card .cover img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .4s cubic-bezier(.2,.8,.2,1); }
.course-card:hover .cover img { transform: scale(1.03); }
.course-card .body { padding: 16px 18px 18px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
.course-card .num { font-size: 0.75rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.course-card h2 { font-size: 1.12rem; line-height: 1.3; margin: 0; letter-spacing: -0.01em; }
.course-card .stats { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 0.85rem; color: var(--muted); margin-top: auto; }
.course-card .stats span { display: inline-flex; align-items: center; gap: 5px; }
.course-card .progress { margin-top: 2px; }

/* ---------- course page ---------- */
.course-hero {
    display: grid; grid-template-columns: 1fr; gap: 28px; align-items: center;
    padding: 28px; margin-bottom: 28px;
    background: var(--surface); border: 1px solid var(--border); border-radius: calc(var(--radius) + 4px);
    box-shadow: var(--shadow-sm);
}
@media (min-width: 900px) { .course-hero { grid-template-columns: 1.1fr 0.9fr; } }
.course-hero h1 { font-size: clamp(1.9rem, 4vw, 2.8rem); line-height: 1.12; letter-spacing: -0.03em; margin: 0 0 14px; }
.course-hero .chips { margin-bottom: 18px; }
.course-hero .progress { margin-bottom: 20px; max-width: 420px; }
.course-hero .cover { border-radius: var(--radius); overflow: hidden; aspect-ratio: 16 / 9; background: var(--surface-2); box-shadow: var(--shadow); }
.course-hero .cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 16px; }
.search { position: relative; flex: 1; min-width: 220px; max-width: 420px; }
.search svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--muted); }
.search input {
    width: 100%; padding: 10px 12px 10px 36px; border-radius: 10px;
    border: 1px solid var(--border); background: var(--surface); color: var(--text); font: inherit; font-size: 0.95rem;
}
.search input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.toolbar .btn { padding: 8px 12px; font-size: 0.85rem; font-weight: 550; }
.modules { display: grid; gap: 14px; }
.module { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-sm); overflow: hidden; }
.module > summary {
    list-style: none; cursor: pointer; user-select: none;
    display: flex; align-items: center; gap: 12px; padding: 16px 18px;
}
.module > summary::-webkit-details-marker { display: none; }
.module > summary:hover { background: var(--surface-2); }
.module .m-num { flex: none; width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; font-weight: 700; font-size: 0.85rem; background: var(--accent-soft); color: var(--accent); }
.module .m-title { font-weight: 650; font-size: 1.02rem; flex: 1; min-width: 0; }
.module .m-count { font-size: 0.82rem; color: var(--muted); white-space: nowrap; }
.module .chev { color: var(--muted); transition: transform .2s; display: grid; }
.module[open] .chev { transform: rotate(180deg); }
.lesson-list { list-style: none; margin: 0; padding: 0 8px 8px; }
.lesson-row a {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 12px; border-radius: 10px; color: var(--text);
}
.lesson-row a:hover { background: var(--surface-2); text-decoration: none; }
.lesson-row .l-num { flex: none; width: 26px; text-align: right; font-size: 0.82rem; color: var(--muted); font-variant-numeric: tabular-nums; }
.lesson-row .l-icon { flex: none; color: var(--muted); display: grid; }
.lesson-row .l-title { flex: 1; min-width: 0; }
.lesson-row .l-extra { color: var(--muted); display: grid; }
.lesson-row .l-done { flex: none; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; border: 1.5px solid var(--border); color: transparent; }
.lesson-row.is-done .l-done { background: var(--success); border-color: var(--success); color: #fff; }
.lesson-row.is-done .l-title { color: var(--muted); }
.lesson-row[hidden], .module[hidden] { display: none; }
.empty { color: var(--muted); padding: 24px; text-align: center; }

/* ---------- lesson page ---------- */
.lesson-app { display: grid; grid-template-columns: 320px minmax(0, 1fr); min-height: 100vh; }
.sidebar {
    position: sticky; top: 0; height: 100vh; overflow-y: auto; overscroll-behavior: contain;
    background: var(--surface); border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    view-transition-name: outline;
}
.side-head { padding: 18px 18px 14px; border-bottom: 1px solid var(--border); display: grid; gap: 12px; position: sticky; top: 0; background: var(--surface); z-index: 1; }
.side-course { display: flex; gap: 12px; align-items: center; color: var(--text); }
.side-course:hover { text-decoration: none; }
.side-course .thumb { width: 64px; aspect-ratio: 16 / 9; border-radius: 8px; overflow: hidden; flex: none; background: var(--surface-2); }
.side-course .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.side-course .name { font-weight: 700; font-size: 0.95rem; line-height: 1.3; }
.side-close { display: none; }
.outline { padding: 8px 8px 24px; }
.outline details { margin-bottom: 2px; }
.outline summary {
    list-style: none; cursor: pointer; display: flex; align-items: center; gap: 8px;
    padding: 10px 10px; border-radius: 8px;
    font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--muted);
}
.outline summary::-webkit-details-marker { display: none; }
.outline summary:hover { color: var(--text); }
.outline summary .chev { margin-left: auto; transition: transform .2s; display: grid; }
.outline details[open] summary .chev { transform: rotate(180deg); }
.outline ol { list-style: none; margin: 0 0 6px; padding: 0; }
.outline li a {
    display: flex; align-items: flex-start; gap: 10px;
    padding: 8px 10px; border-radius: 8px; color: var(--text); font-size: 0.9rem; line-height: 1.4;
}
.outline li a:hover { background: var(--surface-2); text-decoration: none; }
.outline li a[aria-current="page"] { background: var(--accent-soft); color: var(--accent); font-weight: 650; }
.outline .o-state { flex: none; width: 18px; height: 18px; margin-top: 1px; border-radius: 50%; border: 1.5px solid var(--border); display: grid; place-items: center; color: transparent; }
.outline li.is-done .o-state { background: var(--success); border-color: var(--success); color: #fff; }
.outline li a[aria-current="page"] .o-state { border-color: var(--accent); }
.outline .o-title { flex: 1; min-width: 0; }
.outline .o-icon { flex: none; color: var(--muted); display: grid; margin-top: 1px; opacity: .8; }
.lesson-main { min-width: 0; }
.lesson-main .topbar { padding-left: 32px; padding-right: 32px; }
.menu-btn { display: none; }
.lesson-wrap { max-width: 900px; margin: 0 auto; padding: 32px 32px 96px; view-transition-name: lesson-main; }
.lesson-head h1 { font-size: clamp(1.7rem, 3.4vw, 2.4rem); line-height: 1.15; letter-spacing: -0.025em; margin: 0 0 20px; }
.player { margin: 0 0 28px; border-radius: var(--radius); overflow: hidden; background: #000; box-shadow: var(--shadow-lg); aspect-ratio: 16 / 9; }
.player video { width: 100%; height: 100%; display: block; background: #000; }
.prose { font-size: 1.06rem; line-height: 1.72; max-width: 72ch; overflow-wrap: anywhere; }
.prose > :first-child { margin-top: 0; }
.prose p { margin: 0 0 1em; }
.prose p:empty { display: none; }
.prose h1, .prose h2, .prose h3, .prose h4 { line-height: 1.25; letter-spacing: -0.015em; margin: 1.8em 0 0.6em; }
.prose h1 { font-size: 1.6rem; } .prose h2 { font-size: 1.35rem; } .prose h3 { font-size: 1.15rem; } .prose h4 { font-size: 1rem; }
.prose ul, .prose ol { margin: 0 0 1em; padding-left: 1.4em; }
.prose li { margin: 0.2em 0; }
.prose li > p { margin: 0; }
.prose li::marker { color: var(--accent); }
.prose blockquote { margin: 1.2em 0; padding: 4px 0 4px 18px; border-left: 3px solid var(--accent); color: var(--muted); }
.prose hr { border: 0; height: 1px; background: var(--border); margin: 2em 0; }
.prose img { border-radius: 12px; margin: 1em 0; box-shadow: var(--shadow-sm); }
.prose code { font-family: var(--mono); font-size: 0.9em; background: var(--surface-2); padding: 2px 6px; border-radius: 6px; }
.prose pre { background: var(--surface-2); padding: 14px; border-radius: 10px; overflow-x: auto; }
.prose a { text-decoration: underline; text-underline-offset: 2px; text-decoration-thickness: 1px; }
.prose iframe { max-width: 100%; border: 0; border-radius: 12px; }
.panel { margin-top: 32px; padding: 20px 22px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-sm); }
.panel h3 { margin: 0 0 14px; font-size: 1.02rem; display: flex; align-items: center; gap: 8px; }
.panel ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.resource-list a { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
.links li { padding: 10px 12px; border-radius: 10px; background: var(--surface-2); line-height: 1.5; }
.links .kind { display: inline-block; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--accent); background: var(--accent-soft); padding: 2px 8px; border-radius: 999px; margin-right: 6px; }
.links code { display: block; font-family: var(--mono); font-size: 0.78rem; color: var(--muted); word-break: break-all; margin: 4px 0; }
.links a.local { display: inline-flex; align-items: center; gap: 4px; margin: 4px 8px 0 0; font-size: 0.85rem; font-weight: 600; padding: 3px 10px; border-radius: 999px; background: var(--surface); border: 1px solid var(--border); }
.links a.local::before { content: "💾"; }
.links ul.nested { margin: 8px 0 0 12px; }
.links em { color: var(--muted); font-size: 0.88rem; }
.discussions .discussion { background: var(--surface-2); border-radius: 12px; padding: 12px 16px; margin: 10px 0; }
.discussion > summary { cursor: pointer; font-weight: 600; }
.discussion .post-meta, .comment-meta { color: var(--muted); font-size: 0.86rem; margin: 6px 0; }
.discussion .post-body { margin: 10px 0 14px; overflow-wrap: anywhere; }
.discussions .comments, .discussions .replies { list-style: none; padding: 0; margin: 0; display: block; }
.discussions .replies { padding-left: 18px; border-left: 2px solid var(--border); margin: 8px 0 0 4px; }
.comment { padding: 10px 0; border-top: 1px solid var(--border); }
.comment-body { overflow-wrap: anywhere; }
.lesson-foot { margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--border); display: grid; gap: 18px; }
.complete-btn[aria-pressed="true"] { background: var(--success-soft); border-color: var(--success); color: var(--success); }
.pager { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pager a {
    display: flex; flex-direction: column; gap: 4px; padding: 14px 16px;
    border: 1px solid var(--border); border-radius: 12px; background: var(--surface); color: var(--text);
    transition: border-color .15s, box-shadow .15s, transform .15s;
}
.pager a:hover { text-decoration: none; border-color: color-mix(in srgb, var(--accent) 45%, var(--border)); box-shadow: var(--shadow-sm); }
.pager .dir { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); display: inline-flex; align-items: center; gap: 4px; }
.pager .t { font-weight: 600; line-height: 1.35; }
.pager .next { text-align: right; grid-column: 2; }
.pager .next .dir { justify-content: flex-end; }
.hint { font-size: 0.82rem; color: var(--muted); }
.hint kbd { font-family: var(--mono); font-size: 0.78rem; padding: 1px 6px; border-radius: 5px; border: 1px solid var(--border); background: var(--surface-2); }
.scrim { display: none; }
@media (max-width: 960px) {
    .lesson-app { grid-template-columns: 1fr; }
    .sidebar {
        position: fixed; inset: 0 auto 0 0; width: min(340px, 88vw); z-index: 40;
        transform: translateX(-102%); transition: transform .28s cubic-bezier(.2,.8,.2,1);
        box-shadow: var(--shadow-lg);
    }
    .sidebar-open .sidebar { transform: none; }
    .sidebar-open .scrim { display: block; position: fixed; inset: 0; z-index: 30; background: rgba(0,0,0,.45); }
    .menu-btn, .side-close { display: inline-grid; }
    .lesson-main .topbar { padding-left: 16px; padding-right: 16px; }
    .lesson-wrap { padding: 22px 18px 72px; }
    .crumbs .current { max-width: 22ch; }
}
@media (max-width: 560px) { .pager { grid-template-columns: 1fr; } .pager .next { grid-column: 1; } .crumbs .opt { display: none; } }

/* ---------- view transitions ---------- */
@media (prefers-reduced-motion: no-preference) {
    @view-transition { navigation: auto; }
    ::view-transition-group(*) { animation-duration: .55s; animation-timing-function: cubic-bezier(.22,1,.36,1); }
    ::view-transition-old(root) { animation: vt-recede .3s cubic-bezier(.4,0,1,1) both; }
    ::view-transition-new(root) { animation: vt-rise .55s cubic-bezier(.22,1,.36,1) both; }
    ::view-transition-old(lesson-main) { animation: vt-recede .3s cubic-bezier(.4,0,1,1) both; }
    ::view-transition-new(lesson-main) { animation: vt-rise .55s cubic-bezier(.22,1,.36,1) both; }
    html:active-view-transition-type(forward)::view-transition-old(lesson-main) { animation: vt-out-left .32s cubic-bezier(.4,0,1,1) both; }
    html:active-view-transition-type(forward)::view-transition-new(lesson-main) { animation: vt-in-right .5s cubic-bezier(.22,1,.36,1) both; }
    html:active-view-transition-type(backward)::view-transition-old(lesson-main) { animation: vt-out-right .32s cubic-bezier(.4,0,1,1) both; }
    html:active-view-transition-type(backward)::view-transition-new(lesson-main) { animation: vt-in-left .5s cubic-bezier(.22,1,.36,1) both; }
    ::view-transition-old(topbar), ::view-transition-new(topbar), ::view-transition-old(outline), ::view-transition-new(outline) { animation: none; }
    html:active-view-transition-type(theme)::view-transition-old(root) { animation: none; }
    html:active-view-transition-type(theme)::view-transition-new(root) { animation: vt-reveal .5s cubic-bezier(.2,.8,.2,1) both; }
}
@media (prefers-reduced-motion: reduce) {
    ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
    *, *::before, *::after { transition: none !important; }
}
@keyframes vt-out-left { to { opacity: 0; transform: translateX(-90px); } }
@keyframes vt-in-right { from { opacity: 0; transform: translateX(90px); } }
@keyframes vt-out-right { to { opacity: 0; transform: translateX(90px); } }
@keyframes vt-in-left { from { opacity: 0; transform: translateX(-90px); } }
@keyframes vt-recede { to { opacity: 0; transform: scale(.97); } }
@keyframes vt-rise { from { opacity: 0; transform: translateY(32px); } }
@keyframes vt-reveal { from { clip-path: circle(0 at var(--vt-x, 100%) var(--vt-y, 0)); } to { clip-path: circle(150% at var(--vt-x, 100%) var(--vt-y, 0)); } }
`;

/** Runs before first paint so the saved theme never flashes. */
const THEME_BOOT = `(function(){try{var t=localStorage.getItem('skool:theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;}catch(e){}})();`;

/**
 * Page behaviour, driven by data attributes so one script serves all three
 * pages. localStorage keys: `skool:done:<lessonId>`, `skool:last:<group>` and
 * `skool:last:<group>/<courseDir>` ({course, path, title, courseTitle}).
 */
export const CLIENT_JS = String.raw`
(function () {
  var doc = document, root = doc.documentElement, body = doc.body;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function withTransition(fn, types) {
    if (!doc.startViewTransition || reduced) { fn(); return; }
    try { doc.startViewTransition({ update: fn, types: types || [] }); }
    catch (e) { doc.startViewTransition(fn); }
  }
  function isDone(id) { return store.get('skool:done:' + id) === '1'; }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  // Theme toggle (same-document view transition, circular reveal from the button)
  doc.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function (ev) {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      var r = btn.getBoundingClientRect();
      root.style.setProperty('--vt-x', (r.left + r.width / 2) + 'px');
      root.style.setProperty('--vt-y', (r.top + r.height / 2) + 'px');
      withTransition(function () { root.dataset.theme = next; store.set('skool:theme', next); }, ['theme']);
    });
  });

  // Completed state of lesson rows and progress bars
  function paint() {
    doc.querySelectorAll('[data-lesson-id]').forEach(function (el) {
      if (el === body) return;
      el.classList.toggle('is-done', isDone(el.getAttribute('data-lesson-id')));
    });
    doc.querySelectorAll('[data-progress]').forEach(function (el) {
      var ids = (el.getAttribute('data-progress') || '').split(' ').filter(Boolean);
      var done = ids.filter(isDone).length, total = ids.length;
      var pct = total ? Math.round(done * 100 / total) : 0;
      var bar = el.querySelector('.progress-bar'); if (bar) bar.style.width = pct + '%';
      var txt = el.querySelector('.progress-text');
      if (txt) txt.textContent = (el.getAttribute('data-progress-template') || '{done}/{total}').replace('{done}', done).replace('{total}', total);
      el.classList.toggle('is-complete', total > 0 && done === total);
    });
  }
  paint();
  addEventListener('storage', paint);
  addEventListener('pageshow', paint);

  // "Continue where you left off" (community page) and course start button
  doc.querySelectorAll('[data-continue]').forEach(function (el) {
    var raw = store.get('skool:last:' + el.getAttribute('data-continue'));
    if (!raw) return;
    try {
      var last = JSON.parse(raw), base = el.getAttribute('data-base') || '';
      if (!last || !last.path) return;
      el.setAttribute('href', base + last.path.split('/').map(encodeURIComponent).join('/'));
      var t = el.querySelector('.title'); if (t) t.textContent = last.title || '';
      var s = el.querySelector('.sub'); if (s) s.textContent = last.courseTitle || '';
      var cta = el.querySelector('.cta-label'); if (cta && el.getAttribute('data-continue-label')) cta.textContent = el.getAttribute('data-continue-label');
      el.hidden = false;
    } catch (e) {}
  });
  doc.querySelectorAll('[data-course-start]').forEach(function (btn) {
    var ids = (btn.getAttribute('data-course-start') || '').split(' ');
    var hrefs = (btn.getAttribute('data-hrefs') || '').split(' ');
    var firstOpen = ids.findIndex(function (id) { return !isDone(id); });
    if (ids.some(isDone) && firstOpen >= 0) {
      btn.setAttribute('href', hrefs[firstOpen]);
      var l = btn.querySelector('.cta-label'); if (l) l.textContent = btn.getAttribute('data-label-continue');
    }
  });

  // Lesson search + expand/collapse all (course page)
  var search = doc.querySelector('[data-lesson-search]');
  if (search) {
    var empty = doc.querySelector('[data-no-matches]');
    search.addEventListener('input', function () {
      var q = norm(search.value.trim()), any = false;
      doc.querySelectorAll('.module').forEach(function (m) {
        var visible = 0;
        m.querySelectorAll('.lesson-row').forEach(function (row) {
          var hit = !q || norm(row.getAttribute('data-title')).indexOf(q) >= 0;
          row.hidden = !hit; if (hit) visible++;
        });
        m.hidden = visible === 0; if (visible) any = true;
        if (q && visible) m.open = true;
      });
      if (empty) empty.hidden = any;
    });
  }
  doc.querySelectorAll('[data-expand]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('data-expand') === 'open';
      withTransition(function () { doc.querySelectorAll('details.module').forEach(function (d) { d.open = open; }); });
    });
  });

  // ---------- lesson page ----------
  var lessonId = body.getAttribute('data-lesson-id');
  if (!lessonId) return;
  var group = body.getAttribute('data-group'), courseDir = body.getAttribute('data-course');
  var last = JSON.stringify({ course: courseDir, path: courseDir + '/' + body.getAttribute('data-path'), title: body.getAttribute('data-title'), courseTitle: body.getAttribute('data-course-title') });
  store.set('skool:last:' + group, last);
  store.set('skool:last:' + group + '/' + courseDir, last);

  var order = parseInt(body.getAttribute('data-order') || '0', 10);
  doc.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-order]');
    if (!a) return;
    var o = parseInt(a.getAttribute('data-order'), 10);
    try { sessionStorage.setItem('skool:vt-dir', o < order ? 'backward' : 'forward'); } catch (e) {}
  });

  var btn = doc.querySelector('[data-complete-toggle]');
  function setDone(v) {
    if (v) store.set('skool:done:' + lessonId, '1'); else store.del('skool:done:' + lessonId);
    if (btn) {
      btn.setAttribute('aria-pressed', v ? 'true' : 'false');
      var l = btn.querySelector('.label'); if (l) l.textContent = btn.getAttribute(v ? 'data-label-done' : 'data-label-todo');
    }
    paint();
  }
  if (btn) {
    setDone(isDone(lessonId));
    btn.addEventListener('click', function () { setDone(!isDone(lessonId)); });
  }
  var video = doc.querySelector('.player video');
  if (video) video.addEventListener('timeupdate', function () {
    if (video.duration && video.currentTime / video.duration >= 0.9 && !isDone(lessonId)) setDone(true);
  });

  // Keyboard: left/right arrows move between lessons
  doc.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    var t = ev.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'VIDEO' || (t && t.isContentEditable)) return;
    var sel = ev.key === 'ArrowRight' ? 'a[data-nav="next"]' : ev.key === 'ArrowLeft' ? 'a[data-nav="prev"]' : null;
    var link = sel && doc.querySelector(sel);
    if (!link) return;
    ev.preventDefault();
    link.click();
  });

  // Mobile drawer
  function drawer(open) {
    withTransition(function () { body.classList.toggle('sidebar-open', open); });
  }
  doc.querySelectorAll('[data-drawer]').forEach(function (b) {
    b.addEventListener('click', function () { drawer(b.getAttribute('data-drawer') === 'open'); });
  });
  doc.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') body.classList.remove('sidebar-open'); });

  var current = doc.querySelector('.outline a[aria-current="page"]');
  if (current && current.scrollIntoView) current.scrollIntoView({ block: 'center' });
})();

// Cross-document view transitions. Lesson to lesson: slide in the direction
// of travel. Course list <-> lesson: the lesson title morphs into the heading
// (only then, or it would not slide with the rest of the lesson).
function skoolTitleMorph(on) {
  var h = document.querySelector('[data-vt-title]');
  if (h) h.style.viewTransitionName = on ? h.getAttribute('data-vt-title') : '';
}
addEventListener('pagereveal', function (ev) {
  if (!ev.viewTransition) return;
  var dir = null;
  try { dir = sessionStorage.getItem('skool:vt-dir'); sessionStorage.removeItem('skool:vt-dir'); } catch (e) {}
  if (dir) { try { ev.viewTransition.types.add(dir); } catch (e) {} }
  skoolTitleMorph(!dir);
});
addEventListener('pageswap', function (ev) {
  if (!ev.viewTransition) return;
  var dir = null;
  try { dir = sessionStorage.getItem('skool:vt-dir'); } catch (e) {}
  skoolTitleMorph(!dir);
});
`;

export function renderPage(opts: {
    lang: UiLang;
    s: UiStrings;
    title: string;
    body: string;
    bodyAttrs?: string;
}): string {
    return `<!DOCTYPE html>
<html lang="${opts.s.htmlLang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="generator" content="skool-downloader">
<title>${esc(opts.title)}</title>
<script>${THEME_BOOT}</script>
<style>${THEME_CSS}</style>
</head>
<body${opts.bodyAttrs ? ' ' + opts.bodyAttrs : ''}>
${opts.body}
<script>${CLIENT_JS}</script>
</body>
</html>
`;
}
