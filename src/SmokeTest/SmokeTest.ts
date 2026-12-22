import {
    Chapter, ChapterDetails, ContentRating, PagedResults,
    SearchRequest, Source, SourceInfo, SourceIntents, SourceManga
} from '@paperback/types';
import { BASE_URL, SAMPLE, searchMatches, pageUrls, validateManga, validateChapter } from './Catalog';

export const SmokeTestInfo: SourceInfo = {
    version: '0.1.0',
    name: 'Paperback Smoke Test',
    icon: 'icon.png',
    author: 'Butchxrz',
    authorWebsite: 'https://github.com/Butchxrz',
    description: 'Synthetic test content to verify repository installation and reading.',
    contentRating: ContentRating.EVERYONE,
    websiteBaseURL: BASE_URL,
    sourceTags: [],
    intents: SourceIntents.MANGA_CHAPTERS
};

export class SmokeTest extends Source {
    requestManager = App.createRequestManager({ requestsPerSecond: 1, requestTimeout: 10000 });

    async getMangaDetails(mangaId: string): Promise<SourceManga> {
        validateManga(mangaId);
        return App.createSourceManga({
            id: mangaId,
            mangaInfo: App.createMangaInfo({
                titles: [SAMPLE.title],
                image: pageUrls()[0],
                status: 'completed',
                author: 'Butchxrz',
                artist: 'Butchxrz',
                desc: 'Two original geometric test pages. Not a real manga.',
                tags: []
            })
        });
    }

    async getChapters(mangaId: string): Promise<Chapter[]> {
        validateManga(mangaId);
        return [App.createChapter({
            id: SAMPLE.chapterId, chapNum: 1, langCode: 'en',
            name: 'Installation test', time: new Date('2026-12-22T00:00:00Z')
        })];
    }

    async getChapterDetails(mangaId: string, chapterId: string): Promise<ChapterDetails> {
        validateManga(mangaId);
        validateChapter(chapterId);
        return App.createChapterDetails({ id: chapterId, mangaId, pages: pageUrls() });
    }

    override async getSearchResults(query: SearchRequest): Promise<PagedResults> {
        return App.createPagedResults({
            results: searchMatches(query.title) ? [App.createPartialSourceManga({
                mangaId: SAMPLE.id, title: SAMPLE.title, image: pageUrls()[0]
            })] : []
        });
    }
}
