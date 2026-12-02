
function patch(w,h,clues,saved) {
 const n=w*h,lines=clues.map((r,i)=>Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h));
 const re=clues.map(r=>RegExp('^[0.]*'+r.filter(Boolean).map(k=>'[1.]{'+k+'}').join('[0.]+')+'[0.]*$'));
 const bad=lines.map((l,i)=>!re[i].test(l.map(j=>saved[j]).join('')));
 for(const gap of [0,1,3,6]){
  const near=(a,i)=>a.slice(Math.max(0,i-gap),i+gap+1).some(Boolean);
  const g=Array.from(saved,(v,j)=>near(bad.slice(0,h),Math.floor(j/w))||near(bad.slice(h),j%w)?'.':v);
  let count=0;
  function search(g){
   if(++count>90)return;
   let changed;
   do{
    changed=false;
    for(let i=0;i<lines.length;i++){
     const l=lines[i], bits=l.map(j=>g[j]);
     if(bits.filter(x=>x==='.').length>15)continue;
     const ok=()=>re[i].test(bits.join(''));
     if(!ok())return;
     for(let j=0;j<l.length;j++)if(bits[j]==='.'){
       bits[j]=0;const a=ok();bits[j]=1;const b=ok();
       if(!a||!b){g[l[j]]=bits[j]=+b;changed=true}
       else bits[j]='.';
     }
    }
   }while(changed);
   const p=g.indexOf('.');if(p<0)return g;
   for(const x of [saved[p],1-saved[p]]){const t=g.slice();t[p]=x;const v=search(t);if(v)return v}
  }
  const v=search(g);if(v)return v;
 }
}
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
 let state, lines=clues.map((r,i)=>{
  r=r.filter(Boolean);
  let axis=+(i>=h),line=Array.from({length:axis?h:w},(_,j)=>board[axis?j*w+i-h:i*w+j]);
  return rate=>{
   let v=line.map(p=>Math.exp(Math.min(7,Math.max(-7,p[1-axis]+rate*(p[0]+p[1])+p[2])))), f=pass(v,r),b=pass(v.reverse(),r.slice().reverse()).reverse();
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
 for(let t=0;best&&t<650;t++){
  if(!(t%160))board.forEach((p,i)=>{p[0]=p[1]=0;p[2]=Math.sin(++seed*457)*.2+(state?(state[i]-.5)*.7:0)});
  let errors=lines.reduce((n,line)=>n+line(Math.min(.24,t%160*.002)),0);
  if(errors<best){best=errors;state=board.map(p=>p[3])}
  board.forEach(p=>p[3]=+(p[0]+p[1]+p[2]>0))
 }
 if(best)state=patch(w,h,clues,state)??state;
 fs.mkdirSync('/output/'+id);
 fs.writeFileSync('/output/'+id+'/solution.txt',state.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}
