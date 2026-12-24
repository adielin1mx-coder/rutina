/*
 * Atmósfera en WebGL: un solo programa con cinco materiales. Se pinta en un lienzo pequeño aparte y se copia a la capa
 * que toque de la escena, así el humo puede ir detrás o delante de cualquier dibujo. Sin WebGL no pinta nada: la escena
 * conserva sus trazos y el fondo SVG.
 */
export interface AirOptions {
  kind: 'smoke' | 'fire' | 'swirl' | 'water' | 'rays';
  /** Tres colores, del más claro o caliente al más oscuro. */
  colors: [string, string, string];
  alpha?: number;
  /** Cuánto llena, de 0 a 1. */
  density?: number;
  scale?: number;
  speed?: number;
  /** Altura desde abajo (0 a 1); en remolinos y rayos, el radio. */
  size?: number;
  /** Centro, de 0 a 1. */
  x?: number;
  y?: number;
  seed?: number;
  blend?: GlobalCompositeOperation;
  /** Segundos propios, si no se quiere el tiempo de la escena. */
  t?: number;
}

const KINDS = ['smoke', 'fire', 'swirl', 'water', 'rays'];
const FRAG = `precision mediump float;
uniform vec2 R;uniform float T,K,D,S,V,H,E;uniform vec2 O;uniform vec3 A,B,C;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return v;}
void main(){
 vec2 u=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=vec2(u.x*asp,u.y);vec2 o=vec2(O.x*asp,1.-O.y);vec3 c=A;float a=0.;
 if(K<.5){ // humo que sube y se enrosca
  vec2 q=p*S+E;q.y-=T*V;vec2 w=vec2(fb(q+T*.12),fb(q+5.2-T*.1));float v=fb(q+w*1.9);
  float m=H>0.?1.-u.y/H:1.+length((p-o))/H; // H negativo: nube redonda
  a=smoothstep(1.-D,1.45-D,v+m*.75);float l=fb(q+w*1.9+vec2(.12,.16));
  c=mix(C,B,smoothstep(.25,.6,v));c=mix(c,A,clamp((v-l)*3.+.35+w.x*.25,0.,1.));
 }else if(K<1.5){ // fuego
  vec2 q=vec2(p.x*S,p.y*S*.62-T*V)+E;float w=fb(q*1.3);float v=fb(q+vec2(w*1.4,w*.6));float f=v*1.55+D-.35-u.y/H;
  a=smoothstep(.3,.52,f);c=mix(C,B,smoothstep(.38,.72,f));c=mix(c,A,smoothstep(.75,1.15,f));
 }else if(K<2.5){ // remolino
  vec2 q=p-o;float r=length(q)/H;float g=T*V+1.6/(r+.28);mat2 m=mat2(cos(g),sin(g),-sin(g),cos(g));q=m*q/H;
  float v=fb(q*S+E);float w=fb(q*S*2.3+v*2.+E);float b=smoothstep(.9,.25,abs(r-.52)*1.6)+smoothstep(.42,.0,r)*.7;
  float f=(v*.7+w*.5)*b;a=smoothstep(.62-D*.45,.95-D*.45,f)*smoothstep(1.08,.72,r);c=mix(C,B,smoothstep(.3,.55,f));c=mix(c,A,smoothstep(.55,.8,f));
 }else if(K<3.5){ // agua con cresta de espuma
  float y=H+.022*sin(p.x*S+T*V)+.014*sin(p.x*S*2.3-T*V*1.4+E)+.02*(fb(vec2(p.x*S*.8+T*V*.3,E))-.5);float d=y-u.y;
  float v=fb(vec2(p.x*S*1.4+T*V*.25,d*S*3.4-T*V*.12)+E);float r=1.-abs(2.*v-1.);
  a=smoothstep(0.,.006,d)*D;c=mix(B,C,clamp(d*2.6,0.,1.));c=mix(c,A,pow(r,9.)*.55*exp(-d*3.));
  float e=smoothstep(.05,.0,d)*smoothstep(.0,.004,d)*smoothstep(.3,.62,fb(vec2(p.x*S*5.+T,d*60.)));c=mix(c,A,e);a=max(a,e*D);
 }else{ // haces de luz
  vec2 q=p-o;float r=length(q);float g=atan(q.y,q.x);float v=n(vec2(g*S+E,T*V))*.6+n(vec2(g*S*2.7-E,T*V*1.3))*.4;
  a=smoothstep(.62-D*.4,.95-D*.3,v)*smoothstep(H,0.,r);c=mix(B,A,smoothstep(H*.6,0.,r));
 }
 gl_FragColor=vec4(c*a,a);}`;

type Gl = { c: HTMLCanvasElement; gl: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null> };
let shared: Gl | null | undefined;

function setup(): Gl | null {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(p, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    // El sistema puede quitar el contexto: se vuelve a crear en el siguiente uso.
    c.addEventListener('webglcontextlost', () => (shared = undefined));
    return { c, gl, u: Object.fromEntries([...'RTKDSVHEOABC'].map((n) => [n, gl.getUniformLocation(p, n)])) };
  } catch {
    return null;
  }
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

export function air(g: CanvasRenderingContext2D, w: number, h: number, time: number, q: number, o: AirOptions) {
  const alpha = o.alpha ?? 1;
  if (alpha <= 0.01) return;
  shared ??= setup();
  if (!shared) return;
  const { c, gl, u } = shared;
  const k = Math.min(1, (300 * q) / Math.min(w, h));
  const W = Math.max(2, Math.round(w * k));
  const H = Math.max(2, Math.round(h * k));
  if (c.width !== W || c.height !== H) {
    c.width = W;
    c.height = H;
  }
  gl.viewport(0, 0, W, H);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(u.R, W, H);
  gl.uniform1f(u.T, (o.t ?? time) % 600);
  gl.uniform1f(u.K, KINDS.indexOf(o.kind));
  gl.uniform1f(u.D, o.density ?? 0.5);
  gl.uniform1f(u.S, o.scale ?? 3);
  gl.uniform1f(u.V, o.speed ?? 0.4);
  gl.uniform1f(u.H, o.size ?? 0.6);
  gl.uniform1f(u.E, o.seed ?? 0);
  gl.uniform2f(u.O, o.x ?? 0.5, o.y ?? 0.5);
  gl.uniform3f(u.A, ...rgb(o.colors[0]));
  gl.uniform3f(u.B, ...rgb(o.colors[1]));
  gl.uniform3f(u.C, ...rgb(o.colors[2]));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.save();
  g.globalAlpha *= Math.min(1, alpha);
  if (o.blend) g.globalCompositeOperation = o.blend;
  g.imageSmoothingEnabled = true;
  g.drawImage(c, 0, 0, w, h);
  g.restore();
}
