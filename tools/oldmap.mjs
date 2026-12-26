// For saves made on an earlier map: finds, for every tile of the old map, the tile of the new map that covers its middle.
// node tools/oldmap.mjs old-mapdata.js src/mapdata.js   -> writes src/parts/05-oldmap.js
import fs from 'fs';
const rd=f=>JSON.parse(fs.readFileSync(f,'utf8').match(/const CELLS=(\[.*?\]);\n/s)[1]);
const rings=d=>d.split('M').slice(1).map(r=>[...r.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]));
const A=rd(process.argv[2]).map(c=>rings(c[0])), B=rd(process.argv[3]).map(c=>rings(c[0]));
const area=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(a/2);};
const inside=(x,y,R)=>{let c=false;for(const r of R)for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[d,e]=r[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c;}return c;};
const bb=R=>{let b=[1e9,1e9,-1e9,-1e9];for(const r of R)for(const [x,y] of r){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);}return b;}; const BB=B.map(bb);
const out=A.map(R=>{ const main=R.reduce((p,q)=>area(p)>area(q)?p:q), b=bb([main]), V=new Map(); for(let i=0;i<9;i++)for(let j=0;j<9;j++){ const x=b[0]+(b[2]-b[0])*(i+.5)/9,y=b[1]+(b[3]-b[1])*(j+.5)/9; if(!inside(x,y,[main])) continue; for(let k=0;k<B.length;k++) if(x>=BB[k][0]&&x<=BB[k][2]&&y>=BB[k][1]&&y<=BB[k][3]&&inside(x,y,B[k])){ V.set(k,(V.get(k)||0)+1); break; } } if(V.size) return [...V].sort((p,q)=>q[1]-p[1])[0][0]; const cx=(b[0]+b[2])/2, cy=(b[1]+b[3])/2; let best=0,bd=1e9; BB.forEach((q,k)=>{ const d=Math.hypot((q[0]+q[2])/2-cx,(q[1]+q[3])/2-cy); if(d<bd){bd=d;best=k;} }); return best; });
console.log(out.length,'old tiles onto',new Set(out).size,'new ones');
fs.writeFileSync('src/parts/05-oldmap.js',`/* made by tools/oldmap.mjs: where each of the 2,534 tiles of the map of v0.5.3 to v0.5.8 lies on today's map */\nconst OLDMAP=${JSON.stringify(out)};\n`);
