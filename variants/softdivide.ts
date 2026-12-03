import fs from 'node:fs';

// Return the legal line closest in squared distance to the supplied real vector.
function projector(indices, clues) {
  const length=indices.length, stride=length+1;
  const cumulative=new Float64Array(stride);
  const best=new Float64Array(stride*(clues.length+1));
  const take=new Uint8Array(best.length);
  return (weights,answer)=>{
    for(let x=1;x<=length;x++)cumulative[x]=cumulative[x-1]+weights[indices[x-1]];
    for(let row=1;row<=clues.length;row++){
      const size=clues[row-1], base=row*stride;
      best[base]=-Infinity;
      for(let x=1;x<=length;x++){
        const gap=x-size-(row>1?1:0);
        const place=gap<0?-Infinity:best[base-stride+gap]+cumulative[x]-cumulative[x-size];
        const skip=best[base+x-1];
        take[base+x]=+(place>skip);
        best[base+x]=place>skip?place:skip;
      }
    }
    let row=clues.length,x=length;
    while(x>0){
      if(row && take[row*stride+x]){
        let size=clues[--row];
        while(size--)answer[indices[--x]]=1;
        if(row)answer[indices[--x]]=0;
      }else answer[indices[--x]]=0;
    }
  };
}

function solve(w,h,clues){
  const n=w*h;
  const lines=clues.map((runs,i)=>projector(Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h),runs.filter(Boolean)));
  const state=[new Float64Array(n),new Float64Array(n)];
  const grids=[new Uint8Array(n),new Uint8Array(n)];
  const bestGrid=new Uint8Array(n);
  let best=n;
  for(let step=0;step<4500;step++){
    if(step%900===0)for(let p=0;p<n;p++){
      state[0][p]=state[1][p]=(step?bestGrid[p]-.5:0)+Math.sin((p+1)*19+step)*.33;
    }
    for(let i=0;i<lines.length;i++){let side=+(i>=h);lines[i](state[side],grids[side])}
    let errors=0;
    for(let p=0;p<n;p++){
      const a=grids[0][p]-.5,b=grids[1][p]-.5,x=state[0][p],y=state[1][p];
      errors+=a!==b;
      const agree=a+b-(x+y)/2;
      state[0][p]=x+.82*(agree-a)+.015*(a-x);
      state[1][p]=y+.82*(agree-b)+.015*(b-y);
    }
    if(!errors)return grids[0];
    if(errors<best){best=errors;bestGrid.set(grids[0])}
  }
  return bestGrid;
}
for(const id of fs.readdirSync('/input')){
  const [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split(/\r?\n/).map(line=>line.split(' ').map(Number));
  const grid=solve(w,h,clues);
  fs.mkdirSync('/output/'+id,{recursive:true});
  fs.writeFileSync('/output/'+id+'/solution.txt',Array.from({length:h},(_,y)=>Array.from(grid.subarray(y*w,(y+1)*w),v=>v?'#':'.').join('')).join('\n'));
}
