import fs from 'fs-extra';
import path from 'path';
import { scanCourse, courseNumber, type ScannedCourse } from './course-scan.js';
import { explicitUiLang, formatDate, strings, type UiLang } from './i18n.js';
import { ICONS, encodePath, esc, progressBlock, renderPage, themeToggle, vtName } from './html-theme.js';
import { courseVt, groupTitle, loadLessonBody, moduleTitle, renderLessonPage, resolveUiLang } from './render-lesson.js';

async function writeAtomic(filePath: string, content: string) {
    const tempPath = `${filePath}.tmp`;
    await fs.writeFile(tempPath, content);
    await fs.move(tempPath, filePath, { overwrite: true });
}

/** Writes only when the content changed, so reruns don't touch file times. */
async function writeIfChanged(filePath: string, content: string) {
    try {
        if ((await fs.readFile(filePath, 'utf8')) === content) return false;
    } catch { /* missing */ }
    await writeAtomic(filePath, content);
    return true;
}

type RegenerateOptions = {
    silent?: boolean;
    /** Re-render every lesson page too (default true). */
    lessons?: boolean;
};

export function renderCoursePage(course: ScannedCourse, lang: UiLang): string {
    const s = strings(lang);
    const vt = courseVt(course);
    const ids = course.lessons.map(l => l.id);
    const hrefs = course.lessons.map(l => encodePath(l.relPath));
    const videos = course.lessons.filter(l => l.hasVideo).length;
    const num = courseNumber(course);
    const updated = formatDate(lang, course.manifest?.updatedAt);
    const first = course.lessons[0];

    const modules = course.modules.map((m, mi) => `
        <details class="module" open>
          <summary>
            <span class="m-num">${mi + 1}</span>
            <span class="m-title">${esc(moduleTitle(m, s))}</span>
            <span class="m-count">${esc(s.lessons(m.lessons.length))}</span>
            <span class="chev">${ICONS.chevronDown}</span>
          </summary>
          <ol class="lesson-list">${m.lessons.map(l => `
            <li class="lesson-row" data-lesson-id="${esc(l.id)}" data-title="${esc(l.title)}">
              <a href="${encodePath(l.relPath)}">
                <span class="l-num">${l.order + 1}</span>
                <span class="l-icon" title="${esc(l.hasVideo ? s.lessonVideo : s.textLesson)}">${l.hasVideo ? ICONS.play : ICONS.text}</span>
                <span class="l-title"><span style="view-transition-name:${vtName('lt', l.id)}">${esc(l.title)}</span></span>
                ${l.hasExtras ? `<span class="l-extra" title="${esc(s.hasAttachments)}">${ICONS.clip}</span>` : ''}
                <span class="l-done" aria-hidden="true">${ICONS.check}</span>
              </a>
            </li>`).join('')}
          </ol>
        </details>`).join('');

    const body = `
<header class="topbar">
  <nav class="crumbs" aria-label="breadcrumb">
    <a href="../index.html">${ICONS.home}${esc(groupTitle(course))}</a><span class="sep">/</span>
    <span class="current">${esc(course.courseName)}</span>
  </nav>
  <span class="spacer"></span>
  ${themeToggle(s)}
</header>
<main class="shell">
  <section class="course-hero">
    <div>
      <p class="eyebrow">${num ? esc(s.courseNumber(num)) : esc(s.community)}</p>
      <h1><span style="view-transition-name:${vt.title}">${esc(course.courseName)}</span></h1>
      <div class="chips">
        <span class="chip">${ICONS.layers}<strong>${esc(s.modules(course.modules.length))}</strong></span>
        <span class="chip">${ICONS.book}<strong>${esc(s.lessons(course.lessons.length))}</strong></span>
        ${videos ? `<span class="chip">${ICONS.video}<strong>${esc(s.videos(videos))}</strong></span>` : ''}
        ${updated ? `<span class="chip">${esc(s.updated(updated))}</span>` : ''}
      </div>
      ${progressBlock(s, ids)}
      ${first ? `<a class="btn btn-primary" href="${encodePath(first.relPath)}" data-course-start="${esc(ids.join(' '))}" data-hrefs="${esc(hrefs.join(' '))}" data-label-continue="${esc(s.continueCourse)}"><span class="cta-label">${esc(s.startCourse)}</span>${ICONS.arrowRight}</a>` : ''}
    </div>
    <div class="cover">${course.coverPath
        ? `<img src="${encodePath(course.coverPath)}" alt="" style="view-transition-name:${vt.cover}">`
        : `<div class="cover-fallback">${ICONS.image}</div>`}</div>
  </section>
  <div class="toolbar">
    <label class="search">${ICONS.search}<span class="sr-only">${esc(s.searchLessons)}</span>
      <input type="search" placeholder="${esc(s.searchLessons)}" data-lesson-search autocomplete="off"></label>
    <button type="button" class="btn" data-expand="open">${esc(s.expandAll)}</button>
    <button type="button" class="btn" data-expand="close">${esc(s.collapseAll)}</button>
  </div>
  <div class="modules">${modules}</div>
  <p class="empty" data-no-matches hidden>${esc(s.noMatches)}</p>
</main>`;

    return renderPage({ lang, s, title: `${course.courseName} · ${groupTitle(course)}`, body });
}

