import fs from 'fs';
for(const id of fs.readdirSync('/input')){
 const [[w,h],...runs]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split('\n').map(x=>x.split(' ').map(Number));
 const lines=runs.map((r,i)=>{
   const states='0'+r.filter(Boolean).map(n=>'1'.repeat(n)).join('0')+'0',end=1n<<BigInt(states.length-1);
   const black=BigInt('0b'+[...states].reverse().join('')),white=~black;
   const indices=Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h);
   return g=>{
     let f=1n;
     const before=[];
     for(const j of indices){
       before.push(f);
       let next=f<<1n;
       f=(g[j]&1?(f|next)&white:0n)|(g[j]&2?next&black:0n);
     }
     let b=end|end>>1n;
     if(!(f&b))return -1;
     let changed=0;
     for(let k=indices.length;k--;){
       const j=indices[k],a=before[k],u=g[j]&1?b&white:0n,v=g[j]&2?b&black:0n;
       const zero=u|u>>1n,one=v>>1n,mask=(a&zero?1:0)+(a&one?2:0);
       if(g[j]!=mask){g[j]=mask;changed++}
       b=zero|one;
     }
     return changed
   }
 });
 let budget=4000;
 function solve(g){
   if(--budget<0)return;
   let changed;
   do{
      changed=0;
      for(const line of lines){let n=line(g);if(n<0)return;changed+=n}
   }while(changed);
   let j=-1,best=-1;
   for(let p=0;p<g.length;p++)if(g[p]==3){
     let s=0;
     for(const q of [p%w?p-1:-1,(p+1)%w?p+1:-1,p-w,p+w])s+=g[q]!=3;
     if(s>best){best=s;j=p}
   }
   if(j<0)return g;
   for(const value of [2,1]){let copy=g.slice();copy[j]=value;let result=solve(copy);if(result)return result}
 }
 const grid=new Uint8Array(w*h).fill(3),result=solve(grid)||grid;
 fs.mkdirSync('/output/'+id);fs.writeFileSync('/output/'+id+'/solution.txt',Array.from(result,v=>v==2?'#':'.').join('').match(new RegExp('.{'+w+'}','g')).join('\n'));
}

