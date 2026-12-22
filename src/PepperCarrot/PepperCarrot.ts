import {
    Chapter, ChapterDetails, ContentRating, PagedResults,
    SearchRequest, Source, SourceInfo, SourceIntents, SourceManga
} from '@paperback/types';
import { SITE, API, SERIES_ID, TITLE, LICENSE, Episode, parseEpisodes, matchesTitle, coverUrl, pageUrls, requireSeries } from './Parser';

export const PepperCarrotInfo: SourceInfo = {
    version: '0.2.0',
    name: 'Pepper & Carrot',
    icon: 'icon.png',
    author: 'Butchxrz',
    authorWebsite: 'https://github.com/Butchxrz',
    description: 'Official API for the CC BY 4.0 webcomic by David Revoy and contributors. English.',
    contentRating: ContentRating.EVERYONE,
    websiteBaseURL: SITE,
    sourceTags: [],
    intents: SourceIntents.MANGA_CHAPTERS
};

export class PepperCarrot extends Source {
    requestManager = App.createRequestManager({requestsPerSecond: 1, requestTimeout: 20000});
    private cached?: { expires: number; episodes: Episode[] };
    private pending?: Promise<Episode[]>;
    private async episodes(): Promise<Episode[]> {
        if (this.cached && this.cached.expires > Date.now()) return this.cached.episodes;
        if (this.pending) return this.pending;
        const work = async () => {
            const response = await this.requestManager.schedule(App.createRequest({
                url: API + '/episodes.json', method: 'GET', headers: {'accept': 'application/json'}
            }), 1);
            if (response.status !== 200) throw new Error('Pepper&Carrot API returned HTTP ' + response.status);
            const episodes = parseEpisodes(typeof response.data === 'string' ? JSON.parse(response.data) : response.data);
            this.cached = { expires: Date.now() + 5 * 60 * 1000, episodes };
            return episodes;
        };
        this.pending = work();
        try { return await this.pending; } finally { this.pending = undefined; }
    }

    override async getSearchResults(query: SearchRequest): Promise<PagedResults> {
        if (!matchesTitle(query.title)) return App.createPagedResults({results: []});
        const list = await this.episodes();
        return App.createPagedResults({results: [App.createPartialSourceManga({
            mangaId: SERIES_ID, title: TITLE, image: coverUrl(list[list.length - 1])
        })]});
    }

    async getMangaDetails(mangaId: string): Promise<SourceManga> {
        requireSeries(mangaId);
        const list = await this.episodes();
        return App.createSourceManga({id: SERIES_ID, mangaInfo: App.createMangaInfo({
            titles: [TITLE, 'Pepper and Carrot'], image: coverUrl(list[list.length - 1]),
            status: 'ongoing', author: 'David Revoy and contributors', artist: 'David Revoy',
            desc: 'A freely licensed fantasy webcomic about a young witch and her cat. Original art and story by David Revoy; contributor credits are preserved on the original pages and episode website. Unmodified artwork. ' + LICENSE + '. Original: ' + SITE,
            tags: []
        })});
    }

    async getChapters(mangaId: string): Promise<Chapter[]> {
        requireSeries(mangaId);
        return (await this.episodes()).map(e => App.createChapter({
            id: e.id, chapNum: e.number, langCode: 'en', name: e.title
        }));
    }

    async getChapterDetails(mangaId: string, chapterId: string): Promise<ChapterDetails> {
        requireSeries(mangaId);
        const episode = (await this.episodes()).find(e => e.id === chapterId);
        if (!episode) throw new Error('Pepper&Carrot episode no longer available');
        return App.createChapterDetails({id: chapterId, mangaId, pages: pageUrls(episode)});
    }
}
