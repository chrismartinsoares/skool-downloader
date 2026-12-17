import fs from 'fs-extra';
import path from 'path';
import { scanCourse, courseNumber, type ScannedCourse } from './course-scan.js';
import { formatDate, strings, type UiLang } from './i18n.js';
import { ICONS, encodePath, esc, progressBlock, renderPage, themeToggle } from './html-theme.js';
import { courseVt, groupTitle, resolveUiLang } from './render-lesson.js';

type RegenerateOptions = {
    silent?: boolean;
};

async function writeAtomicHtml(filePath: string, content: string) {
    try {
        if ((await fs.readFile(filePath, 'utf8')) === content) return;
    } catch { /* missing */ }
    const tempPath = `${filePath}.tmp`;
    await fs.writeFile(tempPath, content);
    await fs.move(tempPath, filePath, { overwrite: true });
}

function sortCourses(courses: ScannedCourse[]) {
    // Classroom order first, as on Skool. Courses saved before courseIndex
    // existed have none and keep the old order after them.
    return courses.sort((a, b) => {
        const na = courseNumber(a);
        const nb = courseNumber(b);
        if (na !== undefined || nb !== undefined) return (na ?? Infinity) - (nb ?? Infinity);
        const ua = a.manifest?.updatedAt;
        const ub = b.manifest?.updatedAt;
        if (ua && ub) return new Date(ub).getTime() - new Date(ua).getTime();
        return a.courseName.localeCompare(b.courseName);
    });
}

export function renderGroupPage(groupDirName: string, courses: ScannedCourse[], lang: UiLang): string {
    const s = strings(lang);
    const title = courses.map(c => c.groupDisplayName).find(Boolean) || courses[0]?.groupName || groupDirName;
    const groupKey = courses[0]?.groupName || groupDirName;
    const totalLessons = courses.reduce((n, c) => n + c.lessons.length, 0);
    const totalVideos = courses.reduce((n, c) => n + c.lessons.filter(l => l.hasVideo).length, 0);
    const latest = courses.map(c => c.manifest?.updatedAt).filter((d): d is string => Boolean(d)).sort().pop();

    const cards = courses.map(c => {
        const vt = courseVt(c);
        const num = courseNumber(c);
        const videos = c.lessons.filter(l => l.hasVideo).length;
        const cover = c.coverPath
            ? `<img src="${encodePath(c.dirName)}/${encodePath(c.coverPath)}" alt="" loading="lazy" style="view-transition-name:${vt.cover}">`
            : `<div class="cover-fallback">${ICONS.image}</div>`;
        return `
      <a class="course-card" href="${encodePath(c.dirName)}/index.html">
        <div class="cover">${cover}</div>
        <div class="body">
          ${num ? `<span class="num">${esc(s.courseNumber(num))}</span>` : ''}
          <h2><span style="view-transition-name:${vt.title}">${esc(c.courseName)}</span></h2>
          <div class="stats">
            <span>${ICONS.layers}${esc(s.modules(c.modules.length))}</span>
            <span>${ICONS.book}${esc(s.lessons(c.lessons.length))}</span>
            ${videos ? `<span>${ICONS.video}${esc(s.videos(videos))}</span>` : ''}
          </div>
          ${progressBlock(s, c.lessons.map(l => l.id))}
        </div>
      </a>`;
    }).join('');

    const body = `
<header class="topbar">
  <nav class="crumbs" aria-label="breadcrumb"><span class="current">${ICONS.home} ${esc(title)}</span></nav>
  <span class="spacer"></span>
  ${themeToggle(s)}
</header>
<main class="shell">
  <section class="group-hero">
    <p class="eyebrow">${esc(s.community)}</p>
    <h1>${esc(title)}</h1>
    <p>${esc(s.communitySubtitle)}</p>
    <div class="chips">
      <span class="chip">${ICONS.layers}<strong>${esc(s.courses(courses.length))}</strong></span>
      <span class="chip">${ICONS.book}<strong>${esc(s.lessons(totalLessons))}</strong></span>
      ${totalVideos ? `<span class="chip">${ICONS.video}<strong>${esc(s.videos(totalVideos))}</strong></span>` : ''}
      ${latest ? `<span class="chip">${esc(s.updated(formatDate(lang, latest)))}</span>` : ''}
    </div>
  </section>
  <a class="continue-card" href="#" data-continue="${esc(groupKey)}" hidden>
    <span class="play">${ICONS.play}</span>
    <span class="meta">
      <span class="label">${esc(s.continueTitle)}</span>
      <span class="title" style="display:block"></span>
      <span class="sub" style="display:block"></span>
    </span>
    <span class="btn btn-primary"><span class="cta-label">${esc(s.continueCta)}</span>${ICONS.arrowRight}</span>
  </a>
  <section class="course-grid">${cards}</section>
</main>`;

    return renderPage({ lang, s, title: `${title} · ${s.courses(courses.length)}`, body });
}

async function regenerateGroupIndex(
    groupDir: string,
    options: RegenerateOptions = {}
) {
    const log = options.silent ? () => {} : console.log;
    const warn = options.silent ? () => {} : console.warn;

    if (!fs.existsSync(groupDir)) {
        log(`Group directory not found: ${groupDir}`);
        return;
    }

    const entries = await fs.readdir(groupDir, { withFileTypes: true });
    const courseDirs = entries.filter(entry => entry.isDirectory() && !entry.name.startsWith('.'));

    const courses: ScannedCourse[] = [];
    for (const dir of courseDirs) {
        try {
            const course = await scanCourse(path.join(groupDir, dir.name));
            if (course.lessons.length > 0 || course.manifest) courses.push(course);
        } catch (err) {
            warn(`⚠️ Skipping ${dir.name}: ${String(err)}`);
        }
    }

    if (courses.length === 0) {
        warn('No courses found to build group index.');
        return;
    }

    sortCourses(courses);
    const lang = resolveUiLang(courses.map(c => c.manifest?.uiLang).find(Boolean));
    const html = renderGroupPage(path.basename(groupDir), courses, lang);
    const indexPath = path.join(groupDir, 'index.html');
    await writeAtomicHtml(indexPath, html);

    log('Group index regenerated successfully.');
    log(`Saved to: ${indexPath}`);
}

export { regenerateGroupIndex };
