for(let id of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+id+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ').map(Number)),P=[...Array(w*h)].map(()=>[.5,.5]),F=C.map((r,i)=>{
let d=+(i>=h),L=P.filter((p,j)=>d?j%w==i-h:(j/w|0)==i),n=L.length,H=n+1,D=r.filter(Number).map(k=>(H-=k+1,[]))
return ()=>{
let S=[0],e=-1,A
for(let p of L)S.push(S.at(-1)+p[d]),p[2+d]=0
D.map((B,k)=>{let a=r[k],u=-1e9;e+=a+1;for(let t=0;t<=H;t++){let v=(A?A[t]:0)+S[e+t]-S[e+t-a];B[t]=u=v>u?v:u}A=B})
let j=n,t=H
for(let k=D.length;k--;j--){A=D[k];while(A[t]==A[t-1])t--,j--;for(let a=r[k];a--;)L[--j][2+d]=1}
}})
for(let t=0;t<12000;t++){let epoch=t/3000|0;if(t&&!(t%3000))P.forEach((p,i)=>p[0]=p[1]=.5+.4*Math.sin(i*73+epoch));F.map(g=>g());if(P.every(p=>p[2]==p[3]))break
for(let p of P){let [x,y,a,b]=p,m=a+b-(x+y)/2,c=.015+.009*epoch;p[0]+=.82*(m-a)+c*(a-x);p[1]+=.82*(m-b)+c*(b-y)}}
let k='/output/'+id
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map((p,i)=>'.#'[p[2]]+((i+1)%w?'':'\n')).join(''))}