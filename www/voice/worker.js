/* Turns text into speech on the device. Nothing typed or spoken is sent anywhere. */
const FILES='lorry-voice-1',DIP=/a[ɪʊ]|ɔɪ|eɪ|oʊ|./gsu;
let ready,map;
/* The phone apps carry these files, so they need no second copy in the browser's store. */
const BUILTIN=!/^https?:$/.test(self.location.protocol)||self.location.hostname==='localhost';
/* Many iPhones cannot loop over a stream yet, and the part that works out word sounds needs it. */
if(self.ReadableStream&&!ReadableStream.prototype[Symbol.asyncIterator])ReadableStream.prototype[Symbol.asyncIterator]=async function*(){const r=this.getReader();try{for(;;){const{done,value}=await r.read();if(done)return;yield value}}finally{r.releaseLock()}};
const stage=s=>postMessage({stage:s});
/* Downloads once, then keeps the file in the browser's own store. */
async function grab(name,size,tick){
  const url=new URL(name,self.location).href;let c=null;if(!BUILTIN)try{c=await caches.open(FILES);const hit=await c.match(url);if(hit){tick(size);return await hit.arrayBuffer()}}catch{}
  const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);
  const parts=[],rd=r.body.getReader();let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;tick(Math.min(n,size))}
  const b=new Blob(parts);if(c)await c.put(url,new Response(b)).catch(()=>{});return b.arrayBuffer();
}
async function load(sizes){
  stage('scripts');importScripts('ort.wasm.min.js','phonemizer.js');stage('files');
  const got={},total=sizes.model+sizes.wasm;let last=-1;const tick=k=>n=>{got[k]=n;const p=Math.floor(((got.a||0)+(got.b||0))/total*100);if(p!==last){last=p;postMessage({progress:p})}};
  const[model,wasm,ids]=await Promise.all([grab('cori.onnx',sizes.model,tick('a')),grab('ort-wasm-simd.wasm',sizes.wasm,tick('b')),grab('ids.json',0,()=>{})]);
  map=JSON.parse(new TextDecoder().decode(ids));
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=wasm;ort.env.logLevel='error';
  stage('model');const s=await ort.InferenceSession.create(model,{executionProviders:['wasm']});stage('sounds');await phonemize('ready','en-gb-x-rp');return s;
}
async function ids(sentence){
  let ph='';
  for(const m of sentence.matchAll(/((?:[^,;:?!.]|\.(?=\d))+)([,;:?!.]?)/g)){const w=m[1].trim();if(!w)continue;ph+=(ph?' ':'')+(await phonemize(w,'en-gb-x-rp')).join(' ')+(m[2]||'')}
  if(!/[.?!]$/.test(ph))ph=ph.replace(/[,;:]$/,'')+'.';
  const out=[...map['^'],0];for(const p of ph.normalize('NFD').match(DIP)||[])if(map[p])out.push(...map[p],0);out.push(...map['$']);return out;
}
async function make(text){
  const s=await ready,parts=[];
  for(const q of text.split(/(?<=[.?!])\s+/).filter(x=>/\w/.test(x))){
    const x=await ids(q),r=await s.run({input:new ort.Tensor('int64',BigInt64Array.from(x,BigInt),[1,x.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(x.length)),[1]),scales:new ort.Tensor('float32',Float32Array.of(.5,1,.333),[3])});
    const a=r[s.outputNames[0]].data;let top=.01;for(const v of a)top=Math.max(top,Math.abs(v));const k=.95/top;parts.push(a.map(v=>v*k),new Float32Array(3300));
  }
  const n=parts.reduce((a,p)=>a+p.length,0),o=new Float32Array(n);let i=0;for(const p of parts){o.set(p,i);i+=p.length}return o;
}
let jobs=[],working=false;
async function next(){
  if(working)return;working=true;
  while(jobs.length){jobs.sort((a,b)=>b.now-a.now);const j=jobs.shift(),t=performance.now();try{const audio=await make(j.text);postMessage({id:j.id,audio,ms:performance.now()-t},[audio.buffer])}catch(e){postMessage({id:j.id,error:String(e?.message||e)})}await new Promise(r=>setTimeout(r))}
  working=false;
}
onmessage=e=>{const d=e.data;
  if(d.load){ready=load(d.load);ready.then(()=>postMessage({ready:true}),e=>postMessage({failed:String(e?.message||e)}));return}
  if(d.promote){const j=jobs.find(j=>j.id===d.promote);if(j)j.now=1;return}
  jobs.push({id:d.id,text:d.text,now:d.now?1:0});next()};
