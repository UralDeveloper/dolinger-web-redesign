/* Отрисовка листов. Один лист = прямоугольник с картинкой, изгибом, тенью и туманом.
   Координаты экранные: x вправо, y вниз, z к зрителю, единица = пиксель. */
const Sheets=(()=>{
  const cv=$('#gl');let gl=null;
  try{gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})}catch(e){}
  if(!gl){document.documentElement.classList.add('no-gl');return null}
  const VS=`#version 300 es
  in vec2 a;uniform vec2 size,view;uniform float pad,bend,cam;uniform vec3 pos,rot;out vec2 q;out float lit;
  void main(){
    q=a*(size+2.*pad);float X=q.x,Z=0.,t=0.;
    if(abs(bend)>.001){float k=bend/size.x;t=q.x*k;X=sin(t)/k;Z=(cos(t)-1.)/k;}
    vec3 p=vec3(X,q.y,Z),n=vec3(sin(t),0.,cos(t));
    float s=sin(rot.y),c=cos(rot.y);p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);
    s=sin(rot.x);c=cos(rot.x);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);
    s=sin(rot.z);c=cos(rot.z);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);
    p+=vec3(pos.x-view.x*.5,view.y*.5-pos.y,pos.z);
    lit=abs(n.z);
    gl_Position=vec4(p.x*2.*cam/view.x,p.y*2.*cam/view.y,0.,cam-p.z);
  }`;
  const FS=`#version 300 es
  precision highp float;in vec2 q;in float lit;uniform vec2 size;uniform float pad,alpha,fog,gray,rad;uniform sampler2D tex;out vec4 o;
  float sd(vec2 p){vec2 d=abs(p)-size*.5+rad;return length(max(d,0.))+min(max(d.x,d.y),0.)-rad;}
  void main(){
    float d=sd(q),aa=max(fwidth(d),.001),inn=clamp(.5-d/aa,0.,1.);
    vec2 uv=clamp(q/size+.5,0.,1.);uv.y=1.-uv.y;if(gl_FrontFacing)uv.x=1.-uv.x;
    vec3 c=texture(tex,uv).rgb;
    float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(.16+.84*l),gray);
    c*=1.-.15*(1.-smoothstep(0.,aa*1.3,abs(d+aa*.7)));
    c*=mix(1.,lit,.22);
    c=mix(c,vec3(1.),fog);
    float s=max(1.-max(sd(q+vec2(0.,pad*.22)),0.)/(pad*.76),0.);s=.2*s*s*s*(1.-fog);
    o=vec4(c*inn,inn+(1.-inn)*s)*alpha;
  }`;
  const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};
  const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const U={};['size','view','pad','bend','cam','pos','rot','alpha','fog','gray','rad'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  const SX=14,v=[];for(let i=0;i<=SX;i++)v.push(i/SX-.5,-.5,i/SX-.5,.5);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  const A=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(A);gl.vertexAttribPointer(A,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
  const ani=gl.getExtension('EXT_texture_filter_anisotropic');
  const tex=[];
  const load=(i,src)=>{const t=tex[i]||(tex[i]=gl.createTexture());gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(ani)gl.texParameterf(gl.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,8)};
  let W=0,H=0,cam=1500;
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;const r=Math.min(devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;gl.viewport(0,0,cv.width,cv.height);cam=Math.max(1100,H*1.6)};
  /* поза: [x,y,z, rx,ry,rz, ширина, изгиб, видимость, туман, серость] */
  let last=[];
  const draw=poses=>{
    gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.view,W,H);gl.uniform1f(U.cam,cam);
    last=poses.map((p,i)=>i).filter(i=>poses[i][8]>.004&&tex[i]&&poses[i][2]<cam-80).sort((a,b)=>poses[a][2]-poses[b][2]);
    for(const i of last){const p=poses[i],w=p[6],h=w*.5625;
      gl.uniform2f(U.size,w,h);gl.uniform1f(U.pad,w*.16);gl.uniform1f(U.rad,Math.max(2,w*.018));gl.uniform1f(U.bend,p[7]);
      gl.uniform3f(U.pos,p[0],p[1],p[2]);gl.uniform3f(U.rot,p[3],p[4],p[5]);gl.uniform1f(U.alpha,p[8]);gl.uniform1f(U.fog,p[9]);gl.uniform1f(U.gray,p[10]);
      gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.drawArrays(gl.TRIANGLE_STRIP,0,(SX+1)*2)}
  };
  /* какой лист под точкой экрана */
  const corner=(p,ax,ay)=>{const w=p[6];let X=ax*w,Y=ay*w*.5625,Z=0,k=p[7];if(Math.abs(k)>.001){const r=w/k;Z=(Math.cos(ax*k)-1)*r;X=Math.sin(ax*k)*r}
    let s=Math.sin(p[4]),c=Math.cos(p[4]);[X,Z]=[X*c+Z*s,Z*c-X*s];s=Math.sin(p[3]);c=Math.cos(p[3]);[Y,Z]=[Y*c-Z*s,Y*s+Z*c];s=Math.sin(p[5]);c=Math.cos(p[5]);[X,Y]=[X*c-Y*s,X*s+Y*c];
    const m=cam/(cam-p[2]-Z);return [W/2+(X+p[0]-W/2)*m,H/2-(Y+H/2-p[1])*m]};
  const pick=(poses,x,y)=>{for(let j=last.length;j--;){const p=poses[last[j]];if(!p||p[8]<.5||p[9]>.7)continue;
      const c=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(a=>corner(p,...a));let pos=0,neg=0;
      for(let k=0;k<4;k++){const a=c[k],b=c[(k+1)%4],s=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);s>0?pos++:neg++}
      if(!pos||!neg)return last[j]}
    return -1};
  return {load,size,draw,pick,has:i=>!!tex[i]};
})();
