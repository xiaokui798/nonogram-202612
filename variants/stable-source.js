for(let c of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+c+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ')),u=[...Array(w*h)].map(()=>[.5,.5]),l=C.map((r,i)=>{
let d=+(i>=h),o=u.filter((p,j)=>d?j%w==i-h:(j/w|0)==i),D=r.filter(Number).map(k=>[]);return ()=>{
let S=[0],A
for(let p of o)S.push(S.at(-1)+p[d]),p[d+2]=0

D.map((B,k)=>{;B[0]=-1e6
for(let j=1;j<S.length;j++){let a=j-r[k];B[j]=Math.max(B[j-1],(A?A[a-1]??-1e6:a<0?-1e6:0)+S[j]-(S[a]||0))}
A=B})
let j=o.length;for(let k=D.length;k--;j--){A=D[k];while(A[j]==A[j-1])j--;for(let n=r[k];n--;)o[--j][d+2]=1}
}})
for(let t=6000;t--;){

l.map(g=>g())
if(u.every(p=>p[2]==p[3]))break
for(let p of u){let [x,y,a,b]=p,m=a+b-(x+y)/2;p[0]+=.82*(m-a)+.015*(a-x);p[1]+=.82*(m-b)+.015*(b-y)}
}
let k='/output/'+c
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',u.map((p,i)=>'.#'[p[2]]+((i+1)%w?'':'\n')).join(''))
}