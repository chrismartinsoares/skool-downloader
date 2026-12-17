/**
 * UI strings of the offline backup pages, in English and Spanish.
 *
 * The language is chosen once per course and stored in `.course.json` as
 * `uiLang`, so regenerating the pages later keeps it. Order of precedence:
 * `--lang` flag, `SKOOL_UI_LANG`, the language already stored for the course,
 * and finally the system locale (Spanish when it starts with "es").
 */

export type UiLang = 'en' | 'es';

export const UI_LANGS: readonly UiLang[] = ['en', 'es'];

/** Accepts exactly "en" or "es" (any case); anything else is undefined. */
export function parseUiLang(value: string | null | undefined): UiLang | undefined {
    const v = value?.trim().toLowerCase();
    return v === 'en' || v === 'es' ? v : undefined;
}

/** Language chosen explicitly by the user: the CLI flag, else `SKOOL_UI_LANG`. */
export function explicitUiLang(flag?: string | null): UiLang | undefined {
    return parseUiLang(flag) ?? parseUiLang(process.env.SKOOL_UI_LANG);
}

/** Spanish when the system locale is Spanish, English otherwise. */
export function detectUiLang(): UiLang {
    try {
        const locale = Intl.DateTimeFormat().resolvedOptions().locale || '';
        return locale.toLowerCase().startsWith('es') ? 'es' : 'en';
    } catch {
        return 'en';
    }
}

const LOCALES: Record<UiLang, string> = { en: 'en-US', es: 'es-ES' };

/** "Dec 17, 2026" / "17 dic 2026"; empty for a missing or invalid date. */
export function formatDate(lang: UiLang, iso?: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: 'medium' }).format(d);
}

type Plural = (n: number) => string;

export type UiStrings = {
    htmlLang: string;
    courses: Plural;
    modules: Plural;
    lessons: Plural;
    videos: Plural;
    posts: Plural;
    comments: Plural;
    updated: (date: string) => string;
    community: string;
    communitySubtitle: string;
    courseNumber: (n: number) => string;
    moduleNumber: (n: number) => string;
    rootModule: string;
    noCover: string;
    progressLabel: (done: number, total: number) => string;
    continueTitle: string;
    continueCta: string;
    startCourse: string;
    continueCourse: string;
    backToCommunity: string;
    backToCourse: string;
    searchLessons: string;
    noMatches: string;
    expandAll: string;
    collapseAll: string;
    lessonOf: (n: number, total: number) => string;
    outline: string;
    openOutline: string;
    closeOutline: string;
    previous: string;
    next: string;
    markComplete: string;
    completed: string;
    lessonVideo: string;
    textLesson: string;
    hasAttachments: string;
    resourcesTitle: string;
    linksTitle: string;
    discussionsTitle: string;
    noComments: string;
    viewOnSkool: string;
    commentsIncomplete: string;
    notSaved: string;
    unknownError: string;
    toggleTheme: string;
    keyboardHint: string;
    linkKinds: Record<string, string>;
};

const plural = (one: string, many: string): Plural => (n) => `${n} ${n === 1 ? one : many}`;

