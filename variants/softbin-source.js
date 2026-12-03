with(Math)for(let id of f.readdirSync('/input')){
let [[w,h],...C]=String(f.readFileSync('/input/'+id+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ').map(Number)),P=Array.from({length:w*h},()=>[]),best=1/0
let F=C.map((r,i)=>{
let d=+(i>=h),L=Array.from({length:d?h:w},(_,j)=>P[d?j*w+i-h:i*w+j]),D=r.filter(Boolean).map(k=>[])
return ()=>{
let S=[0],A
for(let p of L)S.push(S.at(-1)+p[d]),p[d+2]=0
D.forEach((B,k)=>{
B[0]=-1e20
for(let j=1;j<S.length;j++){let a=j-r[k];B[j]=max(B[j-1],(A?A[a-1]??-1e20:a<0?-1e20:0)+S[j]-(S[a]||0))}
A=B})
let j=L.length
for(let k=D.length;k--;j--){A=D[k];while(j&&A[j]==A[j-1])j--;for(let n=r[k];n--;)L[--j][d+2]=1}
}})
for(let t=0;t<4500;t++){
if(!(t%900))P.forEach((p,i)=>p[0]=p[1]=(t?p[4]-.5:0)+sin(19*(i+1)+t)*.33)
F.forEach(g=>g())
let e=0
for(let p of P){let [x,y,a,b]=p,m=a+b-.5-(x+y)/2;e+=a!=b;p[0]+=.82*(m-a)+.015*(a-.5-x);p[1]+=.82*(m-b)+.015*(b-.5-y)}
if(e<best){best=e;for(let p of P)p[4]=p[2]}
if(!e)break
}
let path='/output/'+id
f.mkdirSync(path);f.writeFileSync(path+'/solution.txt',P.map(p=>p[4]?'#':'.').join('').match(RegExp('.{'+w+'}','g')).join('\n'))
}
