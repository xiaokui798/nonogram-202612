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
   let v=line.map(p=>Math.exp(Math.min(5,Math.max(-5,p[1-axis]+rate*(p[0]+p[1])+p[2])))), f=pass(v,r),b=pass(v.reverse(),r.slice().reverse()).reverse();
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
 for(let t=0;best&&t<1600;t++){
  if(!(t%160))board.forEach((p,i)=>{p[0]=p[1]=0;p[2]=Math.sin(++seed*457)*.55+(state?(state[i]-.5)*.3:0)});
  let errors=lines.reduce((n,line)=>n+line(Math.min(.24,t%160*.001)),0);
  if(errors<best){best=errors;state=board.map(p=>p[3])}
  board.forEach(p=>p[3]=+(p[0]+p[1]+p[2]>0))
 }
 fs.mkdirSync('/output/'+id);
 fs.writeFileSync('/output/'+id+'/solution.txt',state.map(v=>v?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

