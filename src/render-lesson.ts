/**
 * Lesson page renderer, shared by new downloads (`index.ts`) and by
 * `regenerate-index`, which re-renders existing lessons offline.
 *
 * Older downloads keep the lesson body only inside their `index.html`, so
 * `extractLessonParts()` reads it back from either the old template or this
 * one (marked with `<!--skool:...-->` comments). After the first re-render the
 * body is also stored in `lesson.json` (`contentHtml`, `resourcesHtml`).
 */
import fs from 'fs-extra';
import path from 'path';
import { renderDiscussions, type Discussion } from './discussions.js';
import { renderLinkItems, type LinkRecord } from './external.js';
import { detectUiLang, explicitUiLang, parseUiLang, type UiLang, type UiStrings, strings } from './i18n.js';
import { ICONS, encodePath, esc, progressBlock, renderPage, themeToggle, vtName } from './html-theme.js';
import type { ScannedCourse, ScannedLesson, ScannedModule } from './course-scan.js';

export function resolveUiLang(stored?: string): UiLang {
    return explicitUiLang() ?? parseUiLang(stored) ?? detectUiLang();
}

export function moduleTitle(m: ScannedModule, s: UiStrings): string {
    return m.root || !m.title || (m.title === 'Lessons' && !m.dirName) ? s.rootModule : m.title;
}

export function groupTitle(course: Pick<ScannedCourse, 'groupDisplayName' | 'groupName'>): string {
    return course.groupDisplayName || course.groupName;
}

export const courseVt = (course: ScannedCourse) => ({
    cover: vtName('cover', course.dirName),
    title: vtName('title', course.dirName)
});

/** Inner HTML of the first element opened at `start`, honouring nested <div>s. */
function balancedDivInner(html: string, openTag: RegExp): string | undefined {
    const m = openTag.exec(html);
    if (!m) return undefined;
    const startInner = m.index + m[0].length;
    const re = /<div\b[^>]*>|<\/div\s*>/gi;
    re.lastIndex = startInner;
    let depth = 1;
    let t: RegExpExecArray | null;
    while ((t = re.exec(html))) {
        depth += t[0][1] === '/' ? -1 : 1;
        if (depth === 0) return html.slice(startInner, t.index);
    }
    return undefined;
}

function between(html: string, name: string): string | undefined {
    const start = `<!--skool:${name}:start-->`;
    const end = `<!--skool:${name}:end-->`;
    const a = html.indexOf(start);
    const b = html.indexOf(end);
    if (a < 0 || b < a) return undefined;
    return html.slice(a + start.length, b);
}

/**
 * Lesson body and attachment list from an existing lesson page.
 * `content` is undefined when the page is not recognised.
 */
export function extractLessonParts(html: string): { content?: string; resources?: string } {
    const markedContent = between(html, 'content');
    if (markedContent !== undefined) {
        return { content: markedContent.trim(), resources: (between(html, 'resources') ?? '').trim() };
    }
    const content = balancedDivInner(html, /<div class="content">/);
    const resBlock = balancedDivInner(html, /<div class="resources">/);
    const resources = resBlock ? (/<ul>([\s\S]*)<\/ul>/.exec(resBlock)?.[1] ?? '').trim() : '';
    return { content: content?.trim(), resources };
}

async function readJsonOr<T>(file: string, fallback: T): Promise<T> {
    try {
        return (await fs.pathExists(file)) ? await fs.readJson(file) : fallback;
    } catch {
        return fallback;
    }
}

export type LessonBody = { contentHtml: string; resourcesHtml: string; links: LinkRecord[]; discussions: Discussion[] };

/**
 * Everything the lesson page shows besides the outline. Returns null when the
 * body cannot be found, so the caller leaves that page untouched.
 */
export async function loadLessonBody(lesson: ScannedLesson): Promise<{ body: LessonBody; migrated: boolean } | null> {
    let contentHtml = lesson.manifest?.contentHtml;
    let resourcesHtml = lesson.manifest?.resourcesHtml;
    let migrated = false;
    if (contentHtml === undefined) {
        if (!lesson.hasIndexHtml) return null;
        const parts = extractLessonParts(await fs.readFile(path.join(lesson.dirPath, 'index.html'), 'utf8'));
        if (parts.content === undefined) return null;
        contentHtml = parts.content;
        resourcesHtml = resourcesHtml ?? parts.resources ?? '';
        migrated = true;
    }
    return {
        body: {
            contentHtml,
            resourcesHtml: resourcesHtml ?? '',
            links: await readJsonOr<LinkRecord[]>(path.join(lesson.dirPath, 'links.json'), []),
            discussions: await readJsonOr<Discussion[]>(path.join(lesson.dirPath, 'discussions.json'), [])
        },
        migrated
    };
}

function lessonIcon(l: ScannedLesson) {
    return l.hasVideo ? ICONS.play : ICONS.text;
}

