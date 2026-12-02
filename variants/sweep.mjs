import fs from 'node:fs';
import {solve} from './experiment.mjs';
const [,,part]=process.argv;
const fp='/input/i008/puzzle.txt';
const [[w,h],...clues]=fs.readFileSync(fp,'utf8').trim().split('\n').map(s=>s.split(' ').map(Number));
for(let trial=0;trial<24;trial++){
  const tag=Number(part)*24+trial;
  let seed=tag+673;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
  for(let i=0;i<8;i++)r();
  const config={seed:tag+43,restarts:2,sweeps:180,noise:r()*1.5,anchor:r()*2,damping:.26+r()*.53,strength:.015+r()*.32,speed:.0003+r()*.003};
  const {best}=solve(w,h,clues,config);
  console.log('RESULT',tag,best,JSON.stringify(config));
}
