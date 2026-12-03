for(let id of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+id+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ')),P=[...Array(w*h)].map(()=>[.5,.5]),F=C.map((r,i)=>{
let d=+(i>=h),L=P.filter((p,j)=>d?j%w==i-h:(j/w|0)==i),S=[...('0'+r.map(k=>'1'.repeat(k)).join('0')+'0')].map(Number),n=S.length,A=S.slice(),T=L.map(()=>new Uint8Array(n))
return ()=>{
A.fill(-1e6);A[0]=0
L.forEach((p,k)=>{for(let j=n;j--;){let v=A[j-1]??-1e6;if(T[k][j]=+(S[j]||v>A[j]))A[j]=v+S[j]*p[d]}})
let j=n-1;j-=+(A[j-1]>A[j])
for(let k=L.length;k--;)L[k][d+2]=S[j],j-=T[k][j]
}})
for(let t=3600;t--;){F.map(g=>g());if(P.every(p=>p[2]==p[3]))break
for(let p of P){let [x,y,a,b]=p,m=a+b-(x+y)/2;p[0]+=.82*(m-a)+.015*(a-x);p[1]+=.82*(m-b)+.015*(b-y)}}
let k='/output/'+id;f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map((p,i)=>'.#'[p[2]]+((i+1)%w?'':'\n')).join(''))}