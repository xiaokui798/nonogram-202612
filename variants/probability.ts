import fs from 'node:fs';
const input='/input/', output='/output/';
function solve(w,h,clues){
  const n=w*h;
  const lines=clues.map((runs,i)=>{
    const cells=Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h);
    const zero=[0], one=[-1];
    let end=0;
    for(const k of runs.filter(Boolean)){
      if(end){zero[end]=++end;zero.push(end);one.push(-1)}
      for(let j=0;j<k;j++){one[end]=++end;zero.push(-1);one.push(-1)}
      zero[end]=end;
    }
    // Only the last complete block may loop. A separator has its own state.
    const states=end+1, size=(cells.length+1)*states;
    return {cells,zero,one,end,states,f:new Float64Array(size),b:new Float64Array(states),tmp:new Float64Array(states)};
  });
  let budget=0;
  const messages=[new Float64Array(n),new Float64Array(n)];
  const clamp=x=>Math.max(-24,Math.min(24,x));
  function sweep(grid,weighted){
    let changed=false;
    for(let id=0;id<lines.length;id++){
      const {cells,zero,one,end,states,f,b,tmp}=lines[id],axis=+(id>=h);
      const odds=cells.map(p=>weighted?Math.exp(messages[1-axis][p]):1);
      f.fill(0);f[0]=1;
      for(let j=0;j<cells.length;j++){
        const off=j*states,v=grid[cells[j]];
        let max=0;
        for(let s=0;s<states;s++){
          const a=f[off+s];if(!a)continue;
          if(v!==2 && zero[s]>=0)max=Math.max(max,f[off+states+zero[s]]+=a);
          if(v!==1 && one[s]>=0)max=Math.max(max,f[off+states+one[s]]+=a*odds[j]);
        }
        if(!max)return -1;
        for(let s=0;s<states;s++)f[off+states+s]/=max;
      }
      if(!f[cells.length*states+end])return -1;
      b.fill(0);b[end]=1;
      for(let j=cells.length-1;j>=0;j--){
        let a=0,c=0,max=0;
        const p=cells[j],v=grid[p];
        for(let s=0;s<states;s++){
          const x=v!==2 && zero[s]>=0?b[zero[s]]:0;
          const y=v!==1 && one[s]>=0?b[one[s]]:0;
          a+=f[j*states+s]*x;c+=f[j*states+s]*y;
          max=Math.max(max,tmp[s]=x+y*odds[j]);
        }
        if(!v){
          if(!a||!c){grid[p]=a?1:2;changed=true}
          else messages[axis][p]=clamp(0.45*messages[axis][p]+0.55*clamp(Math.log(c/a)));
        }
        for(let s=0;s<states;s++)b[s]=tmp[s]/max;
      }
    }
    return +changed;
  }
  function search(grid){
    if(++budget>(n>2000?55:150))return;
    for(let t=0;t<14;t++){
      const changed=sweep(grid,t>0);
      if(changed<0)return;
      if(!grid.includes(0))return grid;
      if(!changed && t>=3)break;
    }
    const candidates=[];
    for(let p=0;p<n;p++)if(!grid[p])candidates.push(p);
    const score=p=>messages[0][p]+messages[1][p];
    candidates.sort((a,b)=>Math.abs(score(b))-Math.abs(score(a)));
    const p=candidates[0],v=score(p)>0?2:1;
    const trial=grid.slice();trial[p]=v;
    for(const q of candidates.slice(1))if(Math.abs(score(q))>7)trial[q]=score(q)>0?2:1;
    const result=search(trial);if(result)return result;
    if(trial.filter(Boolean).length>grid.filter(Boolean).length+1){
      const single=grid.slice();single[p]=v;
      const retry=search(single);if(retry)return retry;
    }
    grid[p]=3-v;return search(grid);
  }
  return search(new Uint8Array(n))??new Uint8Array(n);
}
for(const id of fs.readdirSync(input)){
  const [[w,h],...clues]=fs.readFileSync(input+id+'/puzzle.txt','utf8').trim().split(/\r?\n/).map(s=>s.split(' ').map(Number));
  const grid=solve(w,h,clues);
  fs.mkdirSync(output+id,{recursive:true});
  fs.writeFileSync(output+id+'/solution.txt',Array.from({length:h},(_,y)=>Array.from(grid.subarray(y*w,(y+1)*w),v=>v===2?'#':'.').join('')).join('\n'));
}
