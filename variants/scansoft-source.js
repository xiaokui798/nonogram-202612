for(let i of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+i+'/puzzle.txt')).trim().split('\n').map(x=>x.split(' ')),s=[...Array(w*h)].map(()=>[.5,.5]),F=C.map((r,i)=>{
let d=+(i>=h),l=s.filter((p,j)=>d?j%w==i-h:~~(j/w)==i),D=r.filter(Number).map(()=>[])
return ()=>{
let S=[0],j=l.length,A
for(let p of l)S.push(S.at(-1)+p[d]),p[2+d]=0
D.map((B,k)=>{let m=-1/0;for(let n=0;n<=j;n++){let t=n-r[k],v=(k?A[t-1]:0)+S[n]-S[t];B[n]=m=v>m?v:m}A=B})
for(let k=D.length;k--;j--){A=D[k];while(A[j]==A[j-1])j--;for(let n=r[k];n--;)l[--j][2+d]=1}
}})
for(let t=5000;t--;){
F.map(g=>g());if(s.every(p=>p[2]==p[3]))break
for(let p of s){let [x,y,a,b]=p,m=(x+y)/2;p[0]+=.82*(b-m)+.015*(a-x);p[1]+=.82*(a-m)+.015*(b-y)}}
let k='/output/'+i;f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',s.map((p,j)=>'.#'[p[2]]+((j+1)%w?'':'\n')).join(''))}