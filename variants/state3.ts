import fs from 'fs';
for(let id of fs.readdirSync('/input')){
 let [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(s=>s.split(' ').map(Number)), seed=1;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
 const board=Array.from({length:w*h},()=>[0,0,0,0]);
 function forward(pattern,weights){
   let row=[1];
   return weights.map(x=>row=pattern.map((v,k)=>(row[k-1]||0)*(v?x:1)+(v?0:row[k]||0)));
 }
 const clamp=(x,m)=>Math.min(m,Math.max(-m,x));
 const lines=clues.map((raw,i)=>{
   const r=raw.filter(Boolean), a=+(i>=h),line=Array.from({length:a?h:w},(_,j)=>board[a?j*w+i-h:i*w+j]);
   const pat=[...('0'+r.map(k=>'1'.repeat(k)).join('0')+'0')].map(Number);
   return (rate,fix)=>{
     let wrong=String((line.map(p=>p[3]).join('').match(/1+/g)||[]).map(x=>x.length))!=String(r);
     if(fix&&!wrong)return 0;
     let v=line.map(p=>Math.exp(fix?(p[3]-.5)*(7+4*rand()):clamp(p[1-a]+rate*(p[0]+p[1])+p[2],5))),f=forward(pat,v);
     if(fix){
       let k=pat.length-1,tail=f.at(-1);
       if(rand()*(tail[k]+tail[k-1])>tail[k])k--;
       for(let j=line.length;j--;){
         line[j][3]=pat[k];
         let t=f[j-1]||[1];
         if(pat[k]||rand()*(t[k]+(t[k-1]||0))<t[k-1])k--;
       }
     }else{
       let b=forward(pat.toReversed(),v.toReversed()).reverse();
       line.forEach((p,j)=>{
         let sums=[0,0];
         pat.forEach((c,k)=>sums[c]+=f[j][k]*b[j][pat.length-1-k]);
         p[a]+=.5*(clamp(Math.log(sums[1]/sums[0]/v[j]**2),12)-p[a]);
       })
     }
     return +wrong
   }
 });
 let left=1;
 for(let t=0;left&&t<1200;t++){
   let k=t%410,fix=k>=190;
   if(!k)board.forEach(p=>{p[0]=p[1]=0;p[2]=(rand()-.5)*.35+(t?(p[3]-.5)*.7:0)});
   left=lines.reduce((n,f)=>n+f(Math.min(.19,k*.0013),fix),0);
   if(left&&!fix)board.forEach(p=>p[3]=+(p[0]+p[1]+p[2]>0));
 }
 fs.mkdirSync('/output/'+id);
 fs.writeFileSync('/output/'+id+'/solution.txt',board.map(p=>p[3]?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

