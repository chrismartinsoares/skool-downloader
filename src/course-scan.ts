/**
 * Reads a downloaded course folder (`.course.json`, module folders, each
 * lesson's `lesson.json`) into one ordered structure. Used by the course page,
 * the lesson pages and the community page so they all agree on order,
 * numbering and lesson ids.
 */
import fs from 'fs-extra';
import path from 'path';

export type CourseManifest = {
    courseName: string;
    groupName: string;
    groupDisplayName?: string;
    uiLang?: string;
    courseIndex?: number;
    courseImageUrl?: string;
    courseImagePath?: string;
    modules: Array<{ index: number; title: string; moduleDirName: string; root?: boolean }>;
    updatedAt: string;
};

export type LessonManifest = {
    lessonId?: string;
    title?: string;
    moduleIndex?: number;
    moduleTitle?: string;
    lessonIndex?: number;
    moduleDirName?: string;
    lessonDirName?: string;
    relativePath?: string;
    hasVideo?: boolean;
    resourcesCount?: number;
    linksCount?: number;
    discussionsCount?: number;
    /** Lesson body (localized HTML). Older downloads only have it inside index.html. */
    contentHtml?: string;
    /** `<li>` items of downloaded attachments. */
    resourcesHtml?: string;
    [key: string]: unknown;
};

export type ScannedLesson = {
    id: string;
    title: string;
    /** Path of the lesson page relative to the course folder, with `/`. */
    relPath: string;
    dirPath: string;
    index: number;
    /** 0-based position in the whole course. */
    order: number;
    hasVideo: boolean;
    hasExtras: boolean;
    hasIndexHtml: boolean;
    manifest: LessonManifest | null;
    manifestPath: string;
};

export type ScannedModule = {
    title: string;
    index: number;
    dirName: string;
    root: boolean;
    lessons: ScannedLesson[];
};

export type ScannedCourse = {
    dir: string;
    dirName: string;
    manifest: CourseManifest | null;
    courseName: string;
    groupName: string;
    groupDisplayName?: string;
    /** Cover image relative to the course folder, only if the file exists. */
    coverPath?: string;
    modules: ScannedModule[];
    lessons: ScannedLesson[];
};

const leadingNumber = (name: string) => parseInt(name.split('-')[0]) || 999;

async function readJson<T>(file: string): Promise<T | null> {
    try {
        return await fs.readJson(file);
    } catch {
        return null;
    }
}

async function scanLesson(courseDir: string, lessonDir: string, relDir: string): Promise<Omit<ScannedLesson, 'order'> & { moduleTitle?: string; moduleIndex?: number } | null> {
    const indexPath = path.join(lessonDir, 'index.html');
    const manifestPath = path.join(lessonDir, 'lesson.json');
    const hasIndexHtml = await fs.pathExists(indexPath);
    const manifest = (await fs.pathExists(manifestPath)) ? await readJson<LessonManifest>(manifestPath) : null;
    if (!hasIndexHtml && !manifest?.contentHtml) return null;

    const dirName = path.basename(lessonDir);
    const relPath = (manifest?.relativePath || `${relDir ? relDir + '/' : ''}${dirName}/index.html`).replace(/\\/g, '/');
    const hasVideo = (await fs.pathExists(path.join(lessonDir, 'video.mp4'))) || Boolean(manifest?.hasVideo);
    const hasExtras = Boolean(manifest?.resourcesCount || manifest?.linksCount || manifest?.discussionsCount)
        || (await fs.pathExists(path.join(lessonDir, 'links.json')))
        || (await fs.pathExists(path.join(lessonDir, 'discussions.json')));

    return {
        id: manifest?.lessonId || relPath,
        title: manifest?.title || dirName.replace(/^\d+-/, ''),
        relPath,
        dirPath: lessonDir,
        index: manifest?.lessonIndex ?? leadingNumber(dirName),
        hasVideo,
        hasExtras,
        hasIndexHtml,
        manifest,
        manifestPath,
        moduleTitle: manifest?.moduleTitle,
        moduleIndex: manifest?.moduleIndex
    };
}

