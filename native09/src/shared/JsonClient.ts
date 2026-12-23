export interface JsonReply {status:number;body:string;headers?:Record<string,string>}
export type Transport=(url:string,headers:Record<string,string>)=>Promise<JsonReply>;
export class JsonClient {
  private queue:Promise<unknown>=Promise.resolve();
  private lastRequest=-Infinity;
  private blockedUntil=0;
  private cache=new Map<string,{expires:number,value:unknown}>();
  private pending=new Map<string,Promise<unknown>>();
  constructor(private transport:Transport,private agent:string,private clock:()=>number,private sleep:(ms:number)=>Promise<void>,private spacing=350,private maxEntries=100){}
  async get<T>(url:string,ttl=0):Promise<T>{
    if(ttl>0){
      const cached=this.cache.get(url);
      if(cached&&cached.expires>this.clock())return cached.value as T;
      this.cache.delete(url);
      const pending=this.pending.get(url);
      if(pending)return pending as Promise<T>;
    }
    const work=this.queue.then(async()=>{
      if(this.clock()<this.blockedUntil)throw Error('API rate limit reached. Try again later.');
      const wait=this.spacing-(this.clock()-this.lastRequest);
      if(wait>0)await this.sleep(wait);
      this.lastRequest=this.clock();
      const reply=await this.transport(url,{Accept:'application/json','User-Agent':this.agent,...(ttl===0?{'Cache-Control':'no-cache'}:{})});
      if(reply.status===429){
        const header=Object.entries(reply.headers??{}).find(([key])=>key.toLowerCase()==='retry-after')?.[1];
        const seconds=Number(header);
        const delay=header&&Number.isFinite(seconds)?seconds*1000:header&&Number.isFinite(Date.parse(header))?Date.parse(header)-this.clock():60000;
        this.blockedUntil=this.clock()+Math.max(1000,delay);
        throw Error('API rate limit reached. Try again later.');
      }
      if(reply.status!==200)throw Error('API returned HTTP '+reply.status);
      const value=JSON.parse(reply.body);
      if(value?.result==='error')throw Error('API error');
      if(ttl>0){
        this.cache.set(url,{expires:this.clock()+ttl,value});
        while(this.cache.size>this.maxEntries){const key=this.cache.keys().next().value;if(key===undefined)break;this.cache.delete(key);}
      }
      return value as T;
    });
    this.queue=work.catch(()=>undefined);
    if(ttl>0)this.pending.set(url,work);
    try{return await work;}finally{if(ttl>0)this.pending.delete(url);}
  }
}
