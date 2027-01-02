// Small WebGL2 layer. All drawing is in screen pixels, y down; photographs are addressed in their own 1376 x 768 space.
export const SW = 1376, SH = 768;
const V = `#version 300 es
in vec2 q; uniform vec2 R; uniform vec4 B; uniform vec3 T; out vec2 s; out vec2 o;
void main(){ o=q; vec2 c=(q-.5)*B.zw; float a=T.x,b=T.y; float z=c.x*sin(a)+c.y*sin(b); c=vec2(c.x*cos(a),c.y*cos(b)); float f=1./(1.-z/1400.); c*=f;
 c=vec2(c.x*cos(T.z)-c.y*sin(T.z),c.x*sin(T.z)+c.y*cos(T.z)); s=B.xy+c; gl_Position=vec4((s/R*2.-1.)*vec2(1,-1)/f,0,1./f); }`;
const H = `#version 300 es
precision highp float; in vec2 s; in vec2 o; out vec4 C; uniform vec2 R; uniform vec4 P; uniform sampler2D t0,t1; uniform vec4 A,D; uniform float time;
const vec2 S=vec2(1376.,768.);`; // P: focus x, focus y, scale, y offset
const F = {
  lime: `void main(){ vec2 p=(s-R*.5-vec2(0,P.w))/P.z+P.xy; float x=clamp(p.x/1376.,-.2,1.2); vec3 c=mix(vec3(188,243,3),vec3(176,226,1),smoothstep(.35,1.05,x))/255.; float g=length((p-vec2(1000,300))*vec2(1,1.2))/420.; c=mix(c,vec3(.84,.98,.36),.5*exp(-g*g)*A.x);
    vec2 u=(p-vec2(745,560))/vec2(560,208); float m=smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x)*smoothstep(0.,.07,u.y); if(u.x>0.&&u.x<1.&&u.y>0.) { vec3 k=texture(t0,clamp(u,0.,.998)).rgb; float bare=smoothstep(.6,.68,k.r)*smoothstep(.78,.86,k.g)*smoothstep(.16,.05,k.b); c=mix(c,mix(k,c,bare),m); } C=vec4(c,1);} `,
  photo: `void main(){ vec2 p=(s-R*.5-vec2(0,P.w))/P.z+P.xy; vec2 b=p; for(int i=0;i<3;i++){ float d=texture(t1,b/S).r-.45; b=p+A.xy*d; } b=S-abs(S-abs(b)); vec3 c=texture(t0,b/S).rgb; float l=dot(c,vec3(.3,.6,.1)); c=mix(c,D.rgb*(.35+l*.95),D.a); C=vec4(c*A.z,1);} `,
  hall: `void main(){ vec2 vp=vec2(686,467); vec2 p=(s-R*.5-vec2(0,P.w))/P.z+P.xy; vec3 d=vec3((p-vp)/1000.,1.), o3=A.xyz; vec3 lo=vec3(-1.04,-2.2,0.),hi=vec3(1.12,1.,11.9);
    vec3 far=mix(lo,hi,step(0.,d)); vec3 t=(far-o3)/(d+sign(d)*1e-5+1e-7); float k=min(min(t.x,t.y),t.z); vec3 h=o3+d*k; h.z=max(h.z,1.);
    vec2 u=vp+1000.*h.xy/h.z; float lod=0.; vec3 c=texture(t0,clamp(u/S,.001,.999)).rgb; float zz=h.z;
    float ks=3.3-o3.z; if(ks>.02){ vec3 g=o3+d*ks; vec2 v=(vp+1000.*g.xy/3.3-vec2(400,57))/vec2(589,188); vec2 e=min(v,1.-v); if(e.x>0.&&e.y>0.&&ks<k){ c=mix(c,texture(t1,v).rgb,smoothstep(0.,.012,min(e.x,e.y*.4))); zz=3.3; } }
    float w=smoothstep(D.x+.9,D.x-.3,zz); float l=dot(c,vec3(.3,.6,.1)); vec3 pk=c*vec3(1.,.62,1.08)+vec3(.5,.06,.55)*smoothstep(.62,1.,l)*.45+vec3(.03,.0,.05); pk=mix(pk,c*vec3(.98,.84,.8)+vec3(.12,.0,.16)*l,smoothstep(.04,.2,c.g-max(c.r,c.b)*.97)); float edge=exp(-pow((zz-D.x)*2.4,2.))*D.y; c=mix(c,pk,w*D.z)+vec3(.8,.3,.9)*edge*.35*l;
    C=vec4(c*A.w,1);} `,
  steel: `void main(){ vec2 u=(s-vec2(R.x*.5,P.w))/P.z; vec2 m=abs(fract(u*vec2(.5,.5)/vec2(520,300)+.25)*2.-1.); vec3 c=texture(t0,m).rgb; float y=o.y; c*=mix(1.12,.62,smoothstep(.0,1.,y)); float px=D.x; float led=smoothstep(px*2.5,0.,abs(y-(1.-px*7.))); c+=vec3(.62,.94,.1)*exp(-(1.-y)/(px*26.))*.55; c=mix(c,vec3(.85,1.,.45),led); c*=mix(.35,1.,smoothstep(0.,px*3.,y));
    vec4 t=texture(t1,vec2((s.x-A.x)/A.z,(s.y-A.y)/A.w)); if(s.x>A.x&&s.x<A.x+A.z&&s.y>A.y&&s.y<A.y+A.w) c=c*(1.-t.a)+t.rgb; C=vec4(c,1);} `,
  text: `void main(){ vec4 t=texture(t0,mix(A.xy,A.zw,o)); C=t*D.y; } `,
  leaf: `float n(vec2 p){ return sin(p.x*3.1+time*1.7)*sin(p.y*2.7-time*1.3); }
    void main(){ vec2 u=(o-.5)*1.3+.5; vec2 c=u-vec2(.5,.42); float r=length(c); float edge=smoothstep(.12,.55,r)*step(u.y,.78); u.y+=A.x*edge*(.35+abs(c.x)*1.3); u.x+=A.x*edge*c.x*.35*sign(A.x); u+=vec2(n(c*2.4),n(c.yx*2.1+3.))*.006*edge*(1.+abs(A.x)*20.); float rt=max(0.,u.y-.71); u.x+=A.y*rt*rt*5.+sin(rt*14.-time*2.4)*rt*.045*A.w; 
    if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) discard; vec4 t=texture(t0,u); vec3 k=t.rgb/max(t.a,.02); float l=dot(k,vec3(.3,.6,.1)); k=mix(k,k*vec3(.95,.82,1.)+vec3(.2,.0,.3)*l*smoothstep(.2,.75,l),D.x)*D.y; C=vec4(k,t.a)*A.z*t.a; C.a=t.a*A.z; } `,
  pack: `void main(){ vec4 t=texture(t0,mix(A.xy,A.zw,o)); t.rgb/=max(t.a,.02); float sh=1.+(o.x-.5)*D.x; float gl=exp(-pow((o.x+o.y*.35-D.y)*7.,2.))*.35; vec3 c=t.rgb*sh+gl*t.a; C=vec4(c*t.a,t.a)*D.w; } `,
  shade: `void main(){ vec2 c=(o-.5)*2.; float a=smoothstep(1.,0.,length(c)); C=vec4(0,.06,.02,1)*0.+vec4(vec3(.03,.09,.05)*a*a*D.x,a*a*D.x); } `,
  drop: `void main(){ vec2 c=(o-.5)*2.; float r=length(c); if(r>1.) discard; float rim=smoothstep(.55,1.,r); vec3 b=D.rgb; vec3 k=mix(b*1.12,b*.35,rim*(.55-.45*c.y)); k=mix(k,vec3(1.),smoothstep(.34,.12,length(c-vec2(-.32,-.42)))); k+=vec3(.55)*smoothstep(.5,.2,length(c-vec2(.25,.5)))*.6; float a=smoothstep(1.,.86,r)*D.a*(.45+.55*rim+.4*smoothstep(.4,.1,length(c-vec2(-.32,-.42)))); a=min(a,1.); C=vec4(k*a,a);} `
};
export function engine(cv) {
  const g = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!g) throw Error('no webgl2');
  const sh = (t, c) => { const x = g.createShader(t); g.shaderSource(x, c); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(g.getShaderInfoLog(x)); return x }, vs = sh(g.VERTEX_SHADER, V), pr = {};
  for (const n in F) { const p = g.createProgram(); g.attachShader(p, vs); g.attachShader(p, sh(g.FRAGMENT_SHADER, H + F[n])); g.bindAttribLocation(p, 0, 'q'); g.linkProgram(p); const u = {}; for (const k of ['R', 'B', 'T', 'P', 'A', 'D', 't0', 't1', 'time']) u[k] = g.getUniformLocation(p, k); pr[n] = { p, u } }
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  let W = 1, Hh = 1, dpr = 1; const an = g.getExtension('EXT_texture_filter_anisotropic');
  const E = { g, tex(src, premul) { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premul); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (an) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t },
    size(w, h) { W = w; Hh = h; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / (w * h))); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); g.viewport(0, 0, cv.width, cv.height) },
    clip(y0, y1) { const a = Math.max(0, Math.floor((Hh - y1) * dpr)), b = Math.min(cv.height, Math.ceil((Hh - y0) * dpr)); g.enable(g.SCISSOR_TEST); g.scissor(0, a, cv.width, Math.max(0, b - a)) }, noclip() { g.disable(g.SCISSOR_TEST) },
    draw(n, { B = [W / 2, Hh / 2, W, Hh], T = [0, 0, 0], P = [0, 0, 1, 0], A = [0, 0, 0, 0], D = [0, 0, 0, 0], t0, t1, time = 0 }) { const { p, u } = pr[n]; g.useProgram(p); g.uniform2f(u.R, W, Hh); g.uniform4fv(u.B, B); g.uniform3fv(u.T, T); g.uniform4fv(u.P, P); g.uniform4fv(u.A, A); g.uniform4fv(u.D, D); g.uniform1f(u.time, time); if (t0) { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t0); g.uniform1i(u.t0, 0) } if (t1) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, t1); g.uniform1i(u.t1, 1) } g.drawArrays(g.TRIANGLE_STRIP, 0, 4) } };
  return E;
}
