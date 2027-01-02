// Cuts the lettuce out of the lime poster and paints a clean poster without it
import sharp from 'sharp'; const Z=2;
const {data:d,info:{width:w,height:h}}=await sharp('ref/up/ad.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
const X0=725*Z,X1=1290*Z,Y0=40*Z,Y1=624*Z, N=w*h, bg=new Uint8Array(N);
const lime=i=>{const r=d[i*3],g=d[i*3+1],b=d[i*3+2],y=i/w|0; const mist=y<110*Z?125:62; return r>150&&g>200&&b<mist&&g-r>14&&g-r<75};
const st=[]; for(let x=X0;x<X1;x++)st.push(Y0*w+x); for(let y=Y0;y<560*Z;y++)st.push(y*w+X0,y*w+X1-1);
while(st.length){const i=st.pop(),x=i%w,y=i/w|0;if(bg[i]||x<X0||x>=X1||y<Y0||y>=594*Z||!lime(i))continue;bg[i]=1;st.push(i-1,i+1,i-w,i+w)}
// lime seen through the roots
for(let y=455*Z;y<594*Z;y++)for(let x=930*Z;x<1100*Z;x++){const i=y*w+x;if(lime(i)&&d[i*3+2]<50)bg[i]=1}
// over the lid only the pale strands belong to the plant
const M=new Uint8Array(N); for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const i=y*w+x;if(y<587*Z)M[i]=!bg[i];else{const r=d[i*3],g=d[i*3+1],b=d[i*3+2];M[i]=(x>960*Z&&x<1070*Z&&r>105&&r>g*.9&&y<620*Z&&!(y>612*Z&&x>1000*Z))}}
// where pale mist meets a pale leaf colour cannot decide, so those edges are traced by hand
const poly=(p,x,y)=>{let c=0;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[e,f]=p[j];if(b>y!=f>y&&x<(e-a)*(y-b)/(f-b)+a)c^=1}return c};
const top=[[750,218],[755,212],[766,200],[775,192],[784,186.5],[790,191],[797,200],[803,187],[811,182],[826,181],[832,175],[827,165],[822,153],[822,140],[827,125],[829,111],[835,105],[850,99],[860,88],[872,81],[884,74],[900,73],[910,72.5],[915,69.5],[925,72],[940,77],[950,80],[957,80],[968,76],[980,75],[990,72],[1000,64.5],[1015,59],[1032,53],[1058,52],[1080,60],[1100,60],[1120,66],[1140,76],[1150,90],[1160,101],[1166,112],[1168,131],[1180,130],[1197,134],[1208,139],[1232,142],[1240,145],[1250,160],[1260,170],[1266,178],[1265,185],[1272,195],[1279,210],[1277,220],[1200,300],[800,300]],low=[[760,360],[768,372],[775,384],[780,396],[784,408],[789,415],[800,425],[810,434],[820,443],[828,448],[845,453],[860,460],[872,462],[880,380],[770,350]];
for(let y=Y0;y<464*Z;y++)for(let x=X0;x<X1;x++){const u=x/Z,v=y/Z;if(poly(top,u,v)||poly(low,u,v))M[y*w+x]=1;else if(v<212)M[y*w+x]=0}
// keep the big connected piece, so drops stay in the poster
const L=new Int32Array(N);let best=0,bn=0,id=0;for(let s=Y0*w;s<Y1*w;s++){if(!M[s]||L[s])continue;id++;let n=0;const q=[s];while(q.length){const i=q.pop();if(!M[i]||L[i])continue;L[i]=id;n++;q.push(i-1,i+1,i-w,i+w,i-w-1,i+w+1,i-w+1,i+w-1)}if(n>bn)bn=n,best=id}
for(let i=0;i<N;i++)M[i]=L[i]==best?255:0;
// lid was attached through the roots
for(let y=586*Z;y<Y1;y++)for(let x=X0;x<X1;x++)if(x<955*Z||x>1075*Z)M[y*w+x]=0;
const one=(b,s,f)=>{let p=sharp(Buffer.from(b),{raw:{width:w,height:h,channels:1}});if(s)p=p.blur(s);if(f)p=p.linear(...f);return p.extractChannel(0).raw().toBuffer()};
const a=await one(M,1.3,[2.2,-300]); const core=await one(M,1.6,[1,0]);
// colour of the rim comes from inside the leaf
const c=Buffer.from(d);let solid=new Uint8Array(N);for(let i=0;i<N;i++)solid[i]=core[i]>225&&M[i]?1:0;for(let k=0;k<7;k++){const nx=solid.slice();for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const i=y*w+x;if(solid[i]||(!M[i]&&!a[i]))continue;let r=0,g=0,b=0,n=0;for(const j of[i-1,i+1,i-w,i+w,i-w-1,i-w+1,i+w-1,i+w+1])if(solid[j]){r+=c[j*3];g+=c[j*3+1];b+=c[j*3+2];n++}if(n){c[i*3]=r/n;c[i*3+1]=g/n;c[i*3+2]=b/n;nx[i]=1}}solid=nx}
// roots: take the lime out of every half-transparent strand
for(let y=462*Z;y<594*Z;y++)for(let x=925*Z;x<1105*Z;x++){const i=y*w+x,r=d[i*3],g=d[i*3+1],b=d[i*3+2];if(g>r*1.28&&g<190)continue;if(!M[i]&&!a[i])continue;const k=Math.max(0,Math.min(1,1-(g-b-46)/175));if(k>.97)continue;a[i]=Math.min(255,255*k**1.25);for(let q=0;q<3;q++)c[i*3+q]=Math.max(0,Math.min(255,(d[i*3+q]-(1-k)*[186,236,3][q])/Math.max(k,.2)))}
const box={left:X0,top:Y0,width:X1-X0,height:Y1-Y0};
const full=await sharp(c,{raw:{width:w,height:h,channels:3}}).joinChannel(a,{raw:{width:w,height:h,channels:1}}).png().toBuffer();
await sharp(full).extract(box).png().toFile('ref/lettuce.png'); console.log('lettuce box',box);
// clean poster: a smooth surface fitted to the lime that is really there
const S=[];for(let y=0;y<585*Z;y+=9)for(let x=0;x<w;x+=9){const i=y*w+x;if((x<X0||x>=X1||y<Y0||bg[i])&&lime(i)&&d[i*3+2]<60)S.push(i)}
const T=(x,y)=>{x=(x/w-.75)*4;y=(y/h-.4)*2;return[1,x,y,x*x,x*y,y*y,x*x*x,x*x*y,x*y*y,y*y*y]},fit=[0,1,2].map(k=>{const A=Array.from({length:10},()=>new Float64Array(11));for(const i of S){const t=T(i%w,i/w|0);for(let r=0;r<10;r++){for(let q=0;q<10;q++)A[r][q]+=t[r]*t[q];A[r][10]+=t[r]*d[i*3+k]}}for(let p=0;p<10;p++){let m=p;for(let r=p;r<10;r++)if(Math.abs(A[r][p])>Math.abs(A[m][p]))m=r;[A[p],A[m]]=[A[m],A[p]];for(let r=0;r<10;r++)if(r!=p){const f=A[r][p]/A[p][p];for(let q=p;q<11;q++)A[r][q]-=f*A[p][q]}}return A.map((r,i)=>r[10]/r[i])});
const o=Buffer.from(d),near=await one(M,7,[6,0]);
for(let y=Y0-20;y<Y1;y++)for(let x=X0-20;x<X1+20;x++){const i=y*w+x,m=near[i]/255;if(!m)continue;if(y<593*Z){const t=T(x,y);for(let k=0;k<3;k++){const v=fit[k].reduce((s,f,j)=>s+f*t[j],0);o[i*3+k]=Math.max(0,Math.min(255,d[i*3+k]*(1-m)+v*m))}}}
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const m=x<745*Z?Math.min(1,Math.max((745*Z-x)/60,(575*Z-y)/60)):Math.min(1,(575*Z-y)/60);if(m<=0)continue;const t=T(x,Math.min(y,585*Z)),i=(y*w+x)*3;for(let k=0;k<3;k++){const v=fit[k].reduce((s,f,j)=>s+f*t[j],0);o[i+k]=Math.max(0,Math.min(255,o[i+k]*(1-m)+v*m))}}
// strands lying on the lid: its rows are even from side to side, so copy the row from beside them
for(let y=592*Z;y<645*Z;y++)for(let x=955*Z;x<1075*Z;x++){const v=y/Z,u=x/Z;if(v>=620&&v<637)continue;if(v>=637&&(u<984||u>1000))continue;const f=Math.min(1,(u-955)/6,(1075-u)/6);const i=(y*w+x)*3,j=(y*w+(v<637?1084*Z:1003*Z)+(x*7)%11)*3;for(let k=0;k<3;k++)o[i+k]=d[i+k]*(1-f)+d[j+k]*f}
await sharp(o,{raw:{width:w,height:h,channels:3}}).png().toFile('ref/poster.png');
await sharp({create:{width:1130,height:1168,channels:3,background:'#8a5a8a'}}).composite([{input:'ref/lettuce.png'}]).png().toFile('shots/c1.png'); await sharp('ref/poster.png').extract({left:1300,top:0,width:1452,height:1536}).resize(900).toFile('shots/c2.png');