function isLessonDir(dir: string) {
    return fs.pathExists(path.join(dir, 'index.html')).then(a => a || fs.pathExists(path.join(dir, 'lesson.json')));
}

export async function scanCourse(courseDir: string): Promise<ScannedCourse> {
    const manifest = (await fs.pathExists(path.join(courseDir, '.course.json')))
        ? await readJson<CourseManifest>(path.join(courseDir, '.course.json'))
        : null;

    const entries = (await fs.readdir(courseDir, { withFileTypes: true }))
        .filter(e => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'assets');

    const modules: ScannedModule[] = [];
    const rootLessons: Array<NonNullable<Awaited<ReturnType<typeof scanLesson>>>> = [];

    for (const entry of entries) {
        const entryPath = path.join(courseDir, entry.name);
        if (await isLessonDir(entryPath)) {
            const l = await scanLesson(courseDir, entryPath, '');
            if (l) rootLessons.push(l);
            continue;
        }
        const lessonEntries = (await fs.readdir(entryPath, { withFileTypes: true }))
            .filter(e => e.isDirectory() && !e.name.startsWith('.'));
        const lessons: NonNullable<Awaited<ReturnType<typeof scanLesson>>>[] = [];
        for (const le of lessonEntries) {
            const l = await scanLesson(courseDir, path.join(entryPath, le.name), entry.name);
            if (l) lessons.push(l);
        }
        if (lessons.length === 0) continue;
        lessons.sort((a, b) => a.index - b.index);
        modules.push({
            title: lessons.find(l => l.moduleTitle)?.moduleTitle || entry.name.replace(/^\d+-/, ''),
            index: lessons.find(l => l.moduleIndex !== undefined)?.moduleIndex ?? leadingNumber(entry.name),
            dirName: entry.name,
            root: false,
            lessons: lessons as ScannedLesson[]
        });
    }

    if (rootLessons.length > 0) {
        rootLessons.sort((a, b) => a.index - b.index);
        modules.push({
            title: rootLessons.find(l => l.moduleTitle)?.moduleTitle || '',
            index: rootLessons.find(l => l.moduleIndex !== undefined)?.moduleIndex ?? 0,
            dirName: '',
            root: true,
            lessons: rootLessons as ScannedLesson[]
        });
    }

    if (manifest?.modules?.length) {
        const pos = new Map(manifest.modules.map((m, i) => [m.moduleDirName, i]));
        modules.sort((a, b) => ((pos.get(a.dirName) ?? 9999) - (pos.get(b.dirName) ?? 9999)) || a.index - b.index);
    } else {
        modules.sort((a, b) => a.index - b.index);
    }

    const lessons: ScannedLesson[] = [];
    for (const m of modules) {
        for (const l of m.lessons) {
            const clean = l as ScannedLesson & { moduleTitle?: string; moduleIndex?: number };
            delete clean.moduleTitle;
            delete clean.moduleIndex;
            clean.order = lessons.length;
            lessons.push(clean);
        }
    }

    let coverPath: string | undefined;
    if (manifest?.courseImagePath && await fs.pathExists(path.join(courseDir, manifest.courseImagePath))) {
        coverPath = manifest.courseImagePath.replace(/\\/g, '/');
    }

    const dirName = path.basename(courseDir);
    return {
        dir: courseDir,
        dirName,
        manifest,
        courseName: manifest?.courseName || dirName.replace(/^\d+-/, ''),
        groupName: manifest?.groupName || path.basename(path.dirname(courseDir)),
        groupDisplayName: manifest?.groupDisplayName,
        coverPath,
        modules,
        lessons
    };
}

/** Course number as shown in the folder name (`06-Planche` → 6). */
export function courseNumber(course: ScannedCourse): number | undefined {
    const m = /^(\d+)-/.exec(course.dirName);
    if (m) return parseInt(m[1], 10);
    return course.manifest?.courseIndex !== undefined ? course.manifest.courseIndex + 1 : undefined;
}
