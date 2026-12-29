import assert from "node:assert/strict";
import{test}from "node:test";
import{PUZZLES,initial,layout,edit,solve,createHistory}from "../site/model.mjs";
// Independent oracle enumerates all n^n tuples and filters unique columns.
function oracle(g,mode){
  const n=g.length,rows=[];
  for(let k=0;k<n**n;k++){
    const match=Array.from({length:n},(_,i)=>Math.floor(k/n**(n-1-i))%n);
    if(new Set(match).size!==n)continue;
    rows.push({match,value:match.reduce((s,j,i)=>s+g[i][j],0)});
  }
  rows.sort((a,b)=>mode==="min"?a.value-b.value:b.value-a.value);
  const best=rows[0];return {...best,ties:rows.filter(r=>r.value===best.value).length};
}
function verify(g){
  for(const mode of ["min","max"]){
    const a=solve(g,mode),b=oracle(g,mode);
    assert.equal(a.value,b.value);assert.equal(a.ties,b.ties);
    assert.deepEqual(a.match,b.match);assert.equal(new Set(a.match).size,g.length);
    assert.equal(a.match.reduce((s,j,i)=>s+g[i][j],0),a.value);
  }
}
test("all preset single-cell edits plus every 3x3 binary matrix",()=>{
  for(const puzzle of Object.keys(PUZZLES)){
    const s=initial(puzzle),n=s.matrix.length;
    verify(s.matrix);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let v=0;v<=9;v++){
      verify(edit(s,i,j,v).matrix);
    }
  }
  for(let mask=0;mask<512;mask++){
    const g=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>
      Math.floor(mask/2**(i*3+j))%2));
    verify(g);
  }
});
test("bound edits and reversible history",()=>{
  const base=initial(),h=createHistory();
  assert.equal(h.apply(base),false);assert.equal(h.apply(edit(base,0,0,99)),true);
  assert.equal(h.current.matrix[0][0],9);assert.equal(h.undo(),true);
  assert.deepEqual(h.current,base);
  h.apply({...base,mode:"max"});h.reset();assert.equal(h.canUndo,false);
  assert.equal(layout(initial("equal")).ties,24);
});
