function polish(w,h,clues,start,seed){
  const grid=start.slice(),bestGrid=start.slice(), recent=new Int32Array(w*h);
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const lines=clues.map((raw,i)=>{
    const cells=Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h);
    const zero=[0],one=[-1];let end=0;
    for(const k of raw.filter(Boolean)){
      if(end){zero[end]=++end;zero.push(end);one.push(-1)}
      for(let j=0;j<k;j++){one[end]=++end;zero.push(-1);one.push(-1)}
      zero[end]=end;
    }
    const width=end+1,table=new Uint8Array((cells.length+1)*width);
    const helps=new Uint8Array(cells.length),cost=new Uint8Array(width),next=cost.slice();
    function refresh(){
      table.fill(120);table[0]=0;
      for(let j=0;j<cells.length;j++){
        const off=j*width, v=grid[cells[j]];
        for(let s=0;s<width;s++){
          const z=zero[s],b=one[s],d=table[off+s];
          if(z>=0 && d+v<table[off+width+z])table[off+width+z]=d+v;
          if(b>=0 && d+1-v<table[off+width+b])table[off+width+b]=d+1-v;
        }
      }
      const optimum=table[cells.length*width+end];
      cost.fill(120);cost[end]=0;
      for(let j=cells.length-1;j>=0;j--){
        const v=grid[cells[j]];helps[j]=0;
        for(let s=0;s<width;s++){
          const a=zero[s]>=0?cost[zero[s]]+v:120, b=one[s]>=0?cost[one[s]]+1-v:120;
          next[s]=Math.min(a,b);
          if(table[j*width+s]+(v?a:b)===optimum)helps[j]=1;
        }
        cost.set(next);
      }
      return optimum;
    }
    return {cells,helps,refresh};
  });
  const loss=lines.map(l=>l.refresh());
  let total=loss.reduce((a,b)=>a+b,0),best=total;
  for(let step=1;step<16000;step++){
    if(total===0)return grid;
    let r=Math.floor(rand()*total);
    let id=0;while(r>=loss[id])r-=loss[id++];
    const {cells,helps}=lines[id];
    let chosen=-1,priority=-Infinity;
    for(let j=0;j<cells.length;j++){
      if(!helps[j])continue;
      const p=cells[j],x=p%w,y=Math.floor(p/w);
      const other=id<h?lines[h+x].helps[y]:lines[y].helps[x];
      const merit=other*1.5+rand()-(recent[p]>step?3:0);
      if(merit>priority){priority=merit;chosen=p}
    }
    if(chosen<0)return;
    grid[chosen]^=1;
    recent[chosen]=step+7;
    for(const line of [Math.floor(chosen/w),h+chosen%w]){
      total-=loss[line];loss[line]=lines[line].refresh();total+=loss[line];
    }
    if(total<best){best=total;bestGrid.set(grid)}
    if(step%1000===0 && total){
      grid.set(bestGrid);
      const flips=1+Math.floor(rand()*5);
      for(let j=0;j<flips;j++)grid[Math.floor(rand()*grid.length)]^=1;
      total=0;for(let i=0;i<lines.length;i++)total+=(loss[i]=lines[i].refresh());
    }
  }
}

import fs from 'node:fs';
function repair(w,h,clues,saved,depth){
  const unknown=3, n=w*h, mistaken=[[],[]];
  const lines=clues.map((raw,i)=>{
    const runs=raw.filter(Boolean), cells=Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h);
    const observed=cells.map(p=>saved[p]).join('').match(/1+/g)||[];
    if(observed.map(s=>s.length).join()!==runs.join())mistaken[+(i>=h)].push(i<h?i:i-h);
    let filled=0n,separator=0n,loops=1n,end=1n;
    for(const ch of runs.map(k=>'#'.repeat(k)).join('.')){
      if(ch==='#')filled|=end;
      else {separator|=end;loops|=end<<1n}
      end<<=1n;
    }
    loops|=end;
    return {cells,filled,separator,loops,end};
  });
  for(const gap of [0,1,3,6]){
    let visits=0;
    const grid=Uint8Array.from(saved,(v,p)=>mistaken[0].some(y=>Math.abs(y-Math.floor(p/w))<=gap)||mistaken[1].some(x=>Math.abs(x-p%w)<=gap)?unknown:1+v);
    function search(g,queue){
      if(++visits>depth)return;
      const pending=new Set(queue);
      for(const id of queue){
        pending.delete(id);
        const {cells,filled,separator,loops,end}=lines[id], forward=[1n];
        let state=1n;
        for(const p of cells){
          state=(g[p]&1?((state&separator)<<1n)|(state&loops):0n)|(g[p]&2?(state&filled)<<1n:0n);
          if(!state)return;
          forward.push(state);
        }
        if(!(state&end))return;
        state=end;
        for(let j=cells.length-1;j>=0;j--){
          const p=cells[j],a=(g[p]&1)?((state>>1n)&separator)|(state&loops):0n,b=(g[p]&2)?(state>>1n)&filled:0n;
          const mask=(forward[j]&a?1:0)|(forward[j]&b?2:0);
          if(mask!==g[p]){
            g[p]=mask;
            const cross=id<h?h+p%w:Math.floor(p/w);
            if(!pending.has(cross)){pending.add(cross);queue.push(cross)}
          }
          state=a|b;
        }
      }
      const p=g.indexOf(unknown);
      if(p<0)return g;
      const ids=[h+p%w,Math.floor(p/w)],first=1+saved[p];
      const trial=g.slice();trial[p]=first;
      const found=search(trial,ids.slice());if(found)return found;
      g[p]=3-first;return search(g,ids);
    }
    const found=search(grid,lines.map((_,i)=>i));
    if(found)return found.map(v=>v-1);
  }
}

