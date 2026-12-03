for(let i of f.readdirSync('/input')){
let [[w,h],...R]=(''+f.readFileSync('/input/'+i+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ').map(Number)),P=[...Array(w*h)].map(()=>[0,0]),z=7,F=R.map((r,k)=>{
let d=+(k>=h),L=P.filter((_,j)=>d?j%w==k-h:(j/w|0)==k),n=0,B=r.filter(Number).map(a=>{let j=n;n+=a+1;while(j<n-1)L[j++][d]=1;return n-a-1})
return t=>{if(!B.length)return;let b=++z%B.length,x=B[b],a=r[b],s=z*16807%2147483647;z=s;let v=s%2?1:-1,y=x+v,j=v>0?x:x+a-1,k=v>0?x+a:y
if(y>=0&&y+a<=L.length&&!L[k][d]&&!(L[k+v]?.[d])&&(L[k][1-d]>=L[j][1-d]||s%1500<t)){L[k][d]=1;L[j][d]=0;B[b]=y}}
})
for(let t=0;t<220000;t++){F.forEach(g=>g(1+(t%5000<500)*30));if(!(t%100)&&P.every(p=>p[0]==p[1]))break}
let k='/output/'+i;f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',P.map((p,j)=>'.#'[p[0]]+((j+1)%w?'':'\n')).join(''))}