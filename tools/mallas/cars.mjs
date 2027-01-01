// Carrocerías: intersección suave de perfil, planta y frente → malla lisa, simplificada y con proyección para dibujar detalles.
import fs from 'fs'; import { MeshoptSimplifier as MS } from 'meshoptimizer';
await MS.ready; const P = '../../public/a/';
const cr=(a,t)=>{const n=a.length-1,x=Math.min(n-1e-6,Math.max(0,t*n)),i=Math.floor(x),f=x-i,g=k=>a[Math.min(n,Math.max(0,k))];return a[0].map((_,e)=>{const p=g(i-1)[e],q=g(i)[e],r=g(i+1)[e],s=g(i+2)[e];return .5*(2*q+(r-p)*f+(2*p-5*q+4*r-s)*f*f+(3*q-p-3*r+s)*f*f*f);});};
const dense=(p,k=6)=>{const c=[...p,p[0]],o=[];const n=p.length;const g=(i)=>p[(i+n)%n];for(let i=0;i<n;i++)for(let j=0;j<k;j++){const f=j/k;const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);const L=Math.hypot(d[0]-b[0],d[1]-b[1]);const lin=L>.0&&(b[2]||d[2]);o.push([0,1].map(q=>lin?b[q]+(d[q]-b[q])*f:.5*(2*b[q]+(d[q]-a[q])*f+(2*a[q]-5*b[q]+4*d[q]-e[q])*f*f+(3*b[q]-a[q]-3*d[q]+e[q])*f*f*f)));}return o;};
const sdPoly=(v,x,y)=>{let d=1e9,s=1;for(let i=0,j=v.length-1;i<v.length;j=i++){const ex=v[j][0]-v[i][0],ey=v[j][1]-v[i][1],wx=x-v[i][0],wy=y-v[i][1];const t=Math.max(0,Math.min(1,(wx*ex+wy*ey)/(ex*ex+ey*ey||1e-9)));const bx=wx-ex*t,by=wy-ey*t;d=Math.min(d,bx*bx+by*by);const c1=y>=v[i][1],c2=y<v[j][1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s;}return s*Math.sqrt(d);};
class G2{constructor(p,x0,x1,y0,y1,h=.0125,k=6){this.x0=x0;this.y0=y0;this.h=h;this.w=Math.ceil((x1-x0)/h)+2;this.H=Math.ceil((y1-y0)/h)+2;const v=dense(p,k);this.a=new Float32Array(this.w*this.H);for(let j=0;j<this.H;j++)for(let i=0;i<this.w;i++)this.a[j*this.w+i]=sdPoly(v,x0+i*h,y0+j*h);}
 at(x,y){const X=Math.max(0,Math.min(this.w-1.001,(x-this.x0)/this.h)),Y=Math.max(0,Math.min(this.H-1.001,(y-this.y0)/this.h)),i=X|0,j=Y|0,f=X-i,g=Y-j,a=this.a,k=j*this.w+i;return (a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+this.w]*(1-f)+a[k+this.w+1]*f)*g;}}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
