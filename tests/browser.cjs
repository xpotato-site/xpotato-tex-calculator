const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{
for(const width of [320,390,1200]){
 const c=await browser.newContext({viewport:{width,height:860},permissions:['clipboard-read','clipboard-write']});
 const p=await c.newPage();const remote=[];const errors=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8768/'))remote.push(r.url());});
 await p.goto('http://127.0.0.1:8768/tex-calculator/');
 const expr=p.locator('#expr'), status=p.locator('#status'), box=p.locator('#result');
 await box.locator('math').waitFor();
 assert.match(await box.innerText(),/0\.5/);
 await expr.fill('1 / 0');await status.getByText('0で割ることはできません。').waitFor();
 assert.equal(await box.locator('math').count(),0);
 await expr.fill('2^-2');await box.locator('math').waitFor();assert.match(await box.innerText(),/0\.25/);
 await p.selectOption('#examples','4');
 await p.waitForFunction(()=>document.querySelector('#result annotation').textContent.includes('10^{23}'));
 await p.locator('#copy').click();
 assert.match(await p.evaluate(()=>navigator.clipboard.readText()),/10\^\{23\}/);
 await expr.fill('1+'.repeat(188)+'1');
 await p.waitForFunction(()=>document.querySelector('#result annotation').textContent==='189');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);
 await c.close();
}
console.log('Chromium 320/390/1200: literal TeX, invalid → valid, scientific copy, long input, no network');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
