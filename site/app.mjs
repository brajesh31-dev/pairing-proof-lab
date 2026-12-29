import{initial,normalize,layout,edit,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory(initial(query));
const puzzle=$("puzzle"),mode=$("mode"),grid=$("matrix"),ns="http://www.w3.org/2000/svg";
let draft=history.current;
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function reportDraft(){
  $("draft-status").textContent=JSON.stringify(draft)===JSON.stringify(history.current)?
    "Applied settings":"Draft differs from applied settings";
}
function drawDraft(){
  grid.replaceChildren();
  const n=draft.matrix.length;
  grid.style.gridTemplateColumns="repeat("+n+",minmax(0,1fr))";
  for(let row=0;row<n;row++)for(let col=0;col<n;col++){
    const input=document.createElement("input");input.type="number";
    input.min="0";input.max="9";input.step="1";input.value=String(draft.matrix[row][col]);
    input.dataset.row=String(row);input.dataset.col=String(col);
    input.setAttribute("aria-label","Row "+(row+1)+", column "+(col+1)+" cost");
    input.addEventListener("change",()=>{
      draft=edit(draft,row,col,input.value);input.value=String(draft.matrix[row][col]);
      reportDraft();
    });
    grid.append(input);
  }
  reportDraft();
}
function paint(){
  const m=layout(history.current),out=$("edges"),labels=$("labels"),table=$("pairs");
  out.replaceChildren();labels.replaceChildren();table.replaceChildren();
  const n=m.state.matrix.length,y=i=>45+i*80;
  for(const p of m.pairs){
    out.append(node("line",{x1:85,y1:y(p.row),x2:315,y2:y(p.col),
      "data-row":p.row,"data-col":p.col,"data-cost":p.cost}));
    const tr=document.createElement("tr");
    for(const v of ["R"+(p.row+1),"C"+(p.col+1),p.cost]){
      const td=document.createElement("td");td.textContent=String(v);tr.append(td);
    }
    table.append(tr);
  }
  for(let i=0;i<n;i++)for(const [x,prefix] of [[85,"R"],[315,"C"]]){
    labels.append(node("circle",{cx:x,cy:y(i),r:17}));
    const t=node("text",{x,y:y(i)+5});t.textContent=prefix+(i+1);labels.append(t);
  }
  $("applied").textContent=m.state.puzzle+" / "+m.state.mode;
  $("value").textContent=String(m.value);$("ties").textContent=String(m.ties);
  $("witness").textContent=m.match.map(x=>x+1).join(" · ");
  const proof=$("applied-matrix");proof.replaceChildren();
  m.state.matrix.forEach((r,y)=>{
    const tr=document.createElement("tr");
    r.forEach((v,x)=>{
      const td=document.createElement("td");td.textContent=String(v);
      if(m.match[y]===x){td.className="chosen";td.setAttribute("aria-label",v+" selected");}
      tr.append(td);
    });
    proof.append(tr);
  });
  $("undo").disabled=!history.canUndo;
}
function sync(){
  draft=history.current;puzzle.value=draft.puzzle;mode.value=draft.mode;drawDraft();paint();
}
puzzle.addEventListener("change",()=>{draft={...initial(puzzle.value),mode:mode.value};drawDraft();});
mode.addEventListener("change",()=>{draft=normalize({...draft,mode:mode.value});reportDraft();});
$("apply").addEventListener("click",()=>{history.apply(draft);sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
