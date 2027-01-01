// Plays the built page in Chrome, in two sizes of window, and leaves pictures: pnpm build, then node tests/look.mjs OUT
// Set CHROME to its path if it is elsewhere. It stops with an error if anything is wrong.
import http from 'node:http'; import { fileURLToPath } from 'node:url'; import nodePath from 'node:path';
import { spawn } from 'node:child_process'; import fs from 'node:fs';
const out=process.argv[2];
const SIZES={wide:[1280,850],phone:[390,844]}, only=process.env.SIZE;
if(!only){const d=await Promise.all(Object.keys(SIZES).map(SIZE=>new Promise(r=>spawn(process.execPath,process.argv.slice(1),{stdio:'inherit',env:{...process.env,SIZE}}).on('exit',r))));process.exit(d.some(Boolean)?1:0)}
const [w,h]=SIZES[only], nap=n=>new Promise(r=>setTimeout(r,n)), dir=fs.mkdtempSync(out+'/chrome-');
const c=spawn(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});
setTimeout(()=>{console.log('BAD  timeout');c.kill();process.exit(1)},55000).unref();
const url=await new Promise(r=>{let s='';c.stderr.on('data',d=>{s+=d;const m=s.match(/ws:\/\/\S+/);if(m)r(m[0])})}), base=url.replace('ws:','http:').replace(/\/devtools.*/,'');
let bad=0; const ok=(t,x)=>{console.log(t?'ok  ':'BAD ',only,x);if(!t)bad++};
const t=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json(), ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const wait=new Map(), errs=[]; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)wait.get(m.id)?.(m);if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push(m.params.args.map(a=>a.value).join(' '))};
const send=(method,params={})=>new Promise(r=>{wait.set(++id,r);ws.send(JSON.stringify({id,method,params}))}), ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result.exceptionDetails?'ERR '+r.result.exceptionDetails.exception?.description:r.result.result?.value};
const shot=async n=>fs.writeFileSync(`${out}/${only}-${n}.png`,Buffer.from((await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:w,height:await ev('document.documentElement.scrollHeight'),scale:1}})).result.data,'base64'));
const until=async(x,n=250)=>{for(let k=0;k<n;k++){if(await ev(x)===true)return true;await nap(150)}return false};
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});

const root=fileURLToPath(new URL(process.env.DIST??'../dist/',import.meta.url)), KIND={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{const f=nodePath.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':KIND[nodePath.extname(f)]??'application/octet-stream'});r.end(b)})});
await new Promise(r=>server.listen(0,'127.0.0.1',r)); const site=`http://127.0.0.1:${server.address().port}/`;
const fits=async x=>ok(await ev('document.documentElement.scrollWidth')<=w,x+' fits the window');
const press=(t,k=0)=>ev(`[...document.querySelectorAll('button')].filter(b=>b.textContent.trim().startsWith(${JSON.stringify(t)}))[${k}].click()`);
const go=async(u,x)=>{await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:u});ok(await until(`!!document.querySelector('${x}')`),x+' opens');await nap(300)};
const tell=async v=>{await ev(`(()=>{const s=document.querySelector('.voice select');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(v)});s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await nap(60)};
const who=()=>ev(`[...document.querySelectorAll('.voice option')].map(o=>o.value)`), chosen=()=>ev(`document.querySelector('.voice select').value`), text=x=>ev(`[...document.querySelectorAll(${JSON.stringify(x)})].map(e=>e.innerText).join(' / ')`);
const paper=async(x,most)=>{const pdf=Buffer.from((await send('Page.printToPDF',{preferCSSPageSize:true})).result.data,'base64');fs.writeFileSync(`${out}/${only}-paper.pdf`,pdf);const n=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)??[]).length;ok(n<=most,`${x} prints on ${n}`)};
/** Has every voice say its piece. What is in `still` must not change. */
const all=async(name,x,still)=>{const heard=new Set(),list=await who(),was=await text(still);let same=true,wide='';for(const v of list){await tell(v);heard.add(await text(x));same&&=await text(still)===was;if(await ev('document.documentElement.scrollWidth')>w)wide+=v+' '}ok(list.length===12&&heard.size===12&&same&&!wide,`twelve voices say ${name}, each in its own words, and the rest stays as it was ${wide}`)};
const KEY='bioron-test', day=k=>{const d=new Date(Date.now()+k*864e5);return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}, put=t=>ev(`localStorage.setItem('${KEY}',${JSON.stringify(JSON.stringify(t))})`);
await go(site,'.voice'); ok(await text('h1')==='I know what sort of day you are having.','the computer starts in its own voice'); await all('what is on the front','h1','.lead, .part h2'); await tell('pirate'); await fits('the front'); await shot('front');
// the two made-up diaries
await press('Somebody who tossed a coin'); await nap(300); ok(await chosen()==='pirate','the pirate goes on to the result'); await all('the result','.says','h1, .lead, .part'); await tell('grandma'); await shot('coin'); await fits('the result');
await press('Now with real waves'); await nap(300); await all('a rare result','.says','h1, .lead, .part');
// a day of the diary
await put({kind:'bioron-test',version:1,born:'1977-09-11',length:33,ended:false,days:[[day(-3),'+=-'],[day(-1),'=+-']]}); await go(site,'form.card');
ok(!await ev(`!!document.querySelector('.noted')`),'nothing is said before the day is filled in'); await ev(`document.querySelectorAll('.card .ask').forEach(f=>f.querySelector('input').click())`); await nap(150); await press('Punch it'); await nap(250);
ok(await chosen()==='dj','the last voice that was chosen is remembered'); await all('a remark after an answer','.noted .says','h1, .strip, .part'); await tell('dj'); await shot('diary'); await fits('the diary');
// every sort of result: the machine's words, in the voice, and the plain ones beside them
await press('Look now'); await nap(150); await press('End it and look'); await nap(300); ok(/not enough|birthday/i.test(await text('h1'))&&(await text('.says')).length>10,'a short diary ends with a result too'); await paper('a result',3);
ok(!errs.length,'no errors '+errs.join('; ')); ws.close();c.kill();server.close();await nap(200);fs.rmSync(dir,{recursive:true,force:true,maxRetries:5});process.exit(bad?1:0);
