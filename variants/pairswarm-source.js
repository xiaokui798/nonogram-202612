for(let l of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+l+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ').map(Number)),J=[...Array(w*h)].map(()=>[.5,.5]),K=C.map((r,i)=>{
let d=+(i>=h),o=J.filter((p,j)=>d?j%w==i-h:(j/w|0)==i),n=o.length,H=n+1,D=r.filter(Number).map(k=>(H-=k+1,[k,[]]))
return()=>{
let G=[0],e=-1,A
for(let p of o)G.push(G.at(-1)+p[d]),p[2+d]=0
for(let [a,B] of D){let u=-1e9;e+=a+1;for(let t=0;t<=H;t++){let v=(A?A[t]:0)+G[e+t]-G[e+t-a];B[t]=u=v>u?v:u}A=B}
let j=n,t=H
for(let k=D.length;k--;j--){let [a,A]=D[k];while(A[t]==A[t-1])t--,j--;while(a--)o[--j][2+d]=1}
}})
I:for(let q=0;q<5;q++){if(q)J.forEach((p,i)=>p[0]=p[1]=(q==4?p[2]:.5)+.4*Math.sin(i*73+q));for(let t=2700;t--;){K.map(g=>g());if(J.every(p=>p[2]==p[3]))break I
for(let p of J){let [x,y,a,b]=p,m=a+b-(x+y)/2,c=.015/(q+1);p[0]+=.82*(m-a)+c*(a-x);p[1]+=.82*(m-b)+c*(b-y)}}}
let k='/output/'+l
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',J.map((p,i)=>'.#'[p[2]]+((i+1)%w?'':'\n')).join(''))}