import { ContentRating, type Chapter, type ChapterDetails, type ExtensionImpl, type PagedResults, type SearchQuery, type SearchResultItem, type SourceManga } from '@paperback/types';
import type Config from './pbconfig.js';
import { API, SITE, SERIES_ID, TITLE, LICENSE, parseEpisodes, matchesTitle, coverUrl, pageUrls, requireSeries, type Episode } from './Parser.js';

export class PepperCarrotExtension implements ExtensionImpl<typeof Config> {
  private cached?: { expires: number; episodes: Episode[] };
  private pending?: Promise<Episode[]>;
  async initialise(): Promise<void> {}
  private async episodes(): Promise<Episode[]> {
    if (this.cached && this.cached.expires > Date.now()) return this.cached.episodes;
    if (this.pending) return this.pending;
    this.pending = (async () => {
      const [response, data] = await Application.scheduleRequest({ url: API + '/episodes.json', method: 'GET', headers: { accept: 'application/json' } });
      if (response.status !== 200) throw new Error('Pepper&Carrot API returned HTTP ' + response.status);
      const episodes = parseEpisodes(JSON.parse(Application.arrayBufferToUTF8String(data)));
      this.cached = { expires: Date.now() + 5 * 60 * 1000, episodes };
      return episodes;
    })();
    try { return await this.pending; } finally { this.pending = undefined; }
  }
  async getSearchResults(query: SearchQuery<unknown>, _metadata: unknown): Promise<PagedResults<SearchResultItem>> {
    if (!matchesTitle(query.title)) return { items: [], metadata: undefined };
    const list = await this.episodes();
    return { items: [{ mangaId: SERIES_ID, title: TITLE, imageUrl: coverUrl(list[list.length - 1]), subtitle: undefined }], metadata: undefined };
  }
  async getMangaDetails(mangaId: string): Promise<SourceManga> {
    requireSeries(mangaId);
    const list = await this.episodes();
    return { mangaId, mangaInfo: {
      primaryTitle: TITLE, secondaryTitles: ['Pepper and Carrot'], thumbnailUrl: coverUrl(list[list.length - 1]), contentRating: ContentRating.EVERYONE,
      status: 'ongoing', author: 'David Revoy and contributors', artist: 'David Revoy',
      synopsis: 'A freely licensed fantasy webcomic about a young witch and her cat. Original art and story by David Revoy; contributor credits preserved. Unmodified artwork. ' + LICENSE + '. Original: ' + SITE, tagGroups: []
    } };
  }
  async getChapters(sourceManga: SourceManga): Promise<Chapter[]> {
    requireSeries(sourceManga.mangaId);
    return (await this.episodes()).map(e => ({ chapterId: e.id, sourceManga, chapNum: e.number, volume: 0, langCode: 'en', title: e.title }));
  }
  async getChapterDetails(chapter: Chapter): Promise<ChapterDetails> {
    requireSeries(chapter.sourceManga.mangaId);
    const episode = (await this.episodes()).find(e => e.id === chapter.chapterId);
    if (!episode) throw new Error('Pepper&Carrot episode no longer available');
    return { id: chapter.chapterId, mangaId: chapter.sourceManga.mangaId, pages: pageUrls(episode) };
  }
}
export const PepperCarrotNative = new PepperCarrotExtension();
