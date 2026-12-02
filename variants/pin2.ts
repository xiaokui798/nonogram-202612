import fs from 'fs';
for(const id of fs.readdirSync('/input')){
 const [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(s=>s.split(' ').map(Number));
 const board=Array.from({length:w*h},()=>[1,1,1,0]);
 const limit=(x,m)=>Math.max(1/m,Math.min(m,x));
 function pass(values,runs){
  let prefix=[1],all=[values.map(()=>1).concat(1)];
  for(let v of values)prefix.push(prefix.at(-1)*v);
  for(let k of runs){
   let prev=all.at(-1),f=[0];
   for(let j=1;j<=values.length;j++)f[j]=f[j-1]+(j<k?0:prev[Math.max(0,j-k-1)]*(prefix[j]/prefix[j-k]));
   all.push(f)
  }
  return all
 }
 const lists=clues.map((r,i)=>Array.from({length:i<h?w:h},(_,j)=>board[i<h?i*w+j:j*w+i-h]));
 let best=Infinity,saved=[],bad=[],seed=1;
 for(let t=0;best&&t<1200;t++){
  if(t%110===0){
   board.forEach((p,j)=>{p[0]=p[1]=1;p[2]=Math.exp(.3*Math.sin(++seed*79)+(saved.length?(saved[j]-.5)*(bad[Math.floor(j/w)]||bad[h+j%w]?-.6:2):0))});
  }
  const mistakes=lists.map((line,i)=>{
   let axis=+(i>=h),r=clues[i].filter(Boolean),v=line.map(p=>limit(p[1-axis]*(p[0]*p[1])**Math.min(.19,t%110*.0018)*p[2],140));
   let f=pass(v,r),b=pass(v.toReversed(),r.toReversed()).reverse();
   line.forEach((p,j)=>{
    const white=f.reduce((sum,a,k)=>sum+a[j]*b[k][line.length-1-j],0);
    p[axis]=Math.sqrt(p[axis]*limit((f.at(-1).at(-1)/white-1)/v[j],1e5));
   });
   return (line.map(p=>p[3]).join('').match(/1+/g)||[]).map(s=>s.length).join()!=r.join()
  });
  let err=mistakes.filter(Boolean).length;
  if(err<best){best=err;saved=board.map(p=>p[3]);bad=mistakes}
  board.forEach(p=>p[3]=+(p[0]*p[1]*p[2]>1));
 }
 fs.mkdirSync('/output/'+id);
 fs.writeFileSync('/output/'+id+'/solution.txt',saved.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