export function renderLessonPage(opts: {
    course: ScannedCourse;
    lesson: ScannedLesson;
    body: LessonBody;
    lang: UiLang;
}): string {
    const { course, lesson, body, lang } = opts;
    const s = strings(lang);
    const depth = lesson.relPath.split('/').length - 1;
    const up = '../'.repeat(depth);
    const courseHref = `${up}index.html`;
    const groupHref = `${up}../index.html`;
    const hrefOf = (l: ScannedLesson) => up + encodePath(l.relPath);
    const vt = courseVt(course);
    const mod = course.modules.find(m => m.lessons.some(l => l.id === lesson.id));
    const modTitle = mod ? moduleTitle(mod, s) : '';
    const prev = course.lessons[lesson.order - 1];
    const next = course.lessons[lesson.order + 1];
    const allIds = course.lessons.map(l => l.id);

    const outline = course.modules.map(m => {
        const containsCurrent = m.lessons.some(l => l.id === lesson.id);
        return `<details ${containsCurrent || course.lessons.length <= 40 ? 'open' : ''}>
            <summary>${esc(moduleTitle(m, s))}<span class="chev">${ICONS.chevronDown}</span></summary>
            <ol>${m.lessons.map(l => `
                <li data-lesson-id="${esc(l.id)}"><a href="${hrefOf(l)}" data-order="${l.order}"${l.id === lesson.id ? ' aria-current="page"' : ''}>
                    <span class="o-state">${ICONS.check}</span>
                    <span class="o-title">${esc(l.title)}</span>
                    <span class="o-icon" title="${esc(l.hasVideo ? s.lessonVideo : s.textLesson)}">${l.hasVideo ? ICONS.video : ICONS.book}</span>
                </a></li>`).join('')}
            </ol>
        </details>`;
    }).join('');

    const cover = course.coverPath
        ? `<img src="${up}${encodePath(course.coverPath)}" alt="" style="view-transition-name:${vt.cover}">`
        : '';

    const resources = body.resourcesHtml
        ? `<section class="panel resource-list"><h3>${ICONS.clip} ${esc(s.resourcesTitle)}</h3><ul><!--skool:resources:start-->${body.resourcesHtml}<!--skool:resources:end--></ul></section>`
        : '<!--skool:resources:start--><!--skool:resources:end-->';
    const links = body.links.length
        ? `<section class="panel links"><h3>${esc(s.linksTitle)}</h3><ul>${renderLinkItems(body.links, s)}</ul></section>`
        : '';
    const discussions = body.discussions.length
        ? `<section class="panel discussions">${renderDiscussions(body.discussions, {
            title: s.discussionsTitle,
            posts: s.posts,
            comments: s.comments,
            noComments: s.noComments,
            viewOnSkool: s.viewOnSkool,
            commentsIncomplete: s.commentsIncomplete
        }).replace(/^\s*<div class="resources discussions">/, '<div>')}</section>`
        : '';

    const pagerLink = (l: ScannedLesson | undefined, kind: 'prev' | 'next') => l
        ? `<a class="${kind}" href="${hrefOf(l)}" data-nav="${kind}" data-order="${l.order}" rel="${kind}">
                <span class="dir">${kind === 'prev' ? ICONS.chevronLeft + esc(s.previous) : esc(s.next) + ICONS.chevronRight}</span>
                <span class="t">${esc(l.title)}</span></a>`
        : '';

    const bodyHtml = `
<div class="lesson-app">
  <aside class="sidebar" id="outline" aria-label="${esc(s.outline)}">
    <div class="side-head">
      <div style="display:flex;align-items:center;gap:8px">
        <a class="side-course" href="${courseHref}" style="flex:1;min-width:0">
          <span class="thumb">${cover}</span>
          <span class="name" style="view-transition-name:${vt.title}">${esc(course.courseName)}</span>
        </a>
        <button type="button" class="icon-btn side-close" data-drawer="close" aria-label="${esc(s.closeOutline)}">${ICONS.close}</button>
      </div>
      ${progressBlock(s, allIds)}
    </div>
    <nav class="outline">${outline}</nav>
  </aside>
  <div class="scrim" data-drawer="close"></div>
  <div class="lesson-main">
    <header class="topbar">
      <button type="button" class="icon-btn menu-btn" data-drawer="open" aria-label="${esc(s.openOutline)}" aria-controls="outline">${ICONS.menu}</button>
      <nav class="crumbs" aria-label="breadcrumb">
        <a href="${groupHref}" class="opt">${ICONS.home}${esc(groupTitle(course))}</a><span class="sep opt">/</span>
        <a href="${courseHref}">${esc(course.courseName)}</a><span class="sep">/</span>
        <span class="current">${esc(lesson.title)}</span>
      </nav>
      <span class="spacer"></span>
      ${themeToggle(s)}
    </header>
    <main class="lesson-wrap">
      <div class="lesson-head">
        <p class="eyebrow">${esc(modTitle)} · ${esc(s.lessonOf(lesson.order + 1, course.lessons.length))}</p>
        <h1><span data-vt-title="${vtName('lt', lesson.id)}">${esc(lesson.title)}</span></h1>
      </div>
      ${lesson.hasVideo ? `<div class="player"><video controls preload="metadata" src="video.mp4"></video></div>` : ''}
      <article class="prose" data-skool-section="content"><!--skool:content:start-->${body.contentHtml}<!--skool:content:end--></article>
      ${resources}
      ${links}
      ${discussions}
      <footer class="lesson-foot">
        <div><button type="button" class="btn complete-btn" data-complete-toggle aria-pressed="false" data-label-todo="${esc(s.markComplete)}" data-label-done="${esc(s.completed)}">${ICONS.checkCircle}<span class="label">${esc(s.markComplete)}</span></button></div>
        <nav class="pager">${pagerLink(prev, 'prev')}${pagerLink(next, 'next')}</nav>
        <p class="hint">${esc(s.keyboardHint).replace('←', '<kbd>←</kbd>').replace('→', '<kbd>→</kbd>')}</p>
      </footer>
    </main>
  </div>
</div>`;

    const attrs = [
        `data-lesson-id="${esc(lesson.id)}"`,
        `data-order="${lesson.order}"`,
        `data-group="${esc(course.groupName)}"`,
        `data-course="${esc(course.dirName)}"`,
        `data-course-title="${esc(course.courseName)}"`,
        `data-path="${esc(lesson.relPath)}"`,
        `data-title="${esc(lesson.title)}"`
    ].join(' ');

    return renderPage({ lang, s, title: `${lesson.title} · ${course.courseName}`, body: bodyHtml, bodyAttrs: attrs });
}

export { lessonIcon };
