import fs from 'fs';
for(const id of fs.readdirSync('/input')){
 let [[w,h],...runs]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(s=>s.split(' ').map(Number));
 const n=w*h;
 const lines=runs.map((r,i)=>[+(i>=h),Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h),[...('0'+r.map(k=>'1'.repeat(k)).join('0')+'0')].map(Number)]);
 function pass(s,weights){
   let a=[1];return weights.map(pair=>a=s.map((b,k)=>((a[k-1]||0)+(b?0:a[k]||0))*pair[b]))
 }
 let budget=0;
 function solve(g,memory,level=0){
   if(budget>470)return;
   const m=memory.map(p=>p.slice());
   for(let t=0;t<(level?10:95);t++){
     budget+=1;
     let changed=0;
     for(const [axis,idx,s] of lines){
       const weights=idx.map(j=>[+(g[j]!==2),g[j]===1?0:Math.exp(Math.max(-6,Math.min(6,m[j][1-axis]+Math.min(.19,(level?140:t)*.0011)*(m[j][0]+m[j][1]))))]);
       const f=pass(s,weights), b=pass(s.toReversed(),weights.toReversed()).reverse(),tail=f.at(-1);
       if(!tail.at(-1)&&!tail.at(-2))return;
       idx.forEach((p,j)=>{
         if(g[p])return;
         let z=[0,0];for(let k=0;k<s.length;k++)z[s[k]]+=f[j][k]*b[j][s.length-1-k];
         if(!z[0]||!z[1]){g[p]=z[0]?1:2;changed++}
         else m[p][axis]+=.5*(Math.max(-12,Math.min(12,Math.log(z[1]/z[0]/weights[j][1]**2)))-m[p][axis]);
       });
     }
     if(!g.includes(0))return g;
     if(level&&t>4&&!changed)break;
   }
   let order=Array.from(g,(_,i)=>i).filter(i=>!g[i]),field=i=>m[i][0]+m[i][1];
   order.sort((a,b)=>Math.abs(field(b))-Math.abs(field(a)));
   for(const take of [Math.ceil(order.length*(level?.65:.94)),1,-1]){
      const trial=g.slice();
      for(const p of order.slice(0,Math.abs(take)))trial[p]=1+((field(p)>0)!=(take<0));
      const result=solve(trial,m,level+1);
      if(result)return result;
   }
 }
 const result=solve(new Uint8Array(n),Array.from({length:n},()=>[0,0]))??new Uint8Array(n);
 fs.mkdirSync('/output/'+id);fs.writeFileSync('/output/'+id+'/solution.txt',Array.from(result,v=>v===2?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}
