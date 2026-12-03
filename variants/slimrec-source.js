for(let id of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+id+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ').map(Number)),P=[...Array(w*h)].map(()=>[.5,.5]),F=C.map((r,i)=>{
let d=+(i>=h),L=P.filter((p,j)=>d?j%w==i-h:(j/w|0)==i);r=r.filter(Number)
let T=L.slice(r.reduce((n,k)=>n+k+1,-2))
return ()=>{
let S=[0],e=-1,A,j=L.length
for(let p of L)S.push(S.at(-1)+p[d]),p[2+d]=0
let D=r.map(k=>{e+=k+1;let u=-1e9;return A=T.map((_,t)=>u=Math.max(u,(A?.[t]||0)+S[e+t]-S[e+t-k]))})
let t=T.length-1
for(let k=r.length;k--;j--){A=D[k];while(A[t]==A[t-1])t--,j--;for(let a=r[k];a--;)L[--j][2+d]=1}
}})
for(let t=0;t<9000;t++){let q=t/2250|0;if(q&&!(t%2250))P.forEach((p,i)=>p[0]=p[1]=.5+.4*Math.sin(i*73+q));F.map(g=>g());if(P.every(p=>p[2]==p[3]))break
for(let p of P){let [x,y,a,b]=p,m=a+b-(x+y)/2,c=.015/(1+q);p[0]+=.82*(m-a)+c*(a-x);p[1]+=.82*(m-b)+c*(b-y)}}
let k='/output/'+id;f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map((p,i)=>'.#'[p[2]]+((i+1)%w?'':'\n')).join(''))}