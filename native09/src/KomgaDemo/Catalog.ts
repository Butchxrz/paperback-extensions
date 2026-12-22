export const BASE='https://demo.komga.org';
export const API=BASE+'/api/v1';
export const DEMO_AUTH='Basic ZGVtb0Brb21nYS5vcmc6a29tZ2EtZGVtbw==';
export const PAGE_SIZE=5;
export interface Series {id:string;name:string;metadata:{title?:string;summary?:string;status?:string;genres?:string[];language?:string};booksMetadata?:{authors?:{name:string;role:string}[];summary?:string}}
export interface Book {id:string;seriesId:string;metadata:{title?:string;number?:string;numberSort?:number;releaseDate?:string};fileLastModified?:string}
export interface Page<T>{content:T[];last:boolean;totalElements?:number}
export function idPart(id:string):string {if(!/^[A-Za-z0-9_-]{1,128}$/.test(id))throw Error('Invalid Komga ID');return encodeURIComponent(id)}
export function safeImageRequest(url:string):boolean{return /^https:\/\/demo\.komga\.org\/api\/v1\/(?:series\/[^/?#]+\/thumbnail|books\/[^/?#]+\/pages\/\d+)(?:\?[^#]*)?$/.test(url)}
export function cover(id:string){return API+'/series/'+idPart(id)+'/thumbnail'}
export function tile(s:Series){return {mangaId:s.id,title:s.metadata.title||s.name,imageUrl:cover(s.id)}}
export function pageIndex(metadata:unknown):number {const n=(metadata as {page?:unknown}|null)?.page;return typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<10000?n:0}
export function nextPage<T>(r:Page<T>,page:number){return r.last||!r.content.length?undefined:{page:page+1}}
export function searchBody(title:string,genres:string[]=[]){const conditions:unknown[]=[{deleted:{operator:'isFalse'}}];for(const g of genres.filter(Boolean).slice(0,20))conditions.push({genre:{operator:'is',value:g}});return {condition:{allOf:conditions},...(title.trim()?{fullTextSearch:title.trim()}: {})}}
export function chapterBody(id:string){idPart(id);return {condition:{allOf:[{seriesId:{operator:'is',value:id}},{deleted:{operator:'isFalse'}},{mediaStatus:{operator:'is',value:'READY'}}]}}}
export function pageUrls(id:string,pages:{number:number;mediaType?:string}[]):string[]{const prefix=API+'/books/'+idPart(id)+'/pages/';return [...pages].filter(p=>Number.isInteger(p.number)&&p.number>=1).sort((a,b)=>a.number-b.number).map(p=>prefix+p.number+(!p.mediaType?.startsWith('image/')?'?convert=png':''))}
export function genreIds(metadata:unknown):string[]{if(!Array.isArray(metadata))return [];const filter=metadata.find((x:unknown)=>typeof x==='object'&&x!==null&&(x as {id?:string}).id==='genres') as {value?:Record<string,unknown>}|undefined;return Object.entries(filter?.value??{}).filter(([,v])=>v==='included').map(([k])=>k)}
