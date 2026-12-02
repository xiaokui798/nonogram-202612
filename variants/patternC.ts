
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
import fs from 'fs';
for(const id of fs.readdirSync('/input')){
  const [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(s=>s.trim().split(' ').map(Number));
  let seed=1;
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/2**32-.5;
  const cells=Array.from({length:w*h},()=>[0,0,0,0]);
  const lines=clues.map((runs,i)=>{
    const axis=+(i>=h), list=Array.from({length:axis?h:w},(_,j)=>cells[axis?j*w+i-h:i*w+j]);
    const pattern=runs.map(k=>'1'.repeat(k)).join('0');
    const white=Array.from({length:pattern.length+1},(_,s)=>pattern[s]==='0'?s+1:!s||s===pattern.length||pattern[s-1]==='0'?s:-1);
    const black=white.map((v,s)=>pattern[s]==='1'?s+1:-1);
    const fresh=()=>new Float64Array(white.length);
    const table=Array.from({length:list.length+1},fresh), weights=list.map(()=>0);
    return (strength)=>{
      table[0][0]=1;
      for(let j=0;j<list.length;j++){
        const p=list[j],a=table[j],b=table[j+1];b.fill(0);
        const z=weights[j]=Math.exp(Math.max(-7,Math.min(7,p[1-axis]+strength*(p[0]+p[1])+p[2])));
        for(let s=0;s<a.length;s++){b[white[s]]+=a[s];b[black[s]]+=a[s]*z}
      }
      let back=fresh(),prev=fresh();back[pattern.length]=1;
      for(let j=list.length;j--;){
        let sum0=0,sum1=0;
        const p=list[j],a=table[j];
        for(let s=0;s<a.length;s++){
          const x=back[white[s]]||0,y=back[black[s]]||0;
          sum0+=x*a[s];sum1+=y*a[s];prev[s]=x+y*weights[j];
        }
        p[axis]+=.5*(Math.max(-12,Math.min(12,Math.log(sum1/sum0)))-p[axis]);
        [back,prev]=[prev,back];
      }
      return +(list.map(p=>p[3]).join('').split(/0+/).filter(Boolean).map(s=>s.length).join()!==runs.filter(Boolean).join());
    };
  });
  let best=Infinity,saved=[];
  outer:for(let epoch=0;epoch<8;epoch++){
    for(let j=0;j<cells.length;j++)cells[j]=Object.assign(cells[j],[0,0,noise()*.35+(epoch?(saved[j]-.5)*.7:0),0]);
    for(let t=0;t<170;t++){
      const err=lines.reduce((n,f)=>n+f(Math.min(t*.0012,.2)),0);
      if(err<best){best=err;saved=cells.map(p=>p[3])}
      if(!err)break outer;
      for(const p of cells)p[3]=+(p[0]+p[1]+p[2]>0);
    }
  }
  if(best)saved=patch(w,h,clues,saved)??saved;
  fs.mkdirSync('/output/'+id);
  fs.writeFileSync('/output/'+id+'/solution.txt',saved.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'));
}
