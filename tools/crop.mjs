// node tools/crop.mjs out.png img l,t,w,h,scale ...
import sharp from 'sharp'; const [out,...a]=process.argv.slice(2); let x=0,H=0; const c=[];
for(const s of a){const [n,...v]=s.split(/[:,]/);const [l,t,w,h,z]=v.map(Number);const W=Math.round(w*z),hh=Math.round(h*z);c.push({input:await sharp(`ref/${n}.png`).removeAlpha().extract({left:l,top:t,width:w,height:h}).resize(W,hh).png().toBuffer(),left:x,top:0});x+=W+6;H=Math.max(H,hh)}
await sharp({create:{width:x,height:H,channels:3,background:'#f0f'}}).composite(c).png().toFile(out)
