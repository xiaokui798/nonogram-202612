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
  fs.mkdirSync('/output/'+id);
  fs.writeFileSync('/output/'+id+'/solution.txt',saved.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'));
}
