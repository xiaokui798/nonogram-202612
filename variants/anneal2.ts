import fs from 'fs';
for(let id of fs.readdirSync('/input')){
 const [[w,h],...runs]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(s=>s.split(' ').map(Number));
 let board=Array.from({length:w*h},()=>[0,0,0]),seed=19,t=0,best=1e9,answer;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32-.5,cap=(x,m)=>Math.max(-m,Math.min(m,x));
 function pass(s,v){let a=[1];return v.map(x=>a=s.map((b,k)=>(a[k-1]||0)*(b?x:1)+(b?0:a[k]||0)))}
 const rows=runs.map((r,i)=>{
   const axis=+(i>=h),line=Array.from({length:axis?h:w},(_,j)=>board[axis?j*w+i-h:i*w+j]),s=[...('0'+r.map(k=>'1'.repeat(k)).join('0')+'0')].map(Number);
   return ()=>{
     const v=line.map(p=>Math.exp(cap(p[1-axis]+p[2],5))),f=pass(s,v),b=pass(s.toReversed(),v.toReversed()).reverse();
     let bits='';
     line.forEach((p,j)=>{
       let z=[0,0];for(let k=0;k<s.length;k++)z[s[k]]+=f[j][k]*b[j][s.length-k-1];
       p[axis]+=.52*(cap(Math.log(z[1]/z[0]/v[j]**2),10)-p[axis]);bits+=p[3]
     });
     return String((bits.match(/1+/g)||[]).map(x=>x.length))!=String(r.filter(Boolean));
   }
 });
 while(best&&t++<900){
   let k=t%150;
   if(k===1)board.forEach(p=>p[0]=p[1]=0);
   let cost=rows.reduce((n,f)=>n+f(),0);
   if(cost<best){best=cost;answer=board.map(p=>p[3])}
   board.forEach((p,j)=>{
      const sum=p[0]+p[1];
      p[2]=Math.min(.24,k*.002)*sum+rand()*(k<50?.3:k<120?.1:1.2)+(t>150?(answer[j]-.5)*.65:0);
      p[3]=+(sum+p[2]>0);
   })
 }
 fs.mkdirSync('/output/'+id);fs.writeFileSync('/output/'+id+'/solution.txt',answer.map(x=>x?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

