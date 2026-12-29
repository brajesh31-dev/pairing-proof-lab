const freeze=a=>Object.freeze(a.map(r=>Object.freeze(r)));
export const PUZZLES=Object.freeze({
  amber:freeze([[7,2,5],[3,8,4],[6,1,9]]),
  paired:freeze([[1,1,7],[1,1,7],[7,7,2]]),
  prism:freeze([[8,2,5,7],[6,4,1,9],[3,8,6,2],[5,7,9,4]]),
  equal:freeze([[3,3,3,3],[3,3,3,3],[3,3,3,3],[3,3,3,3]])
});
export function initial(puzzle="amber"){
  const key=Object.hasOwn(PUZZLES,puzzle)?puzzle:"amber";
  return {puzzle:key,mode:"min",matrix:PUZZLES[key].map(r=>[...r])};
}
function bound(v,fallback){
  const n=Number(v);return Number.isFinite(n)?Math.max(0,Math.min(9,Math.round(n))):fallback;
}
export function normalize(s){
  const b=initial(s.puzzle),n=b.matrix.length,g=s.matrix;
  const valid=Array.isArray(g)&&g.length===n&&g.every(r=>Array.isArray(r)&&r.length===n);
  return {puzzle:b.puzzle,mode:s.mode==="max"?"max":"min",
    matrix:valid?g.map((r,y)=>r.map((v,x)=>bound(v,b.matrix[y][x]))):b.matrix};
}
export function solve(matrix,mode){
  const n=matrix.length,memo=new Map();
  function visit(row,mask){
    if(row===n)return {value:0,ties:1,match:[]};
    const k=row*n*16+mask;
    if(memo.has(k))return memo.get(k);
    let best=null;
    for(let j=0;j<n;j++){
      if(mask&(1<<j))continue;
      const tail=visit(row+1,mask|(1<<j)),value=matrix[row][j]+tail.value;
      if(!best||(mode==="max"?value>best.value:value<best.value)){
        best={value,ties:tail.ties,match:[j,...tail.match]};
      }else if(value===best.value)best.ties+=tail.ties;
    }
    memo.set(k,best);return best;
  }
  return visit(0,0);
}
export function layout(state){
  const s=normalize(state),result=solve(s.matrix,s.mode);
  return {state:s,...result,pairs:result.match.map((col,row)=>
    ({row,col,cost:s.matrix[row][col]}))};
}
export function edit(state,row,col,value){
  const s=normalize(state);
  if(Number.isInteger(row)&&Number.isInteger(col)&&s.matrix[row]?.[col]!==undefined)
    s.matrix[row][col]=bound(value,s.matrix[row][col]);
  return s;
}
export function createHistory(base=initial()){
  let current=normalize(base),past=[];
  return{
    get current(){return normalize(current);},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(JSON.stringify(next)===JSON.stringify(current))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=initial();}
  };
}
