import fs from 'fs';
for(let id of fs.readdirSync('/input')){
 const [[w,h],...r]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(s=>s.trim().split(' ').map(Number));
 const g=Array(w*h).fill(0),m=g.map(()=>[0,0]),rows=r.map((runs,i)=>{
   const a=+(i>=h),cells=Array.from({length:a?h:w},(_,j)=>a?j*w+i-h:i*w+j),pat=[...('0'+runs.map(k=>'1'.repeat(k)).join('0')+'0')].map(Number);
   return [a,cells,pat]
 });
 const cap=(x,k)=>Math.max(-k,Math.min(k,x));
 function pass(s,values){let row=[1];return values.map(pair=>row=s.map((b,k)=>((row[k-1]||0)+(b?0:row[k]||0))*pair[b]))}
 let best=1e6,saved=g,broken,visits=0;
 function solve(grid,soft){
   if(!soft&&++visits>400)return;
   let bit=grid.slice();
   for(let t=0;t<(soft?320:200);t++){
     const errs=[];let changes=0;
     for(let i=0;i<rows.length;i++){
       const [a,cells,s]=rows[i],v=cells.map(p=>[+(grid[p]!==2),grid[p]===1?0:soft?Math.exp(cap(m[p][1-a]+Math.min(.26,t*.0013)*(m[p][0]+m[p][1]),7)):1]);
       const f=pass(s,v),tail=f.at(-1);
       if(!tail.at(-1)&&!tail.at(-2))return;
       const b=pass(s.toReversed(),v.toReversed()).reverse();
       cells.forEach((p,j)=>{
         if(grid[p])return;
         let z=[0,0];s.forEach((c,k)=>z[c]+=f[j][k]*b[j][s.length-1-k]);
         if(!z[0]||!z[1]){grid[p]=z[0]?1:2;changes++}
         else if(soft)m[p][a]+=.48*(cap(Math.log(z[1]/z[0]/v[j][1]**2),12)-m[p][a]);
       });
       errs[i]=String((cells.map(p=>bit[p]).join('').match(/2+/g)||[]).map(x=>x.length))!=String(r[i].filter(Boolean));
     }
     if(soft){
       const cost=errs.filter(Boolean).length;
       if(!cost)return bit;
       if(cost<best){best=cost;saved=bit.slice();broken=errs}
       bit=grid.map((v,p)=>v||1+(m[p][0]+m[p][1]>0));
     }else if(!changes){
       const p=grid.indexOf(0);if(p<0)return grid;
       for(const v of [saved[p],3-saved[p]]){
         const trial=grid.slice();trial[p]=v;
         const found=solve(trial,false);if(found)return found;
       }
       return
     }
   }
 }
 let result=solve(g.slice(),true);
 for(const k of [0,1,3,6])if(!result){
   visits=0;
   const near=(a,x)=>a.slice(Math.max(0,x-k),x+k+1).some(Boolean);
   result=solve(saved.map((v,p)=>near(broken.slice(0,h),Math.floor(p/w))||near(broken.slice(h),p%w)?0:v),false);
 }
 fs.mkdirSync('/output/'+id);fs.writeFileSync('/output/'+id+'/solution.txt',(result||saved).map(v=>v===2?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

