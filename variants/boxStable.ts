import fs from 'node:fs';
function solve(w,h,clues){
  const n=w*h, beliefs=[new Float64Array(n),new Float64Array(n)];
  const external=new Float64Array(n), grid=new Uint8Array(n);
  let rng=1;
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
  let best=Infinity,saved=grid.slice(),bad=[];
 const linesOf=clues.map((r,i)=>Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h));
 const checks=clues.map(r=>new RegExp('^[0.]*'+r.filter(Boolean).map(k=>'[1.]{'+k+'}').join('[0.]+')+'[0.]*$'));
 function mend(){
   const near=(a,i,k)=>!a.some(Boolean)||a.slice(Math.max(0,i-k),i+k+1).some(Boolean);
   for(const radius of [2,4,7,12]){
     const g=Array.from(saved,(v,p)=>near(bad.slice(0,h),Math.floor(p/w),radius)&&near(bad.slice(h),p%w,radius)?'.':v);
     let left=6000;
     function visit(p){
       while(p<g.length&&g[p]!=='.')p++;
       if(p===g.length)return true;
       if(--left<0)return false;
       for(const v of [saved[p],1-saved[p]]){
         g[p]=v;
         if([Math.floor(p/w),h+p%w].every(i=>checks[i].test(linesOf[i].map(j=>g[j]).join('')))&&visit(p+1))return true;
       }
       g[p]='.';return false
     }
     if(visit(0)&&linesOf.every((line,i)=>checks[i].test(line.map(j=>g[j]).join('')))){saved=Uint8Array.from(g);return true}
   }
 }
  for(let epoch=0;epoch<8;epoch++){
    for(let p=0;p<n;p++){
      const close=(offset,pos,length)=>!bad.slice(offset,offset+length).some(Boolean)||bad.slice(offset+Math.max(0,pos-radius),offset+Math.min(length,pos+radius+1)).some(Boolean);
      const radius=[3,6,10][epoch%3];
      const inside=close(0,Math.floor(p/w),h)&&close(h,p%w,w);
      external[p]=random()*.22+(epoch?(saved[p]-.5)*(best<12&&!inside?18:.65):0);
    }
    for(const b of beliefs)b.fill(0);
    for(let time=0;time<190;time++){
      let errors=0;
      const e=lines.map((f,i)=>f(+(i>=h),Math.min(.19,time*.0011)));errors=e.reduce((a,b)=>a+b,0);
      if(!errors)return grid;
      if(errors<best){best=errors;saved.set(grid);bad=e;if(best&&best<=5&&mend())return saved}
      for(let p=0;p<n;p++)grid[p]=+(beliefs[0][p]+beliefs[1][p]+external[p]>0);
    }
  }
  return saved;
}
for(const id of fs.readdirSync('/input')){
  const [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split(/\r?\n/).map(line=>line.split(' ').map(Number));
  const grid=solve(w,h,clues);
  fs.mkdirSync('/output/'+id,{recursive:true});
  fs.writeFileSync('/output/'+id+'/solution.txt',Array.from({length:h},(_,y)=>Array.from(grid.subarray(y*w,(y+1)*w),v=>v?'#':'.').join('')).join('\n'));
}
