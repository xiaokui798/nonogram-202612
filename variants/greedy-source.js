for(let l of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+l+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ')),o=[...Array(w*h)].map(()=>[.5,.5]),c=C.map((r,i)=>{
let d=+(i>=h),L=o.filter((p,j)=>d?j%w==i-h:(j/w|0)==i),D=r.filter(Number).map(k=>[]),Z=[0,...L.map(()=>0),0]
return ()=>{
let S=[0],A=Z
for(let p of L)S.push(S.at(-1)+p[d]),p[d+2]=0
D.map((B,k)=>{
B[0]=B[1]=-1e6
for(let j=1;j<S.length;j++){let a=j-r[k],v=A[a]+S[j]-S[a];B[j+1]=v>B[j]?v:B[j]}
A=B})
let j=L.length
for(let k=D.length;k--;j--){A=D[k];while(A[j+1]==A[j])j--;for(let n=r[k];n--;)L[--j][d+2]=1}
}})
for(let t=6000;t--;){

c.map(g=>g())
if(o.every(p=>p[2]==p[3]))break
for(let p of o){let [x,y,a,b]=p,m=(x+y)/2;p[0]+=.85*(b-m)+.015*(a-x);p[1]+=.85*(a-m)+.015*(b-y)+.22*(x-p[0])}
}
let k='/output/'+l
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',o.map((p,i)=>'.#'[p[2]]+((i+1)%w?'':'\n')).join(''))
}