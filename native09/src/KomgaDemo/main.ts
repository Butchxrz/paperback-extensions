import { ContentRating, DiscoverSectionType, PaperbackInterceptor, type Request, type Response, type ExtensionImpl, type Chapter, type ChapterDetails, type DiscoverSection, type DiscoverSectionItem, type SourceManga, type SearchQuery, type PagedResults, type SearchResultItem, type AdvancedSearchForm } from '@paperback/types';
import { SearchFilterForm, type SearchFilter, type SearchFilterValue } from '@paperback/types/lib/compat/0.8/index.js';
import type Config from './pbconfig.js';
import {API,DEMO_AUTH,PAGE_SIZE,idPart,safeImageRequest,cover,tile,pageIndex,nextPage,searchBody,chapterBody,pageUrls,genreIds,genreTag,genreOption,type Series,type Book,type Page} from './Catalog.js';

export class DemoImageInterceptor extends PaperbackInterceptor {
  override async interceptRequest(request:Request):Promise<Request>{
    if(safeImageRequest(request.url))request.headers={...request.headers,Authorization:DEMO_AUTH};
    return request;
  }
  override async interceptResponse(_request:Request,_response:Response,data:ArrayBuffer):Promise<ArrayBuffer>{return data;}
}
export class KomgaDemoExtension implements ExtensionImpl<typeof Config>{
  private imageInterceptor=new DemoImageInterceptor('images');
  async initialise():Promise<void>{this.imageInterceptor.registerInterceptor();}
  private async json<T>(path:string,body?:object):Promise<T>{
    const [response,data]=await Application.scheduleRequest({url:API+path,method:body?'POST':'GET',headers:{Authorization:DEMO_AUTH,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
    if(response.status!==200)throw Error('Komga demo returned HTTP '+response.status);
    return JSON.parse(Application.arrayBufferToUTF8String(data)) as T;
  }
  async getAdvancedSearchForm(query:SearchQuery<SearchFilterValue[]>):Promise<AdvancedSearchForm>{
    const genres=await this.json<string[]>('/genres');
    const filters:SearchFilter[]=[{type:'multiselect',id:'genres',title:'Genres',allowEmptySelection:true,allowExclusion:false,maximum:undefined,options:genres.map(genreOption),value:{}}];
    return new SearchFilterForm(query.metadata,filters);
  }
  async getSearchResults(query:SearchQuery<SearchFilterValue[]>,metadata:unknown):Promise<PagedResults<SearchResultItem>>{
    const page=pageIndex(metadata);
    const result=await this.json<Page<Series>>('/series/list?page='+page+'&size='+PAGE_SIZE+'&sort=titleSort,asc',searchBody(query.title??'',genreIds(query.metadata)));
    return {items:result.content.map(tile),metadata:nextPage(result,page)};
  }
  async getMangaDetails(mangaId:string):Promise<SourceManga>{
    const s=await this.json<Series>('/series/'+idPart(mangaId));
    const authors=s.booksMetadata?.authors??[];
    return {mangaId,mangaInfo:{primaryTitle:s.metadata.title||s.name,secondaryTitles:[],thumbnailUrl:cover(s.id),contentRating:ContentRating.EVERYONE,status:(s.metadata.status??'unknown').toLowerCase(),author:authors.filter(a=>a.role==='writer').map(a=>a.name).join(', '),artist:authors.filter(a=>a.role==='penciller').map(a=>a.name).join(', '),synopsis:s.metadata.summary||s.booksMetadata?.summary||'Official Komga demonstration library.',tagGroups:[{id:'genres',title:'Genres',tags:(s.metadata.genres??[]).map(genreTag)}]}};
  }
  async getChapters(sourceManga:SourceManga):Promise<Chapter[]>{
    const result=await this.json<Page<Book>>('/books/list?unpaged=true&sort=metadata.numberSort,desc',chapterBody(sourceManga.mangaId));
    return result.content.map(b=>({chapterId:b.id,sourceManga,chapNum:b.metadata.numberSort??(Number(b.metadata.number)||0),volume:0,langCode:'en',title:b.metadata.title??'',...(b.metadata.releaseDate||b.fileLastModified?{publishDate:new Date(b.metadata.releaseDate||b.fileLastModified!)}:{})}));
  }
  async getChapterDetails(chapter:Chapter):Promise<ChapterDetails>{
    const pages=pageUrls(chapter.chapterId,await this.json<{number:number;mediaType?:string}[]>('/books/'+idPart(chapter.chapterId)+'/pages'));
    if(!pages.length)throw Error('No readable pages in this demo book');
    return {id:chapter.chapterId,mangaId:chapter.sourceManga.mangaId,pages};
  }
  async getDiscoverSections():Promise<DiscoverSection[]>{return [{id:'catalog',title:'Browse library',type:DiscoverSectionType.simpleCarousel},{id:'latest',title:'Recently added or updated',type:DiscoverSectionType.simpleCarousel}]}
  async getDiscoverSectionItems(section:DiscoverSection,metadata:unknown):Promise<PagedResults<DiscoverSectionItem>>{
    const page=pageIndex(metadata);
    const result=section.id==='catalog'?await this.json<Page<Series>>('/series/list?page='+page+'&size='+PAGE_SIZE+'&sort=titleSort,asc',searchBody('')):section.id==='latest'?await this.json<Page<Series>>('/series/latest?page='+page+'&size='+PAGE_SIZE):undefined;
    if(!result)throw Error('Unknown discovery section');
    return {items:result.content.map(s=>({type:'simpleCarouselItem',...tile(s)})),metadata:nextPage(result,page)};
  }
}
export const KomgaDemo=new KomgaDemoExtension();
