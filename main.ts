import {readFileSync, readdirSync, mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

// Each automaton accepts precisely the lines matching one sequence of clues.
function automaton(clues) {
  const empty = [0], ink = [-1];
  let state = 0;
  for (const [index, length] of clues.entries()) {
    for (let i = 0; i < length; i++) {
      ink[state] = ++state;
      empty.push(-1);
      ink.push(-1);
    }
    if (index + 1 < clues.length) {
      empty[state] = ++state;
      empty.push(state);
      ink.push(-1);
    } else empty[state] = state;
  }
  return {empty, ink, end:state};
}

function solve(width, height, clues) {
  const lines = clues.map((runs, i) => ({
    cells:Array.from({length:i < height ? width : height}, (_, j) =>
      i < height ? i * width + j : j * width + i - height),
    ...automaton(runs)
  }));
  let steps = 0;
  const limit = 10000000;
  function search(grid, queue) {
    const queued = new Set(queue);
    for (let head = 0; head < queue.length; head++) {
      const id = queue[head];
      queued.delete(id);
      const {cells,empty,ink,end} = lines[id];
      const states = end + 1;
      steps += cells.length * states;
      if (steps > limit) return null;
      const forward = new Uint8Array((cells.length + 1) * states);
      forward[0] = 1;
      for (let j = 0; j < cells.length; j++) {
        const v = grid[cells[j]], offset = j * states;
        for (let s = 0; s < states; s++) if (forward[offset + s]) {
          if (v !== 2 && empty[s] >= 0) forward[offset + states + empty[s]] = 1;
          if (v !== 1 && ink[s] >= 0) forward[offset + states + ink[s]] = 1;
        }
      }
      if (!forward[cells.length * states + end]) return null;
      let suffix = new Uint8Array(states), prior = new Uint8Array(states);
      suffix[end] = 1;
      for (let j = cells.length - 1; j >= 0; j--) {
        const cell = cells[j], v = grid[cell];
        let mask = 0;
        prior.fill(0);
        for (let s = 0; s < states; s++) if (forward[j * states + s]) {
          if (v !== 2 && suffix[empty[s]]) {prior[s] = 1; mask |= 1;}
          if (v !== 1 && suffix[ink[s]]) {prior[s] = 1; mask |= 2;}
        }
        if (!v && mask !== 3) {
          grid[cell] = mask;
          const cross = id < height ? height + cell % width : Math.floor(cell / width);
          if (!queued.has(cross)) {queued.add(cross); queue.push(cross);}
        }
        [prior,suffix] = [suffix,prior];
      }
    }
    let best = Infinity, cell = -1;
    for (const line of lines) {
      let count = 0, first = -1;
      for (const x of line.cells) if (!grid[x]) {
        if (!count) first = x;
        count++;
      }
      if (count && count < best) {best = count; cell = first;}
    }
    if (cell < 0) return grid;
    for (const value of [2,1]) {
      if (steps > limit) break;
      const copy = grid.slice();
      copy[cell] = value;
      const result = search(copy,[Math.floor(cell / width),height + cell % width]);
      if (result) return result;
    }
    return null;
  }
  const grid = new Uint8Array(width * height);
  return search(grid,lines.map((_,i) => i)) ?? grid;
}

const input = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(input).sort()) {
  const [size,...clues] = readFileSync(join(input,id,'puzzle.txt'),'utf8').trim().split(/\r?\n/).map(line => line.trim().split(/\s+/).map(Number));
  const [width,height] = size;
  const grid = solve(width,height,clues.map(line => line.filter(n => n > 0)));
  const rows = Array.from({length:height}, (_,y) => Array.from(grid.subarray(y*width,(y+1)*width),v => v === 2 ? '#' : '.').join(''));
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(join(output,id,'solution.txt'),rows.join('\n')+'\n');
}