/**
 * Re-renders the course page and, by default, every lesson page of a course
 * folder from what is on disk. Works offline. Lessons whose body cannot be
 * found are left untouched.
 */
async function regenerateIndex(
    courseDir: string = path.join(process.cwd(), 'downloads'),
    options: RegenerateOptions = {}
) {
    const log = options.silent ? () => {} : console.log;
    const warn = options.silent ? () => {} : console.warn;

    if (!fs.existsSync(courseDir)) {
        log(`❌ Downloads directory not found: ${courseDir}`);
        return;
    }

    log(`🔍 Scanning downloads directory: ${courseDir}`);
    const course = await scanCourse(courseDir);
    const lang = resolveUiLang(course.manifest?.uiLang);

    // Remember an explicitly chosen language for later regenerations.
    const manifestPath = path.join(courseDir, '.course.json');
    if (course.manifest && explicitUiLang() && course.manifest.uiLang !== lang) {
        course.manifest.uiLang = lang;
        await writeAtomic(manifestPath, JSON.stringify(course.manifest, null, 2));
    }

    await writeIfChanged(path.join(courseDir, 'index.html'), renderCoursePage(course, lang));

    let rendered = 0;
    let skipped = 0;
    if (options.lessons !== false) {
        for (const lesson of course.lessons) {
            const loaded = await loadLessonBody(lesson);
            if (!loaded) {
                skipped += 1;
                warn(`⚠️ Could not read the body of "${lesson.title}"; its page was left as it was.`);
                continue;
            }
            if (loaded.migrated && lesson.manifest) {
                lesson.manifest.contentHtml = loaded.body.contentHtml;
                lesson.manifest.resourcesHtml = loaded.body.resourcesHtml;
                await writeAtomic(lesson.manifestPath, JSON.stringify(lesson.manifest, null, 2));
            }
            const html = renderLessonPage({ course, lesson, body: loaded.body, lang });
            if (await writeIfChanged(path.join(lesson.dirPath, 'index.html'), html)) rendered += 1;
        }
    }

    log('\n✅ Index regenerated successfully!');
    log(`📊 Found ${course.modules.length} modules with ${course.lessons.length} lessons total`);
    if (options.lessons !== false) log(`📝 Lesson pages updated: ${rendered}${skipped ? `, left untouched: ${skipped}` : ''}`);
    log(`📁 Saved to: ${path.join(courseDir, 'index.html')}`);
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    const downloadsDir = process.argv[2] || path.join(process.cwd(), 'downloads');
    regenerateIndex(downloadsDir).catch(console.error);
}

export { regenerateIndex };
