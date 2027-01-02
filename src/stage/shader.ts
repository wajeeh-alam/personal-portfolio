export const vertex = `
attribute vec2 a;uniform vec2 R;uniform vec4 box,src;uniform float lift;varying vec2 P,uv;
void main(){P=box.xy+a*box.zw;uv=src.xy+a*src.zw;gl_Position=vec4((P.x/R.x)*2.-1.,((P.y)/lift)*2.-1.,0.,1.);}`

const shared = `
precision highp float;
uniform vec2 R;uniform vec3 C[8],sun;varying vec2 P,uv;
vec3 air(float y){float g=clamp(y/R.y,0.,1.);return g>.5?mix(C[1],C[0],(g-.5)*2.):mix(C[2],C[1],g*2.);}`

/** Sky, stars and the light. All positions are css px from the bottom left. */
export const skyFragment = `${shared}
uniform float T,stars,texel;uniform vec4 calm;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec3 c=air(P.y);vec2 cell=floor(P/3.);float st=h2(cell);
 if(stars>0.&&st>.9978&&P.y>R.y*.22)c=mix(c,vec3(1),stars*smoothstep(.75,1.1,length((P/R-calm.xy)/calm.zw))*(.4+.6*abs(sin(T*.8+st*9e3))));
 if(sun.z>0.){vec2 q=(floor(P/texel)+.5)*texel;float d=length(q-sun.xy*R)/(sun.z*R.y);
  // light is added to the sky, never mixed in, so the glow brightens it instead of greying it
  float glow=(d<1.3?.6:d<1.75?.32:d<2.35?.14:0.)+.34*exp(-d*.4);
  c=1.-(1.-c)*(1.-C[7]*min(glow,.9));
  if(d<1.)c=d<.88?mix(C[7],vec3(1),.62):mix(C[7],vec3(1),.12);}
 gl_FragColor=vec4(c,1.);}`

/**
 * One cloud. A pixel is lit when a few steps towards the sun already leave the cloud, so every
 * band of light repeats the outline and turns with the sun. Worked out once per sprite pixel.
 */
export const cloudFragment = `${shared}
uniform sampler2D map;uniform vec2 atlas,M;uniform vec4 box,src,K,calm;uniform vec3 bands;uniform float haze,push,foot,strip;
float solid(vec2 v){v=floor(v);if(v.y>=src.y+src.w)return 0.;if(v.y<foot)return strip;if(strip<.5&&(v.x<src.x||v.x>=src.x+src.z))return 0.;return texture2D(map,(v+.5)/atlas).a;}
void main(){
 vec2 at=floor(uv);at.y=max(at.y,foot);
 vec4 s=texture2D(map,(at+.5)/atlas);if(s.a<.5)discard;
 vec2 cell=floor(uv)+.5,p=box.xy+(cell-src.xy)*box.zw/src.zw;
 vec2 L=(sun.xy*R-p)/R.y;L=normalize(vec2(clamp(L.x,-1.,1.)*.75,max(L.y,0.)+.55));
 vec3 c=solid(cell+L*bands.x)<.5?C[3]:solid(cell+L*bands.y)<.5?C[4]:solid(cell+L*bands.z)<.5?C[5]:C[6];
 if(strip<.5&&solid(cell-vec2(0.,2.))<.5)c=C[5];
 vec3 n;n.xy=(s.rg*255.-128.)/127.;n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));
 vec2 d=M-p;float ki=exp(-dot(d,d)/(R.y*R.y*.018))*push*clamp(dot(n,normalize(vec3(d/R.y*5.,.7)))*.75+.35,0.,1.);
 float far=length(p-K.xy)-K.z;float ring=exp(-far*far/(R.y*R.y*.012))*K.w;float warm=max(ki,ring);
 c=mix(c,vec3(1.,.84,.36),warm>.72?.72:warm>.5?.48:warm>.3?.24:0.);
 vec2 e=(p/R-calm.xy)/calm.zw;float veil=1.-smoothstep(.72,1.25,length(e));veil=max(veil*.86,smoothstep(.84,.93,p.y/R.y)*.8);
 gl_FragColor=vec4(mix(c,air(p.y),max(haze,veil*(1.-strip))),1.);}`

/**
 * The aura hugs his outline, as in the old fighting games: 'shape' holds the distance to the
 * sprites, and every tooth of flame climbs straight up from the edge below it.
 */
export const auraVertex = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0.,1.);}'
export const auraFragment = `
precision highp float;uniform vec2 R;uniform float T,power;uniform sampler2D shape;varying vec2 v;
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float away(vec2 p){return (1.-texture2D(shape,p/R).a)*24.;}
float teeth(float x,float size,float seed){float u=x/size,k=floor(u),d=abs(fract(u)*2.-1.);
 float beat=.62+.38*sin(T*(10.+6.*h1(k+seed))+k*2.4+seed);return (1.-d)*beat*(.45+.55*h1(k*1.7+seed));}
void main(){
 vec2 p=floor(v*R)+.5;float hug=5.5*power,f=-1.;
 for(int i=0;i<22;i++){float s=float(i)*1.7;
  float x=p.x+sin(T*8.-s*.16+p.x*.05)*s*.045;
  float tall=(3.+34.*max(teeth(x,13.,1.),teeth(x+5.,8.,7.)*.72))*power;
  if(s>tall)continue;
  float reach=hug*(1.-s/tall*.96);
  f=max(f,(reach-away(vec2(x,p.y-s)))/5.5);}
 if(f<=0.)discard;
 vec4 c=f<.24?vec4(1.,.66,.1,1.):f<.56?vec4(1.,.87,.28,1.):vec4(1.,.98,.8,1.);
 gl_FragColor=c;}`
