const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/pairing-proof-lab/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const proof=async(cols,costs)=>{
    const a=await l("edges").locator("line").evaluateAll(es=>es.map(e=>({
      row:Number(e.dataset.row),col:Number(e.dataset.col),cost:Number(e.dataset.cost),
      coords:["x1","y1","x2","y2"].map(k=>Number(e.getAttribute(k))),
      length:e.getTotalLength(),stroke:getComputedStyle(e).stroke
    })));
    assert.equal(a.length,cols.length);assert.equal(new Set(a.map(e=>e.col)).size,cols.length);
    a.forEach((e,i)=>{
      assert.equal(e.row,i);assert.equal(e.col,cols[i]);assert.equal(e.cost,costs[i]);
      assert.deepEqual(e.coords,[85,45+80*i,315,45+80*cols[i]]);
      assert.ok(e.length>0&&e.stroke!=="none");
    });
    assert.equal(await l("labels").locator("circle").count(),cols.length*2);
    const picked=await l("applied-matrix").locator("tr").evaluateAll(es=>es.map(row=>
      [...row.children].findIndex(e=>e.classList.contains("chosen"))));
    assert.deepEqual(picked,cols);
    const pairs=await l("pairs").locator("tr").evaluateAll(es=>es.map(row=>
      Number(row.lastElementChild.textContent)));
    assert.deepEqual(pairs,costs);
    assert.equal(Number(await l("value").textContent()),costs.reduce((a,b)=>a+b,0));
  };
  await text("applied","amber / min");await text("value",9);await text("ties",1);
  await text("witness","3 · 1 · 2");await proof([2,0,1],[5,3,1]);
  const entry=l("matrix").locator('input[data-row="0"][data-col="2"]');
  await entry.focus();await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");await page.keyboard.press("Tab");
  assert.equal(await entry.inputValue(),"9");await text("value",9);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("value",12);await text("ties",2);await text("witness","1 · 3 · 2");
  await proof([0,2,1],[7,4,1]);
  await l("mode").focus();await page.keyboard.press("End");await l("apply").click();
  await text("applied","amber / max");await text("value",24);await text("ties",1);
  await proof([0,1,2],[7,8,9]);
  await l("undo").click();await text("value",12);await text("ties",2);
  await l("reset").click();await text("value",9);await proof([2,0,1],[5,3,1]);
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=equal"]').click();
  await text("applied","equal / min");await text("value",12);await text("ties",24);
  await proof([0,1,2,3],[3,3,3,3]);
  const edit=l("matrix").locator('input[data-row="0"][data-col="0"]');
  await edit.fill("0");await page.keyboard.press("Tab");await l("apply").click();
  await text("value",9);await text("ties",6);await proof([0,1,2,3],[0,3,3,3]);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted pairing journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
