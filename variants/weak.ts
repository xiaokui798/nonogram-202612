import fs from 'fs';
for(const d of fs.readdirSync('/input')){
  const [[w,h],...runs]=fs.readFileSync('/input/'+d+'/puzzle.txt','utf8').trim().split('\n').map(x=>x.split(' ').map(Number));
  let seed=19,board=Array.from({length:w*h},()=>[0,0,0,0]),best=Infinity,answer;
  function pass(v,r){
    const p=[1],a=[v.map(()=>1).concat(1)];
    for(const x of v)p.push(p.at(-1)*x);
    for(const k of r){
      const z=[0],prev=a.at(-1);
      for(let j=1;j<=v.length;j++)z[j]=z[j-1]+(j<k?0:(prev[j-k-1]??prev[0])*p[j]/p[j-k]);
      a.push(z);
    }
    return a
  }
  const lines=runs.map((r,i)=>{
    r=r.filter(Boolean);
    const axis=+(i>=h), line=Array.from({length:axis?h:w},(_,j)=>board[axis?j*w+i-h:i*w+j]);
    return rate=>{
      let odds=line.map(p=>Math.exp(Math.max(-6,Math.min(6,p[1-axis]+rate*(p[0]+p[1])+p[2])))), left=pass(odds,r),right=pass(odds.toReversed(),r.toReversed()).reverse();
      let pattern='';
      line.forEach((p,j)=>{
        let white=left.reduce((s,a,k)=>s+a[j]*right[k][line.length-j-1],0),total=left.at(-1).at(-1);
        p[axis]=.52*p[axis]+.48*Math.max(-12,Math.min(12,Math.log(Math.max(1e-20,total/white-1)/odds[j])));
        pattern+=p[3]
      });
      return (pattern.match(/1+/g)||[]).map(s=>s.length).join()!=r.join()
    }
  });
  for(let epoch=0;epoch<8&&best;epoch++){
    for(let j=0;j<board.length;j++){
      let p=board[j];p[0]=p[1]=0;p[2]=Math.sin(++seed*457)*.1+(epoch?(answer[j]-.5)*.65:0)
    }
    for(let t=0;t<180&&best;t++){
      let err=lines.reduce((n,f)=>n+f(Math.min(.19,t*.0011)),0);
      if(err<best){best=err;answer=board.map(p=>p[3])}
      for(const p of board)p[3]=+(p[0]+p[1]+p[2]>0);
      if(t>32&&t%12===0){
        const undecided=board.filter(p=>Math.abs(p[2])<3).sort((a,b)=>Math.abs(a[0]+a[1])-Math.abs(b[0]+b[1]));
        for(const p of undecided.slice(0,Math.ceil(undecided.length*.002)))p[2]=p[3]?5:-5;
      }
    }
  }
  fs.mkdirSync('/output/'+d);
  fs.writeFileSync('/output/'+d+'/solution.txt',answer.map(x=>x?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

