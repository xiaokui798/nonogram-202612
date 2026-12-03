for(let l of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+l+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ')),o=[...Array(w*h)].map(()=>[.5,.5]),c=C.map((r,i)=>{
let d=+(i>=h),L=o.filter((p,u)=>d?u%w==i-h:(u/w|0)==i),D=r.filter(Number).map(k=>[])
return ()=>{
let S=[0],A
for(let p of L)S.push(S.at(-1)+p[d]),p[d+2]=0
D.map((B,k)=>{
B[0]=-1e6
for(let u=1;u<S.length;u++){let a=u-r[k],v=(k?A[a-1]:0)+S[u]-S[a];B[u]=v>B[u-1]?v:B[u-1]}
A=B})
let u=L.length
for(let k=D.length;k--;u--){A=D[k];while(A[u]==A[u-1])u--;for(let n=r[k];n--;)L[--u][d+2]=1}
}})
for(let t=6000;t--;){
if(t==24e2)for(let p of o)p[0]=p[1]=p[2];c.map(g=>g())
if(o.every(p=>p[2]==p[3]))break
for(let p of o){let [x,y,a,b]=p,m=a+b-(x+y)/2;p[0]+=.82*(m-a)+.015*(a-x);p[1]+=.82*(m-b)+.015*(b-y)}
}
let k='/output/'+l
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',o.map((p,i)=>'.#'[p[2]]+((i+1)%w?'':'\n')).join(''))
}