export const STRINGS: Record<UiLang, UiStrings> = {
    en: {
        htmlLang: 'en',
        courses: plural('course', 'courses'),
        modules: plural('module', 'modules'),
        lessons: plural('lesson', 'lessons'),
        videos: plural('video', 'videos'),
        posts: plural('post', 'posts'),
        comments: plural('comment', 'comments'),
        updated: (date) => `Updated ${date}`,
        community: 'Community',
        communitySubtitle: 'All downloaded courses of this community, available offline.',
        courseNumber: (n) => `Course ${n}`,
        moduleNumber: (n) => `Module ${n}`,
        rootModule: 'General',
        noCover: 'No cover image',
        progressLabel: (done, total) => `${done} of ${total} completed`,
        continueTitle: 'Continue where you left off',
        continueCta: 'Resume',
        startCourse: 'Start course',
        continueCourse: 'Continue',
        backToCommunity: 'Back to community',
        backToCourse: 'Back to course',
        searchLessons: 'Search lessons…',
        noMatches: 'No lessons match your search.',
        expandAll: 'Expand all',
        collapseAll: 'Collapse all',
        lessonOf: (n, total) => `Lesson ${n} of ${total}`,
        outline: 'Course outline',
        openOutline: 'Open course outline',
        closeOutline: 'Close course outline',
        previous: 'Previous',
        next: 'Next',
        markComplete: 'Mark as completed',
        completed: 'Completed',
        lessonVideo: 'Video lesson',
        textLesson: 'Text lesson',
        hasAttachments: 'Has resources or links',
        resourcesTitle: 'Resources & attachments',
        linksTitle: 'Links & saved documents',
        discussionsTitle: 'Community discussions',
        noComments: 'no comments',
        viewOnSkool: 'View on Skool',
        commentsIncomplete: 'Comments incomplete',
        notSaved: 'not saved',
        unknownError: 'unknown error',
        toggleTheme: 'Toggle light/dark theme',
        keyboardHint: 'Tip: use ← and → to move between lessons.',
        linkKinds: {
            'google-doc': 'Google Doc',
            'google-sheet': 'Google Sheet',
            'google-slides': 'Google Slides',
            'google-drive-file': 'Drive file',
            'google-drive-folder': 'Drive folder',
            'google-form': 'Google Form',
            miro: 'Miro board',
            skool: 'Skool link',
            video: 'Video',
            web: 'Web link'
        }
    },
    es: {
        htmlLang: 'es',
        courses: plural('curso', 'cursos'),
        modules: plural('módulo', 'módulos'),
        lessons: plural('lección', 'lecciones'),
        videos: plural('vídeo', 'vídeos'),
        posts: plural('publicación', 'publicaciones'),
        comments: plural('comentario', 'comentarios'),
        updated: (date) => `Actualizado el ${date}`,
        community: 'Comunidad',
        communitySubtitle: 'Todos los cursos descargados de esta comunidad, disponibles sin conexión.',
        courseNumber: (n) => `Curso ${n}`,
        moduleNumber: (n) => `Módulo ${n}`,
        rootModule: 'General',
        noCover: 'Sin imagen de portada',
        progressLabel: (done, total) => `${done} de ${total} completadas`,
        continueTitle: 'Continúa donde lo dejaste',
        continueCta: 'Reanudar',
        startCourse: 'Empezar curso',
        continueCourse: 'Continuar',
        backToCommunity: 'Volver a la comunidad',
        backToCourse: 'Volver al curso',
        searchLessons: 'Buscar lecciones…',
        noMatches: 'Ninguna lección coincide con la búsqueda.',
        expandAll: 'Desplegar todo',
        collapseAll: 'Plegar todo',
        lessonOf: (n, total) => `Lección ${n} de ${total}`,
        outline: 'Índice del curso',
        openOutline: 'Abrir el índice del curso',
        closeOutline: 'Cerrar el índice del curso',
        previous: 'Anterior',
        next: 'Siguiente',
        markComplete: 'Marcar como completada',
        completed: 'Completada',
        lessonVideo: 'Lección en vídeo',
        textLesson: 'Lección de texto',
        hasAttachments: 'Tiene recursos o enlaces',
        resourcesTitle: 'Recursos y adjuntos',
        linksTitle: 'Enlaces y documentos guardados',
        discussionsTitle: 'Debates de la comunidad',
        noComments: 'sin comentarios',
        viewOnSkool: 'Ver en Skool',
        commentsIncomplete: 'Comentarios incompletos',
        notSaved: 'no guardado',
        unknownError: 'error desconocido',
        toggleTheme: 'Cambiar entre tema claro y oscuro',
        keyboardHint: 'Consejo: usa ← y → para pasar de una lección a otra.',
        linkKinds: {
            'google-doc': 'Documento de Google',
            'google-sheet': 'Hoja de cálculo de Google',
            'google-slides': 'Presentación de Google',
            'google-drive-file': 'Archivo de Drive',
            'google-drive-folder': 'Carpeta de Drive',
            'google-form': 'Formulario de Google',
            miro: 'Tablero de Miro',
            skool: 'Enlace de Skool',
            video: 'Vídeo',
            web: 'Enlace web'
        }
    }
};

export function strings(lang: UiLang): UiStrings {
    return STRINGS[lang] ?? STRINGS.en;
}
