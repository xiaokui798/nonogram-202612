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
 let answer,best=Infinity;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const lines=clues.map((raw,i)=>{
   const r=raw.filter(Boolean),axis=+(i>=h), line=Array.from({length:axis?h:w},(_,j)=>board[axis?j*w+i-h:i*w+j]);
   return (rate,fix)=>{
     const wrong=String((line.map(p=>p[3]).join('').match(/1+/g)||[]).map(s=>s.length))!=String(r);
     if(fix&&!wrong)return 0;
     const v=line.map(p=>Math.exp(fix?(p[3]-.5)*fix:Math.min(6,Math.max(-6,p[1-axis]+rate*(p[0]+p[1])+p[2])))),f=pass(v,r);
     if(fix){
       for(let j=line.length,k=r.length;j>0;){
         if(k && random()*f[k][j]>f[k][j-1]){
           for(let n=r[--k];n--;)line[--j][3]=1;
           if(j)line[--j][3]=0;
         }else line[--j][3]=0;
       }
     }else{
       const b=pass(v.toReversed(),r.toReversed()).reverse();
       line.forEach((p,j)=>{
         const white=f.reduce((n,a,k)=>n+a[j]*b[k][line.length-1-j],0);
         p[axis]+=.48*(Math.log(Math.max(.00001,Math.min(1e5,(f.at(-1).at(-1)/white-1)/v[j])))-p[axis]);
       })
     }
     return +wrong
   }
 });
 for(let epoch=0;epoch<6&&best;epoch++){
   board.forEach((p,j)=>{p[0]=p[1]=0;p[2]=(random()-.5)*.22+(epoch?(answer[j]-.5)*.65:0)});
   for(let t=0;t<190&&best;t++){
     let e=lines.reduce((s,line)=>s+line(Math.min(.19,t*.0011),0),0);
     if(e<best){best=e;answer=board.map(p=>p[3])}
     board.forEach(p=>p[3]=+(p[0]+p[1]+p[2]>0))
   }
   if(best){
     board.forEach((p,j)=>p[3]=answer[j]);
     for(let sweep=0;sweep<600&&best;sweep++){
       const e=lines.reduce((s,line)=>s+line(0,10+4*random()),0);
       if(!e){best=0;answer=board.map(p=>p[3])}
     }
   }
 }
 fs.mkdirSync('/output/'+id);
 fs.writeFileSync('/output/'+id+'/solution.txt',answer.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

