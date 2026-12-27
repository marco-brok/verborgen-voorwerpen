// The gardens of Waterleiding (js/puzzle-water-boards.js), made beforehand: a large one takes seconds.
//   node tools/water-make.mjs bake <size> <fewest pipes> <most pipes> <most stones> <milliseconds> <seed> > part.json
//   node tools/water-make.mjs pick part.json part.json … > js/puzzle-water-boards.js
// Gardens that are out keep their number: only ADD to the end of a level. tools/water-check.mjs checks them.
import fs from 'node:fs';

function rng(seed){return()=>{seed|=0;seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
export const nb=(n,i)=>{const x=i%n,y=(i/n)|0,r=[];if(y)r.push(i-n);if(x<n-1)r.push(i+1);if(y<n-1)r.push(i+n);if(x)r.push(i-1);return r};
// Exact number of full solutions (up to cap), by a sweep over the board: the state is what comes out of the squares
// done so far on each column (down) and to the right. A colour c: a pipe from an end of c. -k: a pipe whose other end is also open.
export function count(n,ends,blocked,cap=2,limit=200000){
 let states=new Map([['0,'.repeat(n)+'0',1]]);
 for(let i=0;i<n*n;i++){const x=i%n,next=new Map();
  const canR=x<n-1&&!blocked.has(i+1),canD=i+n<n*n&&!blocked.has(i+n);
  for(const[k,v]of states){const s=k.split(',').map(Number),l=s[n],u=s[x];
   const push=(d,r,re)=>{const t=s.slice();t[x]=d;t[n]=r;if(re)for(let j=0;j<=n;j++)if(t[j]===re[0])t[j]=re[1];
     // same names for the same open pairs
     let m=0;const map={};for(let j=0;j<=n;j++)if(t[j]<0)t[j]=map[t[j]]??=-(++m);
     const key=t.join();next.set(key,Math.min(cap,(next.get(key)||0)+v))};
   if(blocked.has(i)){if(!l&&!u)push(0,0);continue}
   const c=ends.get(i);
   if(c){if(l&&u)continue;const p=l||u;
     if(p){if(p>0){if(p===c)push(0,0)}else push(0,0,[p,c])}
     else{if(canD)push(c,0);if(canR)push(0,c)}continue}
   if(l&&u){if(l>0&&u>0){if(l===u)push(0,0)}else if(l<0&&u<0){if(l!==u)push(0,0,[l,u])}else push(0,0,l<0?[l,u]:[u,l]);continue}
   const p=l||u;
   if(p){if(canD)push(p,0);if(canR)push(0,p)}else if(canD&&canR)push(-99,-99)}
  states=next;if(states.size>limit)return -1;if(!states.size)return 0}
 let r=0;for(const v of states.values())r+=v;return Math.min(cap,r)}
// A random filling: single squares, joined end to end.
function fill(n,colours,blocked,R,minLen){
 const own=new Int16Array(n*n).fill(-1),paths=[];
 for(let i=0;i<n*n;i++)if(!blocked.has(i)){own[i]=paths.length;paths.push([i])}
 let left=paths.length;
 const touch=(a,b,ea,eb)=>{for(const i of a)for(const j of nb(n,i))if(own[j]===own[eb]&&!(i===ea&&j===eb))return true;return false};
 for(;;){const c=[];
  for(const p of paths)if(p)for(const e of p.length>1?[p[0],p.at(-1)]:[p[0]])for(const j of nb(n,e)){const q=paths[own[j]];if(!q||q===p||own[j]<own[e])continue;if(j!==q[0]&&j!==q.at(-1))continue;if(!touch(p,q,e,j))c.push([e,j])}
  if(!c.length)break;
  const w=c.map(([e,j])=>{const a=paths[own[e]].length,b=paths[own[j]].length;return 1/(Math.min(a,b)**2*(a+b))});
  let t=R()*w.reduce((a,b)=>a+b),k=0;while((t-=w[k])>0&&k<c.length-1)k++;
  const[e,j]=c[k],a=paths[own[e]],b=paths[own[j]],A=own[e],Bq=own[j];
  if(a.at(-1)!==e)a.reverse();if(b[0]!==j)b.reverse();a.push(...b);for(const z of b)own[z]=A;paths[Bq]=null;left--;
  if(left===colours&&paths.every(p=>!p||p.length>=minLen))break;
  if(left<=colours)break;}
 const out=paths.filter(Boolean);return out.length===colours&&out.every(p=>p.length>=minLen)?out:null}
// How much thinking: squares follow from their neighbours for free; each time that stops, a line has to be tried until it goes wrong.
export function think(n,ends,blocked){
 const E=[],at=Array.from({length:n*n},()=>[]);
 for(let i=0;i<n*n;i++)if(!blocked.has(i))for(const j of nb(n,i))if(j>i&&!blocked.has(j)){at[i].push(E.length);at[j].push(E.length);E.push([i,j])}
 const need=i=>ends.has(i)?1:2;
 const root=(u,i)=>{while(u[i]!==i)i=u[i];return i};
 const set=(S,e,v,q)=>{if(S.e[e]!==-1)return S.e[e]===v;S.e[e]=v;const[a,b]=E[e];q.push(a,b);
  if(v){let x=root(S.u,a),y=root(S.u,b);if(x===y)return false;const cx=S.c[x],cy=S.c[y];if(cx&&cy&&cx!==cy)return false;S.u[x]=y;S.c[y]=cx||cy;S.left--;q.push(-1)}return true};
 const prop=(S,q)=>{while(q.length){const i=q.pop();
   if(i===-1){for(let e=0;e<E.length;e++)if(S.e[e]===-1){const x=root(S.u,E[e][0]),y=root(S.u,E[e][1]);if(x===y||(S.c[x]&&S.c[y]&&S.c[x]!==S.c[y]))if(!set(S,e,0,q))return false}continue}
   let on=0,un=[];for(const e of at[i]){if(S.e[e]===1)on++;else if(S.e[e]===-1)un.push(e)}
   const k=need(i);if(on>k||on+un.length<k)return false;
   if(on===k)for(const e of un){if(!set(S,e,0,q))return false}else if(on+un.length===k)for(const e of un)if(!set(S,e,1,q))return false}
  return true};
 const copy=S=>({e:S.e.slice(),u:S.u.slice(),c:S.c.slice(),left:S.left});
 let S={e:new Int8Array(E.length).fill(-1),u:Int16Array.from({length:n*n},(_,i)=>i),c:Int16Array.from({length:n*n},(_,i)=>ends.get(i)||0),left:0};
 const q=[-1];for(let i=0;i<n*n;i++)if(!blocked.has(i))q.push(i);
 if(!prop(S,q))return -1;
 let steps=0,stuck=0;
 while(S.e.includes(-1)){let best=null;
  for(let e=0;e<E.length;e++)if(S.e[e]===-1)for(const v of[1,0]){const T=copy(S),q=[];const ok=set(T,e,v,q)&&prop(T,q);
    if(!ok){const known=T.e.reduce((a,b,i)=>a+(b!==-1&&S.e[i]===-1),0);if(!best||known<best.known)best={e,v:1-v,known}}}
  if(!best){stuck++;break}
  steps+=1+best.known/8;const q=[];if(!set(S,best.e,best.v,q)||!prop(S,q))return -1}
 return stuck?1000+steps:steps}

function bake([n, lo, hi, st, ms, seed]) {
 const R=rng(seed*7919+n),t0=Date.now(),seen=new Set(),out=[];let f=0;
const D=(a,b)=>'urdl'[[-n,1,n,-1].indexOf(b-a)];
while(Date.now()-t0<ms){const want=lo+((R()*(hi-lo+1))|0),bl=new Set(),k=(R()*(st+1))|0;while(bl.size<k)bl.add((R()*n*n)|0);
 const p=fill(n,want,bl,R,3);if(!p)continue;f++;const e=new Map();p.forEach((q,i)=>{e.set(q[0],i+1);e.set(q.at(-1),i+1)});
 if(count(n,e,bl)!==1)continue;
 // the same garden turned or mirrored counts as the same one
 const T=i=>{const x=i%n,y=(i/n)|0,m=n-1;return[[x,y],[m-x,y],[x,m-y],[m-x,m-y],[y,x],[m-y,x],[y,m-x],[m-y,m-x]].map(([a,b])=>b*n+a)};
 const key=[0,1,2,3,4,5,6,7].map(t=>p.map(q=>[T(q[0])[t],T(q.at(-1))[t]].sort((a,b)=>a-b).join('-')).sort().join()).sort()[0];
 if(seen.has(key))continue;seen.add(key);
 const h=think(n,e,bl);if(h<0){console.log('BUG');continue}
 const paths=p.map(q=>{if(R()<.5)q.reverse();return q[0].toString(36).padStart(2,'0')+q.slice(1).map((c,i)=>D(q[i],c)).join('')});
 out.push({h:+h.toFixed(2),n,c:p.length,s:bl.size,key,b:n+paths.join(',')})}
return out}

// Which ones, and in which order: by size, and within a size by how much thinking they take (think()).
const PLAN = {
  makkelijk: [[5, 0, 1, 40], [6, 0, 3, 260]],
  normaal: [[6, 4, 40, 60], [7, 3, 16, 240]],
  moeilijk: [[7, 18, 90, 40], [8, 8, 120, 260]],
  meester: [[9, 10, 200, 300]],
};
function pick(files) {
  const all = new Map();
  for (const f of files) for (const m of JSON.parse(fs.readFileSync(f))) if (m.h < 1000) all.set(m.key, m);
  let text = '// Written by tools/water-make.mjs: the gardens of Waterleiding, see read() in puzzle-water-data.js.\nexport const BOARDS = {\n';
  for (const [level, parts] of Object.entries(PLAN)) {
    const list = [];
    for (const [n, from, to, want] of parts) {
      const fit = [...all.values()].filter((m) => m.n === n && m.h >= from && m.h <= to).sort((a, b) => a.h - b.h || a.key.localeCompare(b.key));
      // Spread over the whole range, so that a level begins gently and ends hard.
      const some = Array.from({ length: Math.min(want, fit.length) }, (_, i) => fit[Math.floor((i * fit.length) / Math.min(want, fit.length))]);
      console.error(level, n, 'of', fit.length, 'took', some.length, 'thinking', some[0]?.h, some[some.length >> 1]?.h, some.at(-1)?.h);
      list.push(...some);
    }
    text += `  ${level}: '${list.map((m) => m.b).join(' ')}'.split(' '),\n`;
  }
  return `${text}};\n`;
}

const [what, ...rest] = process.argv.slice(2);
if (what === 'bake') console.log(JSON.stringify(bake(rest.map(Number))));
if (what === 'pick') console.log(pick(rest).trimEnd());