function solve(w,h,clues,mode){
  const n=w*h, beliefs=[new Float64Array(n),new Float64Array(n)];
  const external=new Float64Array(n), grid=new Uint8Array(n);
  let rng=1+mode*49853;
  const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296-.5);
  const lines=clues.map((raw,i)=>{
    const runs=raw.filter(Boolean), cells=Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h);
    const length=cells.length, stride=length+1,k=runs.length;
    const forward=new Float64Array(stride*(k+1)),backward=forward.slice();
    const prefix=new Float64Array(stride),ink=new Float64Array(length),odds=new Float64Array(length);
    forward.fill(1,0,stride);backward.fill(1,0,stride);
    function transfer(axis,reinforce){
      for(let j=0;j<length;j++){
        const p=cells[j],other=beliefs[1-axis][p];
        odds[j]=Math.max(-8,Math.min(8,other+external[p]+reinforce*(other+beliefs[axis][p])));
        prefix[j+1]=prefix[j]*Math.exp(odds[j]);
      }
      for(let t=1;t<=k;t++){
        const a=runs[t-1], b=runs[k-t],off=t*stride;
        forward[off]=backward[off]=0;
        for(let j=1;j<=length;j++){
          forward[off+j]=forward[off+j-1]+(j<a?0:forward[off-stride+Math.max(0,j-a-1)]*prefix[j]/prefix[j-a]);
          backward[off+j]=backward[off+j-1]+(j<b?0:backward[off-stride+Math.max(0,j-b-1)]*prefix[length-j+b]/prefix[length-j]);
        }
      }
      ink.fill(0);
      for(let t=0;t<k;t++){
        const a=runs[t];
        for(let x=0;x<=length-a;x++){
          const weight=forward[t*stride+Math.max(0,x-1)]*(prefix[x+a]/prefix[x])*backward[(k-1-t)*stride+Math.max(0,length-x-a-1)];
          for(let j=x;j<x+a;j++)ink[j]+=weight;
        }
      }
      let errors=0,run=0,idx=0;
      for(let j=0;j<length;j++){
        let white=0;
        for(let t=0;t<=k;t++)white+=forward[t*stride+j]*backward[(k-t)*stride+length-j-1];
        const p=cells[j], value=Math.max(-12,Math.min(12,Math.log(ink[j]/white)-odds[j]));
        beliefs[axis][p]+=.48*(value-beliefs[axis][p]);
        if(grid[p])run++;
        if(run && (!grid[p] || j===length-1)){
          if(run!==runs[idx++])errors++;
          run=0;
        }
      }
      return errors+Math.abs(k-idx);
    }
    prefix[0]=1;
    return transfer;
  });
  let best=Infinity,saved=grid.slice();
  for(let epoch=0;epoch<4;epoch++){
    for(let p=0;p<n;p++)external[p]=random()*.22+(epoch?(saved[p]-.5)*.65:0);
    for(const b of beliefs)b.fill(0);
    for(let time=0;time<190;time++){
      let errors=0;
      for(let i=0;i<lines.length;i++)errors+=lines[i](+(i>=h),Math.min([.19,.08,.31][mode],time*[.0011,.0006,.0022][mode]));
      if(!errors)return grid;
      if(errors<best){best=errors;saved.set(grid)}
      for(let p=0;p<n;p++)grid[p]=+(beliefs[0][p]+beliefs[1][p]+external[p]>0);
    }
  }
  return repair(w,h,clues,saved,mode?160:100)??polish(w,h,clues,saved,mode+3);
}
for(const id of fs.readdirSync('/input')){
  const [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split(/\r?\n/).map(line=>line.split(' ').map(Number));
  let grid=solve(w,h,clues,0);
  if(!grid){
    const rotated=clues.slice(h).concat(clues.slice(0,h));
    const transposed=solve(h,w,rotated,1);
    if(transposed)grid=Uint8Array.from({length:w*h},(_,p)=>transposed[(p%w)*h+Math.floor(p/w)]);
  }
  if(!grid)grid=solve(w,h,clues,2)??new Uint8Array(w*h);
  fs.mkdirSync('/output/'+id,{recursive:true});
  fs.writeFileSync('/output/'+id+'/solution.txt',Array.from({length:h},(_,y)=>Array.from(grid.subarray(y*w,(y+1)*w),v=>v?'#':'.').join('')).join('\n'));
}



