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

F.map(g=>g())
if(P.every(p=>p[2]==p[3]))break
for(let p of P){let m=p[2]+p[3]-(p[0]+p[1])/2;for(let d of [0,1])p[d]+=.82*(m-p[d+2])+.015*(p[d+2]-p[d])}
}
let k='/output/'+id
f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map(p=>p[2]?'#':'.').join('').match(RegExp('.{'+w+'}','g')).join('\n'))
}