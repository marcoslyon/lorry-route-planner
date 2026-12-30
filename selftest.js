/* Used only by the automated checks: works the app like a driver would and logs what happens. Not in the apps people install. */
(async()=>{const $=i=>document.getElementById(i),z=ms=>new Promise(r=>setTimeout(r,ms)),log=(...a)=>console.log('SELFTEST '+a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')),until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(f())return true;await z(250)}return false};
addEventListener('error',e=>log('PAGE ERROR',e.message));
try{await z(4000);log('native',!!__lorry.PHONE,'plugins',Object.keys(window.Capacitor?.Plugins||{}));if(!$('welcome').hidden){$('presets').children[0].click();$('welcome-go').click()}
await z(3000);log('screen home');await z(5000);$('to').value='Wem';$('to').dispatchEvent(new Event('input'));$('go').click();
const ok=await until(()=>!$('results').hidden||$('status').className==='err',60000);log('routes',ok,$('status').innerText,$('routes').innerText.slice(0,90).replace(/\s+/g,' '));
log('voice',await until(()=>/ready|failed/.test(__lorry.VOICE.state),180000),__lorry.VOICE.state,__lorry.VOICE.pct);await z(3000);log('screen routes');await z(6000);
const S=window.Capacitor.Plugins.SpeechRecognition;try{log('speech',S?await S.available():'missing',S?await S.checkPermissions():'')}catch(e){log('speech error',e.message)}log('helper',__lorry.understand('take me to Leeds'));document.querySelector('.start').click();for(let i=0;i<34;i++){await z(3000);const n=__lorry.NAV,v=__lorry.VOICE;log('drive',{i,hidden:document.hidden,on:n.on,at:n.at&&Math.round(n.at),fixAge:n.fix?Math.round((Date.now()-n.fix.t)/1000):null,mph:Math.round(n.speed*2.237),audio:v.ctx?.state,used:v.used,said:n.lastSaid});if(i===3)log('screen drive');if(i===12)log('background now')}
log('done')}catch(e){log('FAILED',e.message)}})();
