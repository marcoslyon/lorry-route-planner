/* Works out how English text sounds, in the alphabet the Cori voice reads. Made for Tallroute.
   Three steps: small words and numbers by rule, known words from words.txt, and anything else from a small learned model. */
(self=>{
const NUM='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),TENS=',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
/* Words that are said lightly inside a sentence. */
const LIGHT={a:'ɐ',an:'ɐn',and:'ænd',the:'ðə',to:'tə',of:'ɒv',for:'fɔː',from:'fɹɒm',at:'æt',by:'baɪ',with:'wɪð',in:'ɪn',is:'ɪz',are:'ɑː',was:'wɒz',were:'wɜː',be:'biː',been:'bɪn',as:'æz',it:'ɪt',its:'ɪts',if:'ɪf',or:'ɔː',you:'juː',your:'jɔː',we:'wiː',he:'hiː',she:'ʃiː',i:'aɪ',my:'maɪ',our:'ˌaʊə',has:'hɐz',have:'hæv',had:'hæd',can:'kæn',could:'kʊd',will:'wɪl',would:'wʊd',should:'ʃʊd',when:'wɛn',than:'ðɐn',that:'ðæt',this:'ðɪs',there:'ðeə',through:'θɹuː',onto:'ˌɒntʊ',into:'ˌɪntʊ',so:'sˌəʊ',but:'bˌʌt',not:'nˌɒt',about:'ɐbˌaʊt',near:'nˌiə',without:'wɪðˌaʊt',make:'mˌeɪk',go:'ɡˌəʊ',point:'pɔɪnt',may:'mˈeɪ',on:'ˈɒn',no:'nˈəʊ',do:'dˈuː',does:'dˈʌz',they:'ðeɪ',them:'ðˌɛm',their:'ðeə'};
const NAMES={a:'ˈeɪ',b:'bˈiː',c:'sˈiː',d:'dˈiː',e:'ˈiː',f:'ˈɛf',g:'dʒˈiː',h:'ˈeɪtʃ',i:'ˈaɪ',j:'dʒˈeɪ',k:'kˈeɪ',l:'ˈɛl',m:'ˈɛm',n:'ˈɛn',o:'ˈəʊ',p:'pˈiː',q:'kjˈuː',r:'ˈɑː',s:'ˈɛs',t:'tˈiː',u:'jˈuː',v:'vˈiː',w:'dˈʌbəljˌuː',x:'ˈɛks',y:'wˈaɪ',z:'zˈɛd'};
/* The road's words, where the everyday reading would be wrong. */
const ROAD={st:'sənt',ave:'ˈævɪnjuː',ln:'lˈeɪn',dr:'dɹˈaɪv',use:'jˈuːz',live:'lˈaɪv',close:'klˈəʊs',lead:'lˈiːd',eh:'ˈeɪ',em:'ˈɛm',bee:'bˈiː',oh:'ˈəʊ',minute:'mˈɪnɪt',minutes:'mˈɪnɪts',route:'ɹˈuːt',routes:'ɹˈuːts',rerouting:'ɹˌiːɹˈuːtɪŋ',tonnes:'tˈʌnz',tonne:'tˈʌn',tachograph:'tˈækəɡɹˌɑːf',tallroute:'tˈɔːlɹuːt',layby:'lˈeɪbaɪ',contraflow:'kˈɒntɹɐflˌəʊ',one:'wˈɒn',thirteen:'θˈɜːtiːn',fourteen:'fˈɔːtiːn',fifteen:'fˈɪftiːn',sixteen:'sˈɪkstiːn',seventeen:'sˈɛvəntˌiːn',eighteen:'ˈeɪtiːn',nineteen:'nˈaɪntiːn',exit:'ˈɛɡzɪt',exits:'ˈɛɡzɪts',up:'ˈʌp',roundabout:'ɹˈaʊndɐbˌaʊt',roundabouts:'ɹˈaʊndɐbˌaʊts',closure:'klˈəʊʒɐ',closures:'klˈəʊʒəz',vehicle:'vˈiəkəl',vehicles:'vˈiəkəlz',average:'ˈævɹɪdʒ',camera:'kˈæmɹɐ',cameras:'kˈæmɹəz',roadworks:'ɹˈəʊdwɜːks',gyratory:'dʒaɪɹˈeɪtəɹɪ'};
const JOIN=/(^| )(ɒv|ˈɒn|ɪn) (ð[əɪ])(?= )/g,BEEN=/h(ɐz|æv|æd) bɪn(?= )/g,VOW=/^[ˈˌ]?[aæeəɐɛɪiɒɔʊuʌɑɜ]/,SOFT=/(ɐ|ɔː|eə|iə|ɑː|ɜː|aʊə|aɪə)$/;
for(const o of[LIGHT,NAMES,ROAD])Object.setPrototypeOf(o,null);
let words=null,guess=null;
const whole=n=>n<20?NUM[n]:n<100?TENS[n/10|0]+(n%10?' '+NUM[n%10]:''):n<1000?NUM[n/100|0]+' hundred'+(n%100?' and '+whole(n%100):''):n<1e6?whole(n/1000|0)+' thousand'+(n%1000?(n%1000<100?' and ':' ')+whole(n%1000):''):[...String(n)].map(d=>NUM[d]).join(' ');
const digits=s=>[...s].map(d=>NUM[d]).join(' ');
/* Greek and Cyrillic road names, in our letters. */
const ABC={};'α a β v γ g δ d ε e ζ z η i θ th ι i κ k λ l μ m ν n ξ x ο o π p ρ r σ s ς s τ t υ i φ f χ h ψ ps ω o а a б b в v г g д d е e ж zh з z и i й y к k л l м m н n о o п p р r с s т t у u ф f х h ц ts ч ch ш sh щ sht ъ a ы i ь _ э e ю yu я ya і i ї i є ye ґ g ђ dj ј y љ ly њ ny ћ ch џ j'.split(' ').forEach((c,i,l)=>{if(i%2===0)ABC[c]=l[i+1]==='_'?'':l[i+1]});
const plain=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ου/gi,'u').replace(/[\u0370-\u04ff]/g,c=>{const x=ABC[c.toLowerCase()]??'';return c===c.toLowerCase()?x:x[0]?x[0].toUpperCase()+x.slice(1):''}).replace(/ß/g,'ss').replace(/[øØ]/g,'o').replace(/[æÆ]/g,'ae').replace(/[œŒ]/g,'oe').replace(/[łŁ]/g,'l').replace(/[đðĐ]/g,'d').replace(/þ/g,'th').replace(/ı/g,'i').replace(/[’‘`]/g,"'");
/* 4.15 is "four point one five"; 0800 is read digit by digit. */
const spell=t=>t.replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/£(\d+(?:\.\d+)?)/g,'$1 pounds').replace(/%/g,' percent').replace(/(\d+)\.(\d+)/g,(_,a,b)=>' '+whole(+a)+' point '+digits(b)+' ').replace(/\d+/g,n=>' '+(n.length>1&&n[0]==='0'?digits(n):whole(+n))+' ');
/* Known words, their simple endings, then the learned guess. */
function known(w){
  if(words.has(w))return words.get(w);
  let m;
  if((m=w.match(/^(.+)'s?$/))||(m=w.match(/^(.{3,})s$/))&&!/s$/.test(m[1])||(m=w.match(/^(.+(?:s|sh|ch|x|z))es$/))){const p=ROAD[m[1]]||words.get(m[1]);if(p){if(w.endsWith("'"))return p;return p+(/(s|z|ʃ|ʒ)$/.test(p)?'ɪz':/[ptkfθ]$/.test(p)?'s':'z')}}
  return null;
}
const inner=p=>p.replace(/ɐ(?=[zs]$)/,'ə');
async function word(raw,mid){
  const w=raw.toLowerCase();
  if(/^[A-Z]{2,5}$/.test(raw)&&(!/[AEIOUY]/.test(raw)||/^(UK|EU|USA|HGV|LGV|NEC|MOT|BP|AA|RAC|HQ|ID|GPS|TIR|ADR)$/.test(raw)))return[...w].map(c=>NAMES[c]).join('');
  if(ROAD[w])return ROAD[w];
  if(/^[a-z]$/.test(w)&&!(w==='a'&&mid)&&w!=='i')return NAMES[w];
  if(LIGHT[w])return LIGHT[w];
  const k=known(w);if(k)return inner(k);
  const g=w.replace(/[^a-z']/g,'');if(!g)return'';
  if(guess)try{const p=await guess(g);if(p)return p}catch{}
  return[...g.replace(/'/g,'')].map(c=>NAMES[c]).join('');
}
async function sounds(text){
  const t=spell(plain(text)).replace(/[^A-Za-z' -]/g,' ').trim(),out=[];
  const list=t.split(/\s+/).filter(x=>/[A-Za-z]/.test(x));
  for(let i=0;i<list.length;i++){const bits=list[i].split('-').map(b=>b.replace(/^'+|'+$/g,m=>m&&list[i].endsWith("s'")?"'":'')).filter(Boolean);let p='';for(const b of bits)p+=await word(b,i<list.length-1);if(p)out.push([list[i].toLowerCase(),p])}
  for(let i=0;i<out.length;i++){
    const[w,p]=out[i],nx=out[i+1]?.[1]||'',v=VOW.test(nx);
    if(w==='the'&&v)out[i][1]='ðɪ';else if(w==='to'&&v)out[i][1]='tʊ';
    else if(w==='for'&&nx==='ɐ'){out[i][1]='fəɹɐ';out.splice(i+1,1)}
    else if(v&&/(re?|a)$/.test(w)&&SOFT.test(p)&&!LIGHT[w])out[i][1]=p+'ɹ';
    if(!nx&&w==='to')out[i][1]='tˈuː';
  }
  return out.map(x=>x[1]).join(' ').replace(JOIN,(_,s,a,b)=>s+a.replace('ˈ','')+b).replace(BEEN,(_,a)=>'hɐ'+a.slice(1)+'bɪn');
}
self.soundsLoad=(txt,g)=>{words=new Map(txt.split('\n').map(l=>l.split(' ')).filter(l=>l[1]));guess=g};
/* Mends the few answers that are not possible sounds. */
const tidy=p=>{let n=0;return p.replace(/(^|[ˈˌ])ː/g,'$1ɜː').replace(/ɒʊ/g,'əʊ').replace(/əɔː/g,'əʊə').replace(/əː|ˈə(?!ʊ)/g,m=>m[0]==='ˈ'?'ˈɜː':'ə').replace(/([ei])əə/g,'$1ə').replace(/([^iuɑɔɜ])ː/g,'$1').replace(/([uɑɜ]|i(?!ə)|ɔ(?!ɪ))(?!ː)/g,'$1ː').replace(/a(?![ɪʊ])/g,'æ').replace(/e(?![ɪə])/g,'ɛ').replace(/[ˈˌ](?![aæeəɐɛɪiɒɔʊuʌɑɜ])/g,'').replace(/ˈ/g,()=>n++?'ˌ':'ˈ')};
/* Runs the learned model on one word and reads off its answer. */
const CHARS=" abcdefghijklmnopqrstuvwxyz'",SYMS='abdefhijklmnpstuvwzæðŋɐɑɒɔəɛɜɡɪɹʃʊʌʒˈˌːθ';
self.soundsGuess=(s,ort)=>async w=>{
  w=w.slice(0,30);const o=(await s.run({x:new ort.Tensor('int64',BigInt64Array.from([...w],c=>BigInt(CHARS.indexOf(c))),[1,w.length])})).y,n=o.dims[2],d=o.data,S=[...SYMS];let p='',last=0;
  for(let i=0;i<o.dims[1];i++){let k=0;for(let j=1;j<n;j++)if(d[i*n+j]>d[i*n+k])k=j;if(k&&k!==last)p+=S[k-1];last=k}
  return tidy(p);
};
self.sounds=sounds;
})(globalThis);
