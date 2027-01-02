// node tools/grid.mjs file l,t,w,h zoom out : crop in original 1376-wide coordinates with a labelled grid
import sharp from 'sharp'; const [f,b,z,o]=process.argv.slice(2),[l,t,w,h]=b.split(',').map(Number),Z=+z; let s='';
for(let x=Math.ceil(l/20)*20;x<l+w;x+=20)s+=`<path d="M${(x-l)*Z} 0V${h*Z}" stroke="#f0f" stroke-width=".6"/><text x="${(x-l)*Z+2}" y="12" font-size="12" fill="#00f">${x}</text>`;
for(let y=Math.ceil(t/20)*20;y<t+h;y+=20)s+=`<path d="M0 ${(y-t)*Z}H${w*Z}" stroke="#f0f" stroke-width=".6"/><text x="2" y="${(y-t)*Z-2}" font-size="12" fill="#00f">${y}</text>`;
await sharp(`ref/${f}.png`).removeAlpha().extract({left:l,top:t,width:w,height:h}).resize(w*Z,h*Z).composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*Z}" height="${h*Z}">${s}</svg>`)}]).png().toFile(o)
