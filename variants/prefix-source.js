for(let i of f.readdirSync('/input')){
let [[w,h],...r]=(''+f.readFileSync('/input/'+i+'/puzzle.txt')).trim().split('\n').map(s=>s.split(' ').map(Number)),a=r.map(v=>'0'+v.filter(Number).map(n=>'1'.repeat(n)).join('0')+'0'),g=[],n=3e6;
function D(j){if(j==w*h)return 1;if(--n<0)return;let x=j%w,y=j/w|0,k=h+x,s=a[y],t=a[k];for(let b of '01'){let F=v=>v[1]==b?v.slice(1):v[0]==b&&b==0?v:'';let u=F(s),v=F(t);if(u&&v&&u.length<=w-x+1&&v.length<=h-y+1){a[y]=u;a[k]=v;g[j]='.#'[b];if(D(j+1))return 1}}a[y]=s;a[k]=t}
D(0);let k='/output/'+i;f.mkdirSync(k);f.writeFileSync(k+'/solution.txt',Array.from({length:w*h},(_,j)=>(g[j]||'.')+((j+1)%w?'':'\n')).join(''))}
