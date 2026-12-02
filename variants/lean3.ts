import fs from 'fs';
for(const id of fs.readdirSync('/input')){
  const [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(x=>x.split(' ').map(Number)), board=Array.from({length:w*h},()=>[0,0,0,0]);
  let seed=8, status, step=0;
  const random=()=>Math.sin(++seed*73)*.499+.5;
  const cap=(x,n)=>Math.max(-n,Math.min(x,n));
  function pass(pattern,weights){
    let z=[1];
    return weights.map(x=>z=pattern.map((v,i)=>(z[i-1]||0)*(v?x:1)+(v?0:z[i]||0)))
  }
  const rows=clues.map((r,i)=>{
    const a=+(i>=h), line=Array.from({length:a?h:w},(_,j)=>board[a?j*w+i-h:i*w+j]),pat=[...('0'+r.map(k=>'1'.repeat(k)).join('0')+'0')].map(Number);
    return fix=>{
      const wrong=String((line.map(p=>p[3]).join('').match(/1+/g)||[]).map(s=>s.length))!=String(r.filter(Boolean));
      if(!wrong&&fix)return 0;
      const v=line.map(p=>Math.exp(fix?(p[3]-.5)*12:cap(p[1-a]+Math.min(.18,step%200*.0013)*(p[0]+p[1])+p[2],6))),f=pass(pat,v);
      if(fix){
        let k=pat.length-1;
        for(let j=line.length;j--;){
          const row=f[j];
          if(pat[k]||random()*(row[k]+row[k-1])<row[k-1])k--;
          line[j][3]=pat[k];
        }
      }else{
        const b=pass(pat.toReversed(),v.toReversed()).reverse();
        line.forEach((p,j)=>{
          let z=[0,0];pat.forEach((v,k)=>z[v]+=f[j][k]*b[j][pat.length-1-k]);
          p[a]+=.5*(cap(Math.log(z[1]/z[0]/v[j]**2),12)-p[a]);
        });
      }
      return +wrong
    }
  });
  do{
    let t=step%200,fix=t>115;
    if(!t)board.forEach(p=>{p[0]=p[1]=0;p[2]=random()*.3-.15+(step?(p[3]-.5)*.8:0)});
    status=rows.reduce((s,f)=>s+f(fix),0);
    if(!fix&&status)board.forEach(p=>p[3]=+(p[0]+p[1]+p[2]>0));
  }while(++step<1200&&status);
  fs.mkdirSync('/output/'+id);
  fs.writeFileSync('/output/'+id+'/solution.txt',board.map(p=>p[3]?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

