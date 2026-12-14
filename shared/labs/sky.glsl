precision highp float;
uniform vec2 size;
uniform float scale,yaw,pitch,phase,a,b;
const float PI=3.14159265;
vec3 X,Y,Z,O;
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
 return .55*noise(p)+.27*noise(p*2.12)+.13*noise(p*4.32)+.05*noise(p*9.);
}
float stars(vec2 p,float r){
 float h=hash(floor(p));
 vec2 f=fract(p)-.2-.6*vec2(hash(floor(p)+3.),hash(floor(p)-9.));
 return smoothstep(.86,1.,h)*exp(-dot(f,f)*r);
}
vec3 sky(){
 X=vec3(cos(yaw),0.,-sin(yaw));
 Z=vec3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
 Y=cross(Z,X);
 vec2 uv=(gl_FragCoord.xy-.5*size)/min(size.x,size.y);
 O=(uv.x*X+uv.y*Y)*scale;
 vec2 p=uv+vec2(yaw,-pitch)*.26;
 float dust=fbm(p*5.+fbm(p*3.));
 float band=exp(-5.*abs(p.y-.46*p.x+.23+dust*.38));
 vec3 c=vec3(.012,.022,.055)+band*dust*vec3(.20,.25,.41)+vec3(.024,.042,.076)*dust;
 c+=vec3(.67,.81,1.)*(stars(p*65.,230.)+.58*stars(p*147.,125.))+stars(p*21.,300.)*vec3(1.,.88,.7);
 return c;
}
// Nearest intersection with an orthographic ray pointing along -Z.
float sphere(vec3 center,float r,out vec3 n){
 vec3 d=O-center;
 float t=dot(d,Z);
 vec3 h=d-Z*t;
 float k=r*r-dot(h,h);
 n=(h+Z*sqrt(max(0.,k)))/r;
 return k<0.?-100.:sqrt(k)-t;
}
