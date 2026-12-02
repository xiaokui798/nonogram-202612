import fs from'fs';
for(let id of fs.readdirSync('/input')){
 let [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(x=>x.split(' ').map(Number)), board=Array.from({length:w*h},()=>[0,0,0]),seed=7;
 function pass(values,runs){
  let prefix=[1],all=[values.map(()=>1).concat(1)];
  for(let v of values)prefix.push(prefix.at(-1)*v);
  for(let k of runs){
   let prev=all.at(-1),f=[0];
   for(let j=1;j<=values.length;j++)f[j]=f[j-1]+(j<k?0:prev[Math.max(0,j-k-1)]*prefix[j]/prefix[j-k]);
   all.push(f);
  }
  return all
 }
 let state, best=1e9, step=0, masks;
 const rows=clues.map((raw,i)=>{
   const r=raw.filter(Boolean), a=+(i>=h), line=Array.from({length:a?h:w},(_,j)=>board[a?j*w+i-h:i*w+j]);
   return ()=>{
     const v=line.map(p=>Math.exp(Math.max(-6,Math.min(6,p[1-a]+Math.min(.18,step%120*.0015)*(p[0]+p[1])+p[2])))), f=pass(v,r),b=pass(v.toReversed(),r.toReversed()).reverse();
     let pat='';
     line.forEach((p,j)=>{
       const white=f.reduce((sum,x,k)=>sum+x[j]*b[k][line.length-1-j],0);
       p[a]+=.48*(Math.max(-12,Math.min(12,Math.log(Math.max(1e-20,f.at(-1).at(-1)/white-1)/v[j])))-p[a]);pat+=p[3];
     });
     let lengths=(pat.match(/1+/g)||[]).map(x=>x.length);
     return Math.abs(r.length-lengths.length)+lengths.filter((x,k)=>x!==r[k]).length;
   }
 });
 const cellsOf=clues.map((_,i)=>Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h));
 const valid=(i,grid)=>String((cellsOf[i].map(j=>grid[j]).join('').match(/1+/g)||[]).map(x=>x.length))==String(clues[i].filter(Boolean));
 function tweak(grid,bad,depth){
   if(!bad.length)return grid;
   if(!depth || bad.length>2*depth)return;
   for(const j of cellsOf[bad[0]]){
     grid[j]^=1;
     const y=Math.floor(j/w),x=h+j%w, next=bad.filter(i=>i!==x&&i!==y);
     if(!valid(y,grid))next.push(y);if(!valid(x,grid))next.push(x);
     if(next.length<=bad.length && (depth<2||next[0]!==bad[0]||next.length<bad.length) && tweak(grid,next,depth-1))return grid;
     grid[j]^=1;
   }
 }
 for(;best&&step<1200;step++){
   if(!(step%120))board.forEach((p,j)=>{
     p[0]=p[1]=0;
     p[2]=(Math.sin(++seed*547))*.2+(state?(state[j]-.5)*(masks[Math.floor(j/w)]||masks[h+j%w]?.3:.8):0)
   });
   const e=rows.map(f=>f()),cost=e.reduce((s,x)=>s+x,0);
   if(cost<best){best=cost;state=board.map(p=>p[3]);masks=e;const bad=e.flatMap((v,i)=>v?[i]:[]);if(bad.length&&bad.length<5&&tweak(state,bad,4))break}
   for(const p of board)p[3]=+(p[0]+p[1]+p[2]>0);
 }
 fs.mkdirSync('/output/'+id);
 fs.writeFileSync('/output/'+id+'/solution.txt',state.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}
