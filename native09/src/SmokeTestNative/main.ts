import { ContentRating, type Chapter, type ChapterDetails, type ExtensionImpl, type PagedResults, type SearchQuery, type SearchResultItem, type SourceManga } from '@paperback/types';
import type Config from './pbconfig.js';
import { SAMPLE, searchMatches, pageUrls, validateManga, validateChapter } from './Catalog.js';

export class SmokeTestExtension implements ExtensionImpl<typeof Config> {
  async initialise(): Promise<void> {}
  async getSearchResults(query: SearchQuery<unknown>, _metadata: unknown): Promise<PagedResults<SearchResultItem>> {
    return { items: searchMatches(query.title) ? [{ mangaId: SAMPLE.id, title: SAMPLE.title, imageUrl: pageUrls()[0], subtitle: undefined }] : [], metadata: undefined };
  }
  async getMangaDetails(mangaId: string): Promise<SourceManga> {
    validateManga(mangaId);
    return { mangaId, mangaInfo: { primaryTitle: SAMPLE.title, secondaryTitles: [], thumbnailUrl: pageUrls()[0], contentRating: ContentRating.EVERYONE, status: 'completed', author: 'Butchxrz', artist: 'Butchxrz', synopsis: 'Two original geometric test pages. Not a real manga.', tagGroups: [] } };
  }
  async getChapters(sourceManga: SourceManga): Promise<Chapter[]> {
    validateManga(sourceManga.mangaId);
    return [{ chapterId: SAMPLE.chapterId, sourceManga, chapNum: 1, volume: 0, langCode: 'en', title: 'Installation test', publishDate: new Date('2026-12-22T00:00:00Z') }];
  }
  async getChapterDetails(chapter: Chapter): Promise<ChapterDetails> {
    validateManga(chapter.sourceManga.mangaId);
    validateChapter(chapter.chapterId);
    return { id: chapter.chapterId, mangaId: chapter.sourceManga.mangaId, pages: pageUrls() };
  }
}
export const SmokeTestNative = new SmokeTestExtension();
