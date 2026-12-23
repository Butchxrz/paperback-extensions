import {ContentRating,DiscoverSectionType,type ExtensionImpl,type Chapter,type ChapterDetails,type DiscoverSection,type DiscoverSectionItem,type SourceManga,type SearchQuery,type PagedResults,type SearchResultItem,type AdvancedSearchForm,type Form} from '@paperback/types';
import {SearchFilterForm,type SearchFilter,type SearchFilterValue} from '@paperback/types/lib/compat/0.8/index.js';
import type Config from './pbconfig.js';
import * as p from './Catalog.js';
import {JsonClient} from '../shared/JsonClient.js';
import {MangaDexSettings,dataSaver} from './Settings.js';

export class MangaDexExtension implements ExtensionImpl<typeof Config>{
  private client=new JsonClient(async(url,headers)=>{
    const [response,data]=await Application.scheduleRequest({url,method:'GET',headers});
    return {status:response.status,headers:response.headers,body:Application.arrayBufferToUTF8String(data)};
  },p.AGENT,()=>Date.now(),ms=>Application.sleep(ms/1000));
  private json<T>(url:string,ttl=0):Promise<T>{return this.client.get<T>(url,ttl);}
  async getSettingsForm():Promise<Form>{return new MangaDexSettings();}
  async initialise():Promise<void>{}
  private async removals(){return p.policy(await this.json<unknown>(p.POLICY));}
  private async manga(mangaId:string,policy:p.RemovalPolicy,fresh=false){const m=(await this.json<p.Single<p.Manga>>(p.API+p.mangaPath(mangaId),fresh?0:60000)).data;if(!p.visible(m,policy)||m.id!==mangaId)throw Error('This MangaDex title is not available in this reader');return m}
  async getAdvancedSearchForm(query:SearchQuery<SearchFilterValue[]>):Promise<AdvancedSearchForm>{
    const list=await this.json<p.List<p.Tag>>(p.API+'/manga/tag',300000);
    const filters:SearchFilter[]=[{type:'multiselect',id:'genres',title:'Genres',allowEmptySelection:true,allowExclusion:false,maximum:undefined,options:list.data.filter(t=>t.attributes.group==='genre'&&p.uuid(t.id)).map(t=>({id:t.id,value:p.local(t.attributes.name)})),value:{}}];
    return new SearchFilterForm(query.metadata,filters);
  }
  async getSearchResults(query:SearchQuery<SearchFilterValue[]>,metadata:unknown):Promise<PagedResults<SearchResultItem>>{
    const policy=await this.removals();
    const r=await this.json<p.List<p.Manga>>(p.API+p.searchPath(query.title??'',p.offsetOf(metadata),p.selectedTags(query.metadata)),30000);
    return {items:r.data.filter(m=>p.visible(m,policy)).map(p.tile),metadata:p.next(r)};
  }
  async getMangaDetails(mangaId:string):Promise<SourceManga>{
    const m=await this.manga(mangaId,await this.removals());const a=m.attributes;
    return {mangaId,mangaInfo:{primaryTitle:p.title(m),secondaryTitles:(a.altTitles??[]).map(t=>p.local(t)).filter(Boolean),thumbnailUrl:p.cover(m),contentRating:ContentRating.EVERYONE,status:a.status??'unknown',author:p.relations(m,'author').map(x=>x.attributes?.name??'').filter(Boolean).join(', '),artist:p.relations(m,'artist').map(x=>x.attributes?.name??'').filter(Boolean).join(', '),synopsis:p.local(a.description)+'\n\nSource: MangaDex — '+p.SITE+'/title/'+mangaId,tagGroups:[{id:'genres',title:'Genres',tags:(a.tags??[]).filter(t=>t.attributes.group==='genre'&&p.uuid(t.id)).map(t=>({id:t.id,title:p.local(t.attributes.name)}))}]}};
  }
  async getChapters(sourceManga:SourceManga):Promise<Chapter[]>{
    const mangaId=sourceManga.mangaId;const policy=await this.removals();await this.manga(mangaId,policy,true);
    const chapters:Chapter[]=[];const seen=new Set<string>();
    for(let offset=0;offset<10000;){
      const r=await this.json<p.List<p.Entry>>(p.API+p.feedPath(mangaId,offset));
      for(const c of r.data){if(seen.has(c.id)||!p.readable(c,mangaId,policy))continue;seen.add(c.id);const a=c.attributes;const credit=p.credits(c)!;const date=new Date(a.readableAt??a.publishAt??'');chapters.push({chapterId:c.id,sourceManga,chapNum:Number(a.chapter)||0,volume:Number(a.volume)||0,langCode:'en',title:(a.title?a.title+' — ':'')+credit,version:credit,...(Number.isFinite(date.getTime())?{publishDate:date}:{})});}
      const next=p.next(r);if(!next||next.offset<=offset)break;offset=next.offset;
    }
    return chapters;
  }
  async getChapterDetails(chapter:Chapter):Promise<ChapterDetails>{
    const mangaId=chapter.sourceManga.mangaId;const policy=await this.removals();await this.manga(mangaId,policy,true);const c=(await this.json<p.Single<p.Entry>>(p.API+p.chapterPath(chapter.chapterId))).data;
    if(c.id!==chapter.chapterId||!p.readable(c,mangaId,policy))throw Error('This chapter is not available in this reader');
    const r=await this.json<p.AtHome>(p.API+'/at-home/server/'+p.id(c.id)+'?forcePort443=true');
    return {id:c.id,mangaId,pages:p.pageUrls(r,dataSaver())};
  }
  async getDiscoverSections():Promise<DiscoverSection[]>{return [{id:'popular',title:'Popular on MangaDex',type:DiscoverSectionType.simpleCarousel},{id:'recent',title:'Recently updated on MangaDex',type:DiscoverSectionType.simpleCarousel},{id:'new',title:'New to MangaDex',type:DiscoverSectionType.simpleCarousel},{id:'top',title:'Highest rated on MangaDex',type:DiscoverSectionType.simpleCarousel}]}
  async getDiscoverSectionItems(section:DiscoverSection,metadata:unknown):Promise<PagedResults<DiscoverSectionItem>>{
    const sort=p.discoverSort(section.id);const policy=await this.removals();
    const r=await this.json<p.List<p.Manga>>(p.API+p.searchPath('',p.offsetOf(metadata),[],sort),30000);
    return {items:r.data.filter(m=>p.visible(m,policy)).map(m=>({type:'simpleCarouselItem',...p.tile(m)})),metadata:p.next(r)};
  }
}
export const MangaDex=new MangaDexExtension();
