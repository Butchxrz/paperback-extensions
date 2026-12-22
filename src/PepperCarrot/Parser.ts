export const SITE = 'https://www.peppercarrot.com';
export const API = SITE + '/0_sources';
export const SERIES_ID = 'pepper-and-carrot';
export const TITLE = 'Pepper & Carrot';
export const LICENSE = 'CC BY 4.0: https://creativecommons.org/licenses/by/4.0/';
export interface Episode { id: string; number: number; title: string; pageCount: number }
export function parseEpisodes(input: unknown): Episode[] {
    if (!Array.isArray(input)) throw new Error('Invalid Pepper&Carrot episode index');
    const seen = new Set<string>();
    const episodes: Episode[] = [];
    for (const raw of input) {
        if (typeof raw !== 'object' || raw === null) continue;
        const item = raw as Record<string, unknown>;
        if (typeof item.name !== 'string' || typeof item.total_pages !== 'number' ||
            !Number.isInteger(item.total_pages) || item.total_pages < 1 || item.total_pages > 200 ||
            !Array.isArray(item.translated_languages) || !item.translated_languages.includes('en')) continue;
        const match = /^ep(\d{2,4})_([A-Za-z0-9-]+)$/.exec(item.name);
        if (!match || Number(match[1]) < 1 || seen.has(item.name)) continue;
        seen.add(item.name);
        episodes.push({ id: item.name, number: Number(match[1]), title: match[2].replace(/-/g, ' '), pageCount: item.total_pages });
    }
    if (!episodes.length) throw new Error('No English Pepper&Carrot episodes found');
    return episodes.sort((a,b) => b.number - a.number);
}
export function matchesTitle(query?: string): boolean {
    const normalize = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
    return normalize(TITLE).includes(normalize(query ?? ''));
}
function prefix(episode: Episode): string {
    return API + '/' + episode.id + '/low-res/en_Pepper-and-Carrot_by-David-Revoy_E' + String(episode.number).padStart(2, '0');
}
export function coverUrl(episode: Episode): string { return prefix(episode) + '.jpg'; }
export function pageUrls(episode: Episode): string[] {
    return Array.from({length: episode.pageCount + 1}, (_, n) => prefix(episode) + 'P' + String(n).padStart(2, '0') + '.jpg');
}
export function episodeWebUrl(episode: Episode): string { return SITE + '/en/webcomic/' + episode.id + '.html'; }
export function requireSeries(id: string): void { if (id !== SERIES_ID) throw new Error('Unknown Pepper&Carrot series'); }
