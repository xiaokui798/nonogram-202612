for(let id of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+id+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ')),P=Array.from({length:w*h},()=>[.5,.5]),F=C.map((r,i)=>{
let d=+(i>=h),L=P.filter((p,j)=>d?j%w==i-h:(j/w|0)==i),D=r.filter(Number).map(k=>[])
return ()=>{
let S=[0],A=L.map(()=>0);A[-1]=0
for(let p of L)S.push(S.at(-1)+p[d]),p[d+2]=0
D.map((B,k)=>{
B[0]=-1e6
for(let j=1;j<S.length;j++){let a=j-r[k];let v=A[a-1]+S[j]-S[a];B[j]=v>B[j-1]?v:B[j-1]}
A=B})
let j=L.length
for(let k=D.length;k--;j--){A=D[k];while(A[j]==A[j-1])j--;for(let n=r[k];n--;)L[--j][d+2]=1}
}})
for(let t=6000;t--;){

F.map(g=>g())
if(P.every(p=>p[2]==p[3]))break
for(let p of P){let [x,y,a,b]=p,m=a+b-(x+y)/2;p[0]+=.82*(m-a)+.015*(a-x);p[1]+=.82*(m-b)+.015*(b-y)}
}
let k='/output/'+id
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map(p=>p[2]?'#':'.').join('').match(RegExp('.{'+w+'}','g')).join('\n'))
}