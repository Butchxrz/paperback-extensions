export const API='https://api.mangadex.org';
export const SITE='https://mangadex.org';
export const POLICY='https://butchxrz.github.io/paperback-extensions/0.9/stable/MangaDex/static/removals.json';
export const FALLBACK='https://butchxrz.github.io/paperback-extensions/0.9/stable/MangaDex/static/icon.png';
export const AGENT='Butchxrz-Paperback-Extensions/0.6.0 (https://github.com/Butchxrz/paperback-extensions)';
export const LIMIT=20;
export type Localized=Record<string,string>;
export interface Relationship {id:string;type:string;attributes?:{name?:string;fileName?:string;username?:string}}
export interface Manga {id:string;type:string;attributes:{title:Localized;altTitles?:Localized[];description?:Localized;status?:string;contentRating:string;tags?:Tag[]};relationships?:Relationship[]}
export interface Tag {id:string;attributes:{name:Localized;group:string}}
export interface Entry {id:string;type:string;attributes:{chapter?:string|null;volume?:string|null;title?:string|null;translatedLanguage:string;externalUrl?:string|null;pages:number;publishAt?:string;readableAt?:string};relationships?:Relationship[]}
export interface List<T>{result:string;data:T[];limit:number;offset:number;total:number}
export interface Single<T>{result:string;data:T}
export interface RemovalPolicy{groups:string[];manga:string[];chapters:string[]}
export interface AtHome {result:string;baseUrl:string;chapter:{hash:string;data:string[];dataSaver?:string[]}}
export function uuid(s:unknown):s is string{return typeof s==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s)}
export function id(s:string):string{if(!uuid(s))throw Error('Invalid MangaDex ID');return s}
export function local(v:Localized|undefined,fallback=''):string{return v?.en||v?.['ja-ro']||Object.values(v??{}).find(Boolean)||fallback}
export function relations(m:{relationships?:Relationship[]},type:string){return (m.relationships??[]).filter(r=>r.type===type)}
export function safe(m:Manga):boolean{return uuid(m.id)&&m.attributes.contentRating==='safe'}
export function title(m:Manga){return local(m.attributes.title,'Untitled')}
export function cover(m:Manga):string{const file=relations(m,'cover_art')[0]?.attributes?.fileName;return file&&/^[a-zA-Z0-9._-]+$/.test(file)?'https://uploads.mangadex.org/covers/'+id(m.id)+'/'+file+'.256.jpg':FALLBACK}
export function tile(m:Manga){return {mangaId:id(m.id),title:title(m),imageUrl:cover(m)}}
export function queryString(entries:[string,string|number][]):string{return entries.map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(String(v))).join('&')}
export function offsetOf(value:unknown):number{const n=(value as {offset?:unknown}|null)?.offset;return typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<10000?n:0}
export function next<T>(r:List<T>){const n=r.offset+r.limit;return r.data.length&&n<Math.min(r.total,10000)?{offset:n}:undefined}
export function searchPath(q:string,offset:number,tags:string[]=[],sort='relevance'){return '/manga?'+queryString([['limit',LIMIT],['offset',offset],['contentRating[]','safe'],['availableTranslatedLanguage[]','en'],['hasAvailableChapters','true'],['includes[]','cover_art'],['order['+sort+']','desc'],...(q.trim()?[['title',q.trim()] as [string,string]]:[]),...tags.filter(uuid).map(x=>['includedTags[]',x] as [string,string])])}
export function selectedTags(metadata:unknown):string[]{if(!Array.isArray(metadata))return [];const v=metadata.find(x=>x?.id==='genres')?.value??{};return Object.entries(v).filter(([k,v])=>uuid(k)&&v==='included').map(([k])=>k)}
export function mangaPath(mangaId:string){return '/manga/'+id(mangaId)+'?'+queryString([['includes[]','cover_art'],['includes[]','author'],['includes[]','artist']])}
export function feedPath(mangaId:string,offset:number){return '/manga/'+id(mangaId)+'/feed?'+queryString([['limit',100],['offset',offset],['translatedLanguage[]','en'],['contentRating[]','safe'],['includeExternalUrl',0],['includes[]','scanlation_group'],['includes[]','user'],['order[chapter]','desc'],['order[volume]','desc']])}
export function chapterPath(chapterId:string){return '/chapter/'+id(chapterId)+'?'+queryString([['includes[]','scanlation_group'],['includes[]','user']])}
export function policy(value:unknown):RemovalPolicy{const p=value as RemovalPolicy;if(!p||!['groups','manga','chapters'].every(k=>Array.isArray(p[k as keyof RemovalPolicy])&&p[k as keyof RemovalPolicy].every(uuid)))throw Error('Invalid MangaDex removal policy');return p}
export function credits(c:Entry):string|undefined{const groups=relations(c,'scanlation_group');if(groups.length){const names=groups.map(g=>g.attributes?.name?.trim());return names.every(Boolean)?names.join(', '):undefined}return relations(c,'user')[0]?.attributes?.username?.trim()||undefined}
export function readable(c:Entry,mangaId:string,p:RemovalPolicy):boolean{return uuid(c.id)&&c.attributes.translatedLanguage==='en'&&!c.attributes.externalUrl&&c.attributes.pages>0&&relations(c,'manga').some(r=>r.id===mangaId)&&!p.manga.includes(mangaId)&&!p.chapters.includes(c.id)&&!relations(c,'scanlation_group').some(g=>p.groups.includes(g.id))&&!!credits(c)}
export function pageUrls(r:AtHome,save=false):string[]{if(r.result!=='ok'||!/^https:\/\/[a-zA-Z0-9.-]+(?::443)?$/.test(r.baseUrl)||! /^[a-fA-F0-9]+$/.test(r.chapter?.hash??'')||!Array.isArray(r.chapter?.data)||!r.chapter.data.length)throw Error('Invalid MangaDex image response');const smaller=save&&Array.isArray(r.chapter.dataSaver)&&r.chapter.dataSaver.length===r.chapter.data.length&&r.chapter.dataSaver.every(f=>/^[a-zA-Z0-9._-]+$/.test(f)&&f!=='.'&&f!=='..');const files=smaller?r.chapter.dataSaver!:r.chapter.data;return files.map(f=>{if(!/^[a-zA-Z0-9._-]+$/.test(f)||f==='.'||f==='..')throw Error('Invalid MangaDex image file');return r.baseUrl+(smaller?'/data-saver/':'/data/')+r.chapter.hash+'/'+f})}

export function visible(m:Manga,p:RemovalPolicy):boolean{return safe(m)&&!p.manga.includes(m.id)}
export const DISCOVER_SORTS:Record<string,string>={popular:'followedCount',recent:'latestUploadedChapter',new:'createdAt',top:'rating'};
export function discoverSort(section:string):string{if(!Object.prototype.hasOwnProperty.call(DISCOVER_SORTS,section))throw Error('Unknown MangaDex section');return DISCOVER_SORTS[section];}
