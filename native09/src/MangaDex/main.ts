import {ContentRating,DiscoverSectionType,type ExtensionImpl,type Chapter,type ChapterDetails,type DiscoverSection,type DiscoverSectionItem,type SourceManga,type SearchQuery,type PagedResults,type SearchResultItem,type AdvancedSearchForm} from '@paperback/types';
import {SearchFilterForm,type SearchFilter,type SearchFilterValue} from '@paperback/types/lib/compat/0.8/index.js';
import type Config from './pbconfig.js';
import * as p from './Catalog.js';

export class MangaDexExtension implements ExtensionImpl<typeof Config>{
  private queue:Promise<unknown>=Promise.resolve();
  private lastRequest=0;
  private async json<T>(url:string):Promise<T>{
    const work=this.queue.then(async()=>{
      const remaining=350-(Date.now()-this.lastRequest);
      if(remaining>0)await Application.sleep(remaining/1000);
      this.lastRequest=Date.now();
      const [response,data]=await Application.scheduleRequest({url,method:'GET',headers:{Accept:'application/json','User-Agent':p.AGENT}});
      if(response.status===429)throw Error('MangaDex rate limit reached. Try again later.');
      if(response.status!==200)throw Error('MangaDex returned HTTP '+response.status);
      const result=JSON.parse(Application.arrayBufferToUTF8String(data));
      if(result?.result==='error')throw Error('MangaDex API error');
      return result as T;
    });
    this.queue=work.catch(()=>undefined);
    return work;
  }
  async initialise():Promise<void>{}
  private async removals(){return p.policy(await this.json<unknown>(p.POLICY));}
  private async manga(mangaId:string){const m=(await this.json<p.Single<p.Manga>>(p.API+p.mangaPath(mangaId))).data;if(!p.safe(m)||m.id!==mangaId)throw Error('This edition supports safe-rated MangaDex titles only');return m}
  async getAdvancedSearchForm(query:SearchQuery<SearchFilterValue[]>):Promise<AdvancedSearchForm>{
    const list=await this.json<p.List<p.Tag>>(p.API+'/manga/tag');
    const filters:SearchFilter[]=[{type:'multiselect',id:'genres',title:'Genres',allowEmptySelection:true,allowExclusion:false,maximum:undefined,options:list.data.filter(t=>t.attributes.group==='genre'&&p.uuid(t.id)).map(t=>({id:t.id,value:p.local(t.attributes.name)})),value:{}}];
    return new SearchFilterForm(query.metadata,filters);
  }
  async getSearchResults(query:SearchQuery<SearchFilterValue[]>,metadata:unknown):Promise<PagedResults<SearchResultItem>>{
    const r=await this.json<p.List<p.Manga>>(p.API+p.searchPath(query.title??'',p.offsetOf(metadata),p.selectedTags(query.metadata)));
    return {items:r.data.filter(p.safe).map(p.tile),metadata:p.next(r)};
  }
  async getMangaDetails(mangaId:string):Promise<SourceManga>{
    const m=await this.manga(mangaId);const a=m.attributes;
    return {mangaId,mangaInfo:{primaryTitle:p.title(m),secondaryTitles:(a.altTitles??[]).map(t=>p.local(t)).filter(Boolean),thumbnailUrl:p.cover(m),contentRating:ContentRating.EVERYONE,status:a.status??'unknown',author:p.relations(m,'author').map(x=>x.attributes?.name??'').filter(Boolean).join(', '),artist:p.relations(m,'artist').map(x=>x.attributes?.name??'').filter(Boolean).join(', '),synopsis:p.local(a.description)+'\n\nSource: MangaDex — '+p.SITE+'/title/'+mangaId,tagGroups:[{id:'genres',title:'Genres',tags:(a.tags??[]).filter(t=>t.attributes.group==='genre'&&p.uuid(t.id)).map(t=>({id:t.id,title:p.local(t.attributes.name)}))}]}};
  }
  async getChapters(sourceManga:SourceManga):Promise<Chapter[]>{
    const mangaId=sourceManga.mangaId;await this.manga(mangaId);const policy=await this.removals();
    const chapters:Chapter[]=[];const seen=new Set<string>();
    for(let offset=0;offset<10000;){
      const r=await this.json<p.List<p.Entry>>(p.API+p.feedPath(mangaId,offset));
      for(const c of r.data){if(seen.has(c.id)||!p.readable(c,mangaId,policy))continue;seen.add(c.id);const a=c.attributes;const credit=p.credits(c)!;const date=new Date(a.readableAt??a.publishAt??'');chapters.push({chapterId:c.id,sourceManga,chapNum:Number(a.chapter)||0,volume:Number(a.volume)||0,langCode:'en',title:(a.title?a.title+' — ':'')+credit,version:credit,...(Number.isFinite(date.getTime())?{publishDate:date}:{})});}
      const next=p.next(r);if(!next||next.offset<=offset)break;offset=next.offset;
    }
    return chapters;
  }
  async getChapterDetails(chapter:Chapter):Promise<ChapterDetails>{
    const mangaId=chapter.sourceManga.mangaId;await this.manga(mangaId);const policy=await this.removals();const c=(await this.json<p.Single<p.Entry>>(p.API+p.chapterPath(chapter.chapterId))).data;
    if(c.id!==chapter.chapterId||!p.readable(c,mangaId,policy))throw Error('This chapter is not available in this reader');
    const r=await this.json<p.AtHome>(p.API+'/at-home/server/'+p.id(c.id)+'?forcePort443=true');
    return {id:c.id,mangaId,pages:p.pageUrls(r)};
  }
  async getDiscoverSections():Promise<DiscoverSection[]>{return [{id:'popular',title:'Popular on MangaDex',type:DiscoverSectionType.simpleCarousel},{id:'recent',title:'Recently updated on MangaDex',type:DiscoverSectionType.simpleCarousel}]}
  async getDiscoverSectionItems(section:DiscoverSection,metadata:unknown):Promise<PagedResults<DiscoverSectionItem>>{
    if(!['popular','recent'].includes(section.id))throw Error('Unknown MangaDex section');
    const r=await this.json<p.List<p.Manga>>(p.API+p.searchPath('',p.offsetOf(metadata),[],section.id==='popular'?'followedCount':'latestUploadedChapter'));
    return {items:r.data.filter(p.safe).map(m=>({type:'simpleCarouselItem',...p.tile(m)})),metadata:p.next(r)};
  }
}
export const MangaDex=new MangaDexExtension();
