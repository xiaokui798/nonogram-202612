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
 let flags=[],state, lines=clues.map((r,i)=>{
  r=r.filter(Boolean);
  let axis=+(i>=h),line=Array.from({length:axis?h:w},(_,j)=>board[axis?j*w+i-h:i*w+j]);
  return rate=>{
   let v=line.map(p=>Math.exp(Math.min(8,Math.max(-8,p[1-axis]+rate*(p[0]+p[1])+p[2])))), f=pass(v,r),b=pass(v.reverse(),r.slice().reverse()).reverse();
   let string='';
   line.forEach((p,j)=>{
    let white=f.reduce((sum,a,k)=>sum+a[j]*b[k][line.length-1-j],0),odds=f.at(-1).at(-1)/white-1;
    p[axis]+=.5*(Math.log(Math.max(.00001,Math.min(100000,odds/v[line.length-1-j])))-p[axis]);
    string+=p[3];
   });
   return (string.match(/1+/g)||[]).map(x=>x.length).join()!=r.join()
  }
 });
 let best=Infinity;
 const linesOf=clues.map((r,i)=>Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h));
 const checks=clues.map(r=>new RegExp('^[0.]*'+r.filter(Boolean).map(k=>'[1.]{'+k+'}').join('[0.]+')+'[0.]*$'));
 function mend(){
   const near=(a,i,k)=>!a.some(Boolean)||a.slice(Math.max(0,i-k),i+k+1).some(Boolean);
   for(const radius of [2,4,7,12]){
     const g=state.map((v,p)=>near(flags.slice(0,h),Math.floor(p/w),radius)&&near(flags.slice(h),p%w,radius)?'.':v);
     let left=6000;
     function visit(p){
       while(p<g.length&&g[p]!=='.')p++;
       if(p===g.length)return true;
       if(--left<0)return false;
       for(const v of [state[p],1-state[p]]){
         g[p]=v;
         if([Math.floor(p/w),h+p%w].every(i=>checks[i].test(linesOf[i].map(j=>g[j]).join('')))&&visit(p+1))return true;
       }
       g[p]='.';return false
     }
     if(visit(0)&&linesOf.every((line,i)=>checks[i].test(line.map(j=>g[j]).join('')))){state=g;return true}
   }
 }
 for(let t=0;best&&t<1440;t++){
  if(!(t%144))board.forEach((p,i)=>{
    const radius=[3,6,10][Math.floor(t/144)%3],y=Math.floor(i/w),x=i%w;
    const near=(l,j)=>!l.some(Boolean)||l.slice(Math.max(0,j-radius),j+radius+1).some(Boolean);
    const local=near(flags.slice(0,h),y)&&near(flags.slice(h),x);
    p[0]=p[1]=0;p[2]=Math.sin(++seed*457)*.15+(state?(state[i]-.5)*(best<9&&!local?20:.65):0)
   });
  let e=lines.map(line=>line(Math.min(.19,t%144*.0013))),errors=e.filter(Boolean).length;
  if(errors<best){best=errors;state=board.map(p=>p[3]);flags=e;if(best&&best<=4&&mend())break}
  board.forEach(p=>p[3]=+(p[0]+p[1]+p[2]>0))
 }
 fs.mkdirSync('/output/'+id);
 fs.writeFileSync('/output/'+id+'/solution.txt',state.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}
