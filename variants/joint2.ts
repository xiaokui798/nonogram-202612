import fs from 'fs';
for(const id of fs.readdirSync('/input')){
 const [[w,h],...rs]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(x=>x.split(' ').map(Number));
 const n=w*h,zeros=Array(n).fill(0),m=zeros.map(()=>[0,0]);
 const lines=rs.map((r,i)=>[+(i>=h),Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h),[...('0'+r.map(k=>'1'.repeat(k)).join('0')+'0')].map(Number)]);
 const cap=(x,n)=>Math.max(-n,Math.min(n,x));
 const F=(s,v)=>{let a=[1];return v.map(x=>a=s.map((b,k)=>((a[k-1]||0)+(b?0:a[k]||0))*x[b]))};
 let best=Infinity,save=zeros,bad=[],budget=0,seed=1;
 function run(g,soft){
   if(!soft&&++budget>50)return;
   let step=0,changed;
   do{
    changed=0;
    let errors=[];
    const guesses=soft?g.map((v,p)=>v||1+(m[p][0]+m[p][1]>0)):g;
    for(let i=0;i<lines.length;i++){
     const [a,c,s]=lines[i],v=c.map(p=>[+(g[p]!==2),g[p]===1?0:soft?Math.exp(cap(m[p][1-a]+Math.min(.19,step*.0012)*(m[p][0]+m[p][1]),7)):1]);
     const f=F(s,v),b=F(s.toReversed(),v.toReversed()).reverse();
     if(!f.at(-1).slice(-2).some(Boolean))return;
     c.forEach((p,j)=>{
      if(g[p])return;
      const z=[0,0];s.forEach((v,k)=>z[v]+=f[j][k]*b[j][s.length-k-1]);
      if(!soft&&(!z[0]||!z[1])){g[p]=z[0]?1:2;changed++}
      else if(soft)m[p][a]+=.48*(cap(Math.log(z[1]/z[0]/v[j][1]**2),12)-m[p][a])
     });
     if(soft)errors[i]=String((c.map(p=>guesses[p]).join('').match(/2+/g)||[]).map(x=>x.length))!=String(rs[i].filter(Boolean));
    }
    const err=errors.filter(Boolean).length;
    if(soft&&err<best){best=err;save=guesses;bad=errors}
    if(soft&&!err)return guesses;
   }while(soft?++step<160:changed);
   if(soft)return;
   const p=g.indexOf(0);if(p<0)return g;
   for(const x of [save[p],3-save[p]]){let trial=g.slice();trial[p]=x;const f=run(trial,0);if(f)return f}
 }
 let result;
 for(let retry=0;retry<3&&!result;retry++){
  for(let p=0;p<n;p++)m[p]=[0,Math.sin(++seed*371)*.3+(retry?(save[p]-1.5)*.5:0)];
  result=run(zeros.slice(),1);
  for(const radius of [0,1,3,6])if(!result){
   budget=0;
   const near=(l,j)=>l.slice(Math.max(0,j-radius),j+radius+1).some(Boolean);
   result=run(save.map((v,p)=>near(bad.slice(0,h),Math.floor(p/w))||near(bad.slice(h),p%w)?0:v),0)
  }
 }
 fs.mkdirSync('/output/'+id);fs.writeFileSync('/output/'+id+'/solution.txt',(result||save).map(v=>v===2?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'))
}