const sym=(p)=>[...p,...p.slice().reverse().map(([x,z,c])=>[-x,z,c]).filter(([x])=>Math.abs(x)>1e-6)];
const SP={
 compacto:{z:[-2.14,2.22],H:1.5,W:.9,wh:[1.33,-1.28],R:.315,A:.375,
  s:[[2.0,.2],[2.16,.32],[2.2,.5],[2.15,.66],[2.0,.775],[1.55,.88],[1.0,.95],[0,.985],[-1.3,1.0],[-1.95,.985],[-2.1,.85],[-2.12,.55],[-2.08,.32],[-1.95,.2]],
  p:[[0,2.215],[.45,2.17],[.7,2.04],[.835,1.8],[.885,1.35],[.89,.3],[.9,-1.0],[.875,-1.6],[.78,-1.98],[.52,-2.1],[0,-2.13]],
  f:[[0,.2],[.8,.2],[.865,.27],[.875,.45],[.9,.68],[.885,.84],[.83,.93],[.6,.98],[0,1.0]],
  gs:[[1.26,.86],[.95,1.05],[.38,1.36],[-.05,1.455],[-.85,1.465],[-1.45,1.41],[-1.74,1.345],[-1.9,1.12],[-2.02,.95],[-1.98,.8],[1.2,.8]],
  gp:[[0,1.4],[.5,1.3],[.74,1.0],[.80,.3],[.80,-.8],[.74,-1.6],[.58,-1.95],[0,-2.08]],gf:[[0,.75],[.87,.75],[.835,.95],[.665,1.36],[.56,1.445],[0,1.48]]},
 berlina:{z:[-2.38,2.42],H:1.48,W:.92,wh:[1.45,-1.42],R:.335,A:.392,
  s:[[2.18,.19],[2.35,.3],[2.4,.46],[2.35,.62],[2.18,.735],[1.7,.835],[1.1,.92],[0,.965],[-1.3,1.0],[-2.0,1.03],[-2.28,1.0],[-2.35,.82],[-2.36,.52],[-2.3,.3],[-2.15,.2]],
  p:[[0,2.415],[.48,2.36],[.74,2.2],[.86,1.92],[.905,1.45],[.905,.3],[.915,-1.1],[.89,-1.75],[.8,-2.2],[.55,-2.34],[0,-2.375]],
  f:[[0,.19],[.8,.19],[.87,.26],[.885,.45],[.915,.7],[.9,.85],[.84,.95],[.6,1.0],[0,1.03]],
  gs:[[1.42,.82],[1.1,.98],[.45,1.31],[0,1.42],[-.6,1.43],[-1.1,1.35],[-1.6,1.16],[-2.02,1.0],[-1.98,.8],[1.3,.78]],
  gp:[[0,1.55],[.5,1.45],[.75,1.12],[.81,.3],[.81,-.7],[.74,-1.5],[.6,-1.95],[0,-2.1]],gf:[[0,.75],[.88,.75],[.85,.95],[.665,1.32],[.55,1.41],[0,1.445]]},
 suv:{z:[-2.26,2.36],H:1.72,W:.945,wh:[1.4,-1.36],R:.37,A:.44,
  s:[[2.08,.27],[2.27,.4],[2.34,.6],[2.32,.84],[2.18,.985],[1.6,1.06],[1.05,1.1],[0,1.12],[-1.4,1.14],[-2.05,1.13],[-2.21,.98],[-2.24,.62],[-2.18,.4],[-2.02,.28]],
  p:[[0,2.355],[.5,2.31],[.76,2.18],[.88,1.92],[.93,1.45],[.93,.3],[.94,-1.0],[.92,-1.7],[.84,-2.1],[.6,-2.22],[0,-2.25]],
  f:[[0,.27],[.84,.27],[.9,.34],[.91,.55],[.94,.8],[.93,.98],[.87,1.08],[.6,1.13],[0,1.15]],
  gs:[[1.32,1.0],[1.0,1.2],[.45,1.53],[0,1.655],[-.9,1.675],[-1.6,1.63],[-1.98,1.55],[-2.08,1.3],[-2.16,1.1],[-2.1,.95],[1.25,.95]],
  gp:[[0,1.45],[.52,1.35],[.77,1.05],[.84,.3],[.84,-.9],[.8,-1.7],[.66,-2.05],[0,-2.18]],gf:[[0,.9],[.91,.9],[.875,1.1],[.735,1.54],[.63,1.64],[0,1.69]]},
 furgo:{z:[-2.5,2.56],H:2.04,W:.98,wh:[1.63,-1.45],R:.335,A:.4,
  s:[[2.28,.22],[2.47,.34],[2.54,.58],[2.5,.86],[2.36,1.0],[2.0,1.1],[1.72,1.2],[1.3,1.56],[.95,1.86],[.55,1.975],[-.5,2.0],[-1.6,2.0],[-2.25,1.98],[-2.43,1.86],[-2.47,1.2],[-2.47,.55],[-2.42,.32],[-2.28,.22]],
  p:[[0,2.55],[.52,2.5],[.8,2.34],[.92,2.05],[.965,1.6],[.97,.3],[.97,-1.4],[.955,-2.2],[.88,-2.43],[.6,-2.48],[0,-2.49]],
  f:[[0,.22],[.85,.22],[.93,.3],[.95,.5],[.98,.78],[.975,1.0],[.95,1.18],[.865,1.78],[.78,1.93],[.6,1.985],[0,2.01]]},
 camper:{z:[-3.3,3.1],H:2.82,W:1.1,wh:[2.17,-1.72],R:.345,A:.405,
  s:[[2.82,.24],[3.0,.36],[3.07,.6],[3.03,.88],[2.88,1.04],[2.5,1.16],[2.22,1.28],[1.85,1.62],[1.5,1.92],[1.1,2.04],[.2,2.06],[-.2,1.9],[-.2,.3],[0,.24]],
  p:[[0,3.08],[.55,3.02],[.83,2.86],[.94,2.56],[.985,2.1],[.99,.5],[.99,-.3],[0,-.32]],
  f:[[0,.24],[.87,.24],[.95,.32],[.97,.52],[1.0,.8],[.995,1.05],[.97,1.24],[.9,1.8],[.82,1.98],[.6,2.04],[0,2.07]],
  gs:[[1.72,2.0],[1.5,2.28],[.95,2.62],[.3,2.74],[-1.4,2.77],[-2.9,2.75],[-3.2,2.62],[-3.27,2.2],[-3.27,.7],[-3.22,.42],[-3.05,.34],[-1.5,.34],[.6,.34],[.86,.5],[.9,1.2],[1.1,1.9]],
  gp:[[0,1.85],[.7,1.7],[1.0,1.3],[1.085,.75],[1.09,0],[1.09,-2.9],[1.03,-3.2],[.8,-3.27],[0,-3.285]],gf:[[0,.34],[1.0,.34],[1.075,.42],[1.09,.8],[1.09,2.3],[1.05,2.6],[.9,2.73],[0,2.79]]},
};
const out={},bufs=[]; let off=0; const push=(a)=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);const o=off;bufs.push(b);off+=b.length;const p=(4-off%4)%4;if(p){bufs.push(Buffer.alloc(p));off+=p;}return[o,a.length];};
for(const [name,c] of Object.entries(SP)){
 const [z0,z1]=[c.z[0]-.15,c.z[1]+.15],X=c.W+.2,Y=c.H+.15; const s=new G2(c.s,z0,z1,-.1,Y),p=new G2(sym(c.p),-X,X,z0,z1),f=new G2(sym(c.f),-X,X,-.1,Y),gs=c.gs&&new G2(c.gs,z0,z1,-.1,Y),gp=c.gp&&new G2(sym(c.gp),-X,X,z0,z1),gf=c.gf&&new G2(sym(c.gf),-X,X,-.1,Y); const van=name==='furgo'||name==='camper';
 const D=(x,y,z)=>{ const x2=x*x; let d=smax(smax(s.at(z+(z>0?.05:-.03)*x2+(van&&y>1.15&&z>0?.1*x2:0),y+(y>.7?.05*x2:0)),p.at(x,z),.07),f.at(x,y),.05); if(gs){ const cam=name==='camper'; let g=smax(smax(gs.at(z+(cam?0:(z>0?.2:-.13)*x2),y+(cam?.02:.06)*x2),gp.at(x,z),cam?.05:.09),gf.at(x,y),cam?.05:.06); d=smin(d,g,cam?.015:.035); }
  const ax=Math.abs(x); for(const w of c.wh){ const r=Math.hypot(y-c.R,z-w); const lip=Math.max(Math.abs(r-c.A-.012)-.02,ax-(c.W-(name==='camper'&&w>0?.1:0))-.004,(c.W-.16)-ax); if(y>c.R-.1) d=smin(d,lip,.035); d=smax(d,-Math.max(r-c.A,(c.W-.36)-ax),.012); } return d; };
 const h=.02,nx=Math.ceil(2*X/h),ny=Math.ceil((Y+.1)/h),nz=Math.ceil((z1-z0)/h),F=new Float32Array((nx+1)*(ny+1)*(nz+1)),id=(i,j,k)=>(k*(ny+1)+j)*(nx+1)+i; for(let k=0;k<=nz;k++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)F[id(i,j,k)]=D(-X+i*h,-.1+j*h,z0+k*h);
 const vi=new Int32Array(nx*ny*nz).fill(-1),V=[],ci=(i,j,k)=>(k*ny+j)*nx+i,E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){ const v=[0,1,2,3,4,5,6,7].map(q=>F[id(i+(q&1),j+((q>>1)&1),k+(q>>2))]); let m=0;for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q; if(m===0||m===255)continue; let a=[0,0,0],n=0;for(const [p0,p1] of E){if((v[p0]<0)===(v[p1]<0))continue;const t=v[p0]/(v[p0]-v[p1]);const A=[p0&1,(p0>>1)&1,p0>>2],B=[p1&1,(p1>>1)&1,p1>>2];for(let e=0;e<3;e++)a[e]+=A[e]+(B[e]-A[e])*t;n++;} vi[ci(i,j,k)]=V.length/3; V.push(-X+(i+a[0]/n)*h,-.1+(j+a[1]/n)*h,z0+(k+a[2]/n)*h); }
 const I=[]; const quad=(a,b,c2,d,fl)=>{ if(fl)I.push(a,c2,b,a,d,c2);else I.push(a,b,c2,a,c2,d); };
 for(let k=1;k<nz;k++)for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){ const o=F[id(i,j,k)]<0; if(o!==(F[id(i+1,j,k)]<0))quad(vi[ci(i,j-1,k-1)],vi[ci(i,j,k-1)],vi[ci(i,j,k)],vi[ci(i,j-1,k)],!o); if(o!==(F[id(i,j+1,k)]<0))quad(vi[ci(i-1,j,k-1)],vi[ci(i-1,j,k)],vi[ci(i,j,k)],vi[ci(i,j,k-1)],!o); if(o!==(F[id(i,j,k+1)]<0))quad(vi[ci(i-1,j-1,k)],vi[ci(i,j-1,k)],vi[ci(i,j,k)],vi[ci(i-1,j,k)],!o); }
 const n=V.length/3,pos=new Float32Array(V),nor=new Float32Array(n*3); const grad=(x,y,z,e=.004)=>[D(x+e,y,z)-D(x-e,y,z),D(x,y+e,z)-D(x,y-e,z),D(x,y,z+e)-D(x,y,z-e)].map(q=>q/(2*e));
 for(let v=0;v<n;v++){ let [x,y,z]=[pos[v*3],pos[v*3+1],pos[v*3+2]]; const o=[x,y,z]; for(let t=0;t<4;t++){const d=D(x,y,z),g=grad(x,y,z),l=g[0]**2+g[1]**2+g[2]**2||1;const m=Math.max(-.01,Math.min(.01,d/l*.8));x-=g[0]*m;y-=g[1]*m;z-=g[2]*m;} if(Math.hypot(x-o[0],y-o[1],z-o[2])<.025){pos[v*3]=x;pos[v*3+1]=y;pos[v*3+2]=z;} const g=grad(pos[v*3],pos[v*3+1],pos[v*3+2],.007),l=Math.hypot(...g)||1;nor.set(g.map(q=>q/l),v*3); }
 // orientación
 { let s0=0;for(let t=0;t<I.length;t+=300){const [a,b,c3]=[I[t],I[t+1],I[t+2]].map(q=>[pos[q*3],pos[q*3+1],pos[q*3+2]]);const u=b.map((q,e)=>q-a[e]),w=c3.map((q,e)=>q-a[e]);const N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];s0+=N[0]*nor[I[t]*3]+N[1]*nor[I[t]*3+1]+N[2]*nor[I[t]*3+2]>0?1:-1;} if(s0<0)for(let t=0;t<I.length;t+=3){const q=I[t+1];I[t+1]=I[t+2];I[t+2]=q;} }
 const ix=new Uint32Array(I); const Lz=c.z[1]-c.z[0]+.1,zc=(c.z[0]+c.z[1])/2,Q=Math.max(2.1,c.H+.1); const lods=[]; for(const [tg,er] of [[van?9000:10500,.0018],[1500,.02]]){ const [li,e]=MS.simplifyWithAttributes(ix,pos,3,nor,3,[.35,.35,.35],null,tg*3,er,[]); const key=new Map(),op=[],on=[],ou=[],oi=[]; for(let t=0;t<li.length;t+=3){ const T=[li[t],li[t+1],li[t+2]]; const a=[0,1,2].map(e2=>T.reduce((q,v)=>q+nor[v*3+e2],0)/3); const under=a[1]<-.75; let pr=Math.abs(a[0])>.62&&Math.abs(a[0])>Math.abs(a[2])*.9?0:a[2]>=0?1:2; const cy=T.reduce((q,v)=>q+pos[v*3+1],0)/3,cz=T.reduce((q,v)=>q+pos[v*3+2],0)/3,cx=T.reduce((q,v)=>q+pos[v*3],0)/3; let well=false;for(const w of c.wh)if(Math.hypot(cy-c.R,cz-w)<c.A+.006&&Math.abs(a[0])<.8||(Math.hypot(cy-c.R,cz-w)<c.A&&Math.abs(cx)<c.W-.3))well=true; if(under||well)pr=3; else for(const w of c.wh)if(Math.hypot(cy-c.R,cz-w)<c.A+.075&&Math.abs(cx)>c.W-.22&&cy<c.R+c.A+.06)pr=0; if(name==="camper"&&pr===1&&cz<1.25&&cy<2.12&&Math.abs(cx)>.6)pr=4; if(pr===1&&cz<c.z[0]*.1&&a[1]<.9&&false)pr=2; for(const v of T){const k=v*8+pr;let q=key.get(k);if(q===undefined){q=op.length/3;key.set(k,q);const [x,y,z]=[pos[v*3],pos[v*3+1],pos[v*3+2]];op.push(x,y,z);on.push(...[0,1,2].map(e2=>Math.round(nor[v*3+e2]*127)),0);let u,w; if(pr===0){u=.5-(z-zc)/Lz;w=.5+y/Lz;} else if(pr===1){u=.25+x/Q*.5;w=y/Q*.5;} else if(pr===2){u=.75-x/Q*.5;w=y/Q*.5;} else {u=(pr===4?4.5:1.5)/16;w=.008;} ou.push(Math.round(u*65535),Math.round(w*65535));}oi.push(q);} }
  lods.push({n:op.length/3,p:push(new Float32Array(op)),nr:push(new Int8Array(on)),uv:push(new Uint16Array(ou)),i:push(new Uint16Array(oi))}); console.log(name,'orig',I.length/3,'→',oi.length/3,'tris',op.length/3,'v err',e.toFixed(4)); }
 out[name]={z:c.z,H:c.H,W:c.W,wh:c.wh,R:c.R,A:c.A,Lz,zc,Q,lods};
}
const hd=Buffer.from(JSON.stringify(out)),pd=(4-hd.length%4)%4,pre=Buffer.alloc(4);pre.writeUInt32LE(hd.length+pd);fs.writeFileSync(P+'coches.bin',Buffer.concat([pre,hd,Buffer.alloc(pd,32),...bufs]));console.log((fs.statSync(P+'coches.bin').size/1024|0)+'K');
