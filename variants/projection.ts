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
  const state=new Float64Array(n), reflected=new Float64Array(n);
  const rowGrid=new Uint8Array(n), colGrid=new Uint8Array(n), bestGrid=new Uint8Array(n);
  let seed=29,best=n;
  function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
  for(let p=0;p<n;p++)state[p]=noise();
  const rounds=n>3000?2900:2000;
  for(let step=0;step<rounds;step++){
    for(let y=0;y<h;y++)lines[y](state,rowGrid);
    for(let p=0;p<n;p++)reflected[p]=2*rowGrid[p]-1-state[p];
    for(let x=0;x<w;x++)lines[h+x](reflected,colGrid);
    let errors=0;
    for(let p=0;p<n;p++){
      const delta=colGrid[p]-rowGrid[p];
      errors+=Math.abs(delta);
      state[p]+=.55*delta;
    }
    if(!errors)return rowGrid;
    if(errors<best){best=errors;bestGrid.set(rowGrid)}
    if(step%350===349){
      for(let p=0;p<n;p++)state[p]=bestGrid[p]-.5+noise()*.6;
    }
  }
  return bestGrid;
}
for(const id of fs.readdirSync('/input')){
  const [[w,h],...clues]=fs.readFileSync('/input/'+id+'/puzzle.txt','utf8').trim().split(/\r?\n/).map(line=>line.split(' ').map(Number));
  const grid=solve(w,h,clues);
  fs.mkdirSync('/output/'+id,{recursive:true});
  fs.writeFileSync('/output/'+id+'/solution.txt',Array.from({length:h},(_,y)=>Array.from(grid.subarray(y*w,(y+1)*w),v=>v?'#':'.').join('')).join('\n'));
}
