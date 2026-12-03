for(let i of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+i+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ')),P=Array.from({length:w*h},()=>[.5]),F=C.map((r,k)=>{let d=+(k>=h),L=P.filter((p,j)=>d?j%w==k-h:(j/w|0)==k),D=r.filter(Number).map(()=>[])
return ()=>{let S=[0],A=[],j=L.length
for(let p of L)S.push(S.at(-1)+(d?2*p[1]-p[0]:p[0])),p[1+d]=0
D.map((B,k)=>{let m=-1e8;for(let j=0;j<S.length;j++){let t=j-r[k],v=(k?A[t-1]:0)+S[j]-S[t];B[j]=m=v>m?v:m}A=B})
for(let k=D.length;k--;j--){while(D[k][j]==D[k][j-1])j--;for(let n=r[k];n--;)L[--j][1+d]=1}}})
for(let t=6000;t--;){F.map(g=>g());if(P.every(([x,a,b])=>a==b))break;for(let p of P)p[0]+=.75*(p[2]-p[1])+(t%1200<200?.045:.006)*(p[1]-p[0])}
let k='/output/'+i;f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map((p,j)=>'.#'[p[1]]+((j+1)%w?'':'\n')).join(''))}