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
  let saved=[],best=Infinity;
  const linesOf=clues.map((r,i)=>Array.from({length:i<h?w:h},(_,j)=>cells[i<h?i*w+j:j*w+i-h]));
  const patterns=clues.map(r=>RegExp('^[0.]*'+r.filter(Boolean).map(n=>'[1.]{'+n+'}').join('[0.]+')+'[0.]*$'));
  function repair(){
    const strings=()=>linesOf.map(line=>line.map(p=>p[3]).join(''));
    const bad=strings().map((s,i)=>!patterns[i].test(s));
    for(let gap=0;gap<4;gap++){
      cells.forEach((p,j)=>{p[3]=saved[j];if(bad[Math.floor(j/w)]||bad[h+j%w]||Math.abs(p[0]+p[1])<gap)p[3]='.'});
      let count=0;
      function visit(){
        if(++count>350)return false;
        let choice;
        for(let i=0;i<linesOf.length;i++){
          const line=linesOf[i],s=line.map(p=>p[3]).join('');
          if(s.split('.').length<16 && !patterns[i].test(s))return false;
          if(!s.includes('.'))continue;
          if(!choice||s.split('.').length<choice[0])choice=[s.split('.').length,line[s.indexOf('.')]];
        }
        if(!choice)return true;
        const p=choice[1];
        for(const x of [+(p[0]+p[1]>0),+(p[0]+p[1]<=0)]){
          p[3]=x;if(visit())return true;
        }
        p[3]='.';return false
      }
      if(visit()){saved=cells.map(p=>p[3]);return true}
    }
    return false
  }
  outer:for(let epoch=0;epoch<5;epoch++){
    for(let j=0;j<cells.length;j++)Object.assign(cells[j],[0,0,noise()*.22+(epoch?(saved[j]-.5)*.65:0),0]);
    for(let t=0;t<190;t++){
      const err=lines.reduce((n,f)=>n+f(Math.min(t*.0011,.19)),0);
      if(err<best){best=err;saved=cells.map(p=>p[3])}
      if(!err)break outer;
      for(const p of cells)p[3]=+(p[0]+p[1]+p[2]>0);
    }
    cells.forEach((p,j)=>p[3]=saved[j]);
    if(best<20 && repair())break;
  }
  fs.mkdirSync('/output/'+id);
  fs.writeFileSync('/output/'+id+'/solution.txt',saved.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'));
}
