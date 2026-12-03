for(let id of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+id+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ').map(Number)),P=Array.from({length:w*h},()=>[.5,.5]),F=C.map((r,i)=>{
let d=+(i>=h),L=P.filter((p,j)=>d?j%w==i-h:(j/w|0)==i),D=r.filter(Number).map(k=>[])
return ()=>{
let S=[0],A
for(let p of L)S.push(S.at(-1)+p[d]),p[d+2]=0
D.map((B,k)=>{
B[0]=-1e20
for(let j=1;j<S.length;j++){let a=j-r[k];B[j]=Math.max(B[j-1],(A?A[a-1]??-1e20:a<0?-1e20:0)+S[j]-(S[a]||0))}
A=B})
let j=L.length
for(let k=D.length;k--;j--){A=D[k];while(A[j]==A[j-1])j--;for(let n=r[k];n--;)L[--j][d+2]=1}
}})
for(let t=0;t<6000;t++){
if(!(t%1500))P.forEach((p,i)=>p[0]=p[1]=(p[2]??.5)+.33*Math.sin(i*19+t))
F.map(g=>g())
if(P.every(p=>p[2]==p[3]))break
for(let p of P){let [x,y,a,b]=p,m=a+b-(x+y)/2;p[0]+=.82*(m-a)+.015*(a-x);p[1]+=.82*(m-b)+.015*(b-y)}
}
let k='/output/'+id
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map(p=>p[2]?'#':'.').join('').match(RegExp('.{'+w+'}','g')).join('\n'))
}