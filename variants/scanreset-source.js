for(let i of f.readdirSync('/input')){
let [[w,h],...C]=(''+f.readFileSync('/input/'+i+'/puzzle.txt')).trim().split('\n').map(l=>l.split` `),R=[...Array(w*h)].map(()=>[.5,.5]),u=C.map((r,i)=>{
let d=+(i>=h),o=R.filter((p,j)=>d?j%w==i-h:~~(j/w)==i),D=r.filter(Number).map(()=>[])
return()=>{
let S=[0],j=o.length,A
for(let p of o)S.push(S.at(-1)+p[d]),p[2+d]=0
D.map((B,k)=>{let m=-1e6;for(let n=0;n<=j;n++){let t=n-r[k],v=(k?A[t-1]:0)+S[n]-S[t];B[n]=m=v>m?v:m}A=B})
for(let k=D.length;k--;j--){A=D[k];while(A[j]==A[j-1])j--;for(let n=r[k];n--;)o[--j][2+d]=1}
}})
for(let t=5000;t--;){
if(t==1900)for(let p of R)p[0]=p[1]=p[2];u.map(g=>g());if(R.every(p=>p[2]==p[3]))break
for(let p of R){let [l,y,a,b]=p,m=a+b-(l+y)/2;p[0]+=.82*(m-a)+.015*(a-l);p[1]+=.82*(m-b)+.015*(b-y)}}
let k='/output/'+i;f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',R.map((p,j)=>'.#'[p[2]]+((j+1)%w?'':'\n')).join(''))}