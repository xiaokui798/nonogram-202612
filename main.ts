const f=require('fs')
for(let id of f.readdirSync('/input')){
let [[w,h],...C]=f.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(s=>s.split(' ').map(Number)),N=w*h,A=Array.from({length:N},()=>[0,0]),B=A.map(p=>p.slice()),G=[],best=N
for(let t=0;t<4500;t++){
if(!(t%900))A.forEach((p,i)=>p.fill((t?G[i]-.5:0)+Math.sin(19*(i+1)+t)*.33))
C.forEach((r,i)=>{
let d=+(i>=h),L=Array.from({length:d?h:w},(_,j)=>d?j*w+i-h:i*w+j),s=[0],v=L.map(j=>0),D=[]
for(let j of L)s.push(s.at(-1)+A[j][d])
for(let k of r.filter(Boolean)){
let z=[-Infinity],prev=D.at(-1)
for(let j=1;j<s.length;j++){
let a=j-k
z[j]=Math.max(z[j-1],a<0?-Infinity:(prev?prev[a-1]??-Infinity:0)+s[j]-s[a])
}
D.push(z)
}
let j=L.length
for(let k=D.length;k--;j--){
let z=D[k]
while(j&&z[j]==z[j-1])j--
for(let a=r[k];a--;)v[--j]=1
}
L.forEach((p,j)=>B[p][d]=v[j])
})
let e=0
A.forEach((p,i)=>{let [a,b]=B[i],m=a+b-1-(p[0]+p[1])/2
e+=a!=b
p.forEach((x,k)=>{let y=B[i][k]-.5;p[k]=x+.82*(m-y)+.015*(y-x)})})
if(e<best||!G.length){best=e;G=B.map(p=>p[0])}
if(!e)break
}
let path='/output/'+id
f.mkdirSync(path)
f.writeFileSync(path+'/solution.txt',G.map(v=>v?'#':'.').join('').match(RegExp('.{'+w+'}','g')).join('\n'))
}
