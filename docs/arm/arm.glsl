#version 300 es
// The record player's arm, rebuilt from the one in gold.webp.
// Units are photo pixels at the spindle. x right, y up, z towards the viewer, y = 0 is the record.
precision highp float;
uniform vec4 view;      // left, top, width, height in photo pixels
uniform vec2 size;      // output pixels
uniform float swing;    // degrees, 0 points at the viewer, positive goes over the record
uniform int mode;       // 0 arm with its shadow, 1 base only
uniform float seed;
out vec4 result;
const float PI=3.14159265, E=radians(16.3), D=2105.;
const vec3 pivot=vec3(188.,-14.,-104.);
uint state;
float rnd(){state=state*747796405u+2891336453u;uint w=((state>>((state>>28u)+4u))^state)*277803737u;return float((w>>22u)^w)/4294967295.;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec2 rz,float r,float h,float e){vec2 d=abs(vec2(rz.x,rz.y))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float rod(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,l=b-a;float t=clamp(dot(q,l)/dot(l,l),0.,1.);return length(q-l*t)-mix(r1,r2,t);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// materials: 1 dark metal, 2 champagne, 3 screw, 4 darker plastic
vec2 armMap(vec3 w){
  vec3 q=w-vec3(pivot.x,8.5,pivot.z);float s=sin(radians(swing)),c=cos(radians(swing));
  vec3 p=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);               // z runs along the arm
  vec2 d=vec2(cyl(vec2(length(p.xy),p.z+15.),15.6,17.,1.6),1.);
  d.x=max(d.x,-(length(vec2(length(p.xy)-15.9,p.z+6.))-.8)); // groove in the weight
  d=U(d,vec2(cyl(vec2(length(p.xy),p.z-4.),8.6,5.,1.),4.));
  d=U(d,vec2(rod(p,vec3(0,0,4),vec3(0,2.8,204),5.4,4.7),1.));
  vec3 h=p-vec3(0,2.9,200);float o=radians(-21.);h.xz=mat2(cos(o),sin(o),-sin(o),cos(o))*h.xz;
  float taper=mix(5.,11.,smoothstep(0.,22.,h.z));
  d=U(d,vec2(box(vec3(h.x*11./taper,h.y,h.z-19.),vec3(11.,1.9,22.),1.2)*.55,1.));
  d=U(d,vec2(box(h-vec3(0,-3.6,30.),vec3(7.6,2.6,11.),.6),4.));
  d=U(d,vec2(box(h-vec3(0,-7.6,34.),vec3(7.9,3.7,10.5),.8),2.));
  d=U(d,vec2(cyl(vec2(length(h.xz-vec2(-6.,31.)),h.y-2.),1.7,1.2,.4),3.));
  d=U(d,vec2(cyl(vec2(length(h.xz-vec2(6.,31.)),h.y-2.),1.7,1.2,.4),3.));
  d=U(d,vec2(box(h-vec3(0,1.6,31.),vec3(3.6,.8,1.6),.3),4.));
  d=U(d,vec2(rod(h,vec3(9.,0,24.),vec3(20.,1.,25.),1.3,1.),1.));
  d=U(d,vec2(rod(h,vec3(0,-9.5,40.),vec3(0,-11.6,43.),.6,.4),3.));
  return d;
}
vec2 baseMap(vec3 w){
  vec3 q=w-pivot;
  vec2 d=vec2(cyl(vec2(length(q.xz),q.y+3.8),35.5,3.8,.9),1.);
  d=U(d,vec2(cyl(vec2(length(q.xz),q.y-3.5),13.,3.5,1.),4.));
  d=U(d,vec2(cyl(vec2(length(q.xz),q.y-6.),9.5,8.,1.),1.));
  return d;
}
vec2 map(vec3 p){return mode==1?baseMap(p):armMap(p);}
float solid(vec3 p){return min(armMap(p).x,mode==1?baseMap(p).x:1e3);}
vec3 normal(vec3 p){vec2 e=vec2(.05,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float open(vec3 o,vec3 d,float far){float t=.4;for(int i=0;i<48;i++){float h=mode==1?baseMap(o+d*t).x:armMap(o+d*t).x;if(h<.02)return 0.;t+=max(h,.12);if(t>far)break;}return 1.;}
const vec3 sun=normalize(vec3(-1.,.62,.12));
vec3 sunRay(){vec3 u=normalize(cross(sun,vec3(0,1,0))),v=cross(u,sun);float a=2.*PI*rnd(),r=.24*sqrt(rnd());return normalize(sun+(u*cos(a)+v*sin(a))*r);}
vec3 sky(vec3 d){ // the room: glowing window on the left, brown wall behind, dim room in front
  vec3 c=mix(vec3(.018,.013,.010),vec3(.135,.10,.07),smoothstep(-.1,.7,d.y));
  c*=mix(1.,.45,smoothstep(0.,.9,d.z));
  c+=vec3(6.6,4.3,2.35)*smoothstep(.70,.96,dot(d,normalize(vec3(-1.,.34,.05))));
  c+=vec3(.34,.25,.165)*smoothstep(.86,.99,dot(d,normalize(vec3(-.3,.8,.45))));
  c+=vec3(4.6,3.,1.6)*smoothstep(.945,.99,dot(d,normalize(vec3(-.34,.02,-.94)))); // sunlit patch of wall
  if(d.y<-.05)c*=mix(1.,.18,smoothstep(-.05,-.3,d.y));
  return c;
}
vec3 around(vec3 n,float k){float a=2.*PI*rnd(),z=pow(rnd(),1./(k+1.)),r=sqrt(1.-z*z);vec3 u=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),v=cross(n,u);return normalize(u*cos(a)*r+v*sin(a)*r+n*z);}
void main(){
  state=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(seed*26699.)|1u;for(int i=0;i<3;i++)rnd();
  vec4 sum=vec4(0);const int N=6;
  for(int s=0;s<N;s++){
    vec2 px=(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)+vec2(rnd(),rnd())-.5)/size*view.zw+view.xy-vec2(983.,587.);
    vec3 n0=vec3(0,sin(E),cos(E)),up=vec3(0,cos(E),-sin(E));
    vec3 o=n0*D,d=normalize(vec3(px.x,0,0)-up*px.y-n0*D);
    float t=D-420.;vec2 h;bool hit=false;
    for(int i=0;i<110;i++){h=map(o+d*t);if(h.x<.015){hit=true;break;}t+=h.x*.9;if(t>D+420.)break;}
    if(hit){
      vec3 p=o+d*t,n=normal(p);p+=n*.08;
      vec3 alb=vec3(.0030,.0023,.0018),f0=vec3(.11,.09,.07);float gloss=26.,m=h.y;
      if(m>3.5){alb=vec3(.0015);f0=vec3(.05);gloss=20.;}
      else if(m>2.5){alb=vec3(.05);f0=vec3(.95,.86,.72);gloss=60.;}
      else if(m>1.5){alb=vec3(.115,.09,.062);f0=vec3(.44,.36,.26);gloss=8.;}
      vec3 c=vec3(0),l=sunRay();
      c+=alb*vec3(6.4,4.1,2.2)*max(dot(n,l),0.)*open(p,l,300.);
      vec3 a=around(n,1.);c+=alb*1.6*sky(a)*(.25+.75*open(p,a,60.));
      vec3 r=around(reflect(d,n),gloss*3.);float f=pow(1.-max(dot(n,-d),0.),5.);
      if(dot(r,n)>0.)c+=(f0+(1.-f0)*f*.55)*sky(r)*mix(.2,1.,open(p,r,120.));
      sum+=vec4(pow(c/(1.+c*.28),vec3(1./2.2)),1.);
    }else{
      // soft shadow on whatever lies below: record, base plate or plinth
      float shade=0.;
      for(int k=0;k<3;k++){float y=k==0?0.:k==1?-14.:-24.;float q=(y-o.y)/d.y;vec3 p=o+d*q;
        bool on=k==0?length(p.xz)<142.:k==1?length(p.xz-pivot.xz)<35.5:true;
        if(!on)continue;
        if(k==1&&mode==1)continue;
        p.y+=.1;float edge=k==2?1.-smoothstep(212.,232.,p.x-(p.z+30.)*.04):1.;shade=.5*edge*(1.-open(p,sunRay(),120.));vec3 a=around(vec3(0,1,0),1.);shade=max(shade,.5*edge*(1.-open(p,a,34.)));break;}
      sum.a+=shade;
    }
  }
  result=sum/float(N);
}
