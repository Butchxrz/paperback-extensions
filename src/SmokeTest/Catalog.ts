export const BASE_URL = 'https://butchxrz.github.io/paperback-extensions/0.8';
export const SAMPLE = { id: 'smoke-test', title: 'Paperback Smoke Test', chapterId: 'chapter-1' } as const;

export function searchMatches(query: string | undefined): boolean {
    const term = (query ?? '').trim().toLowerCase();
    return SAMPLE.title.toLowerCase().includes(term);
}
export function pageUrls(): string[] {
    return [1, 2].map(n => BASE_URL + '/demo/page-' + n + '.png');
}
export function validateManga(id: string): void {
    if (id !== SAMPLE.id) throw new Error('Unknown test title: ' + id);
}
export function validateChapter(id: string): void {
    if (id !== SAMPLE.chapterId) throw new Error('Unknown test chapter: ' + id);
}
