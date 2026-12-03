for(let id of f.readdirSync('/input')){
let V=[];let [[w,h],...C]=(''+f.readFileSync('/input/'+id+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ').map(Number)),P=[...Array(w*h)].map(()=>[.5,.5]),F=C.map((r,i)=>{
let d=+(i>=h),L=P.filter((p,j)=>d?j%w==i-h:j/w>>0==i),n=L.length,H=n+1,D=r.filter(Number).map(k=>(H-=k+1,[]))
if(d)V.push(()=>String((L.map(p=>p[2]).join('').match(/1+/g)||[]).map(a=>a.length))==r.filter(Number).join());return ()=>{
let S=[0],e=-1
for(let p of L)S.push(S.at(-1)+p[d]),p[d+2]=0
D.map((B,k)=>{
e+=1+r[k]
for(let t=0;t<=H;t++){let j=e+t,v=(k?D[k-1][t]:0)+S[j]-S[j-r[k]];B[t]=t&&B[t-1]>=v?B[t-1]:v}
})
let j=n,t=H
for(let k=D.length;k--;j--){let B=D[k];while(t&&B[t]==B[t-1])t--,j--;for(let a=r[k];a--;)L[--j][d+2]=1}
}})
for(let t=4500;t--;){
F.map(g=>g())
if(P.every(p=>p[2]==p[3])||!(t%40)&&V.every(g=>g()))break
for(let p of P){let [x,y,a,b]=p,m=a+b-(x+y)/2;p[0]+=.82*(m-a)+.015*(a-x);p[1]+=.82*(m-b)+.015*(b-y)}
}
let k='/output/'+id
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map((p,i)=>'.#'[p[2]]+((i+1)%w?'':'\n')).join(''))
}