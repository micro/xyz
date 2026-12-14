float opacity(float r){
 float grain=.72+.18*sin(137.*r)+.1*sin(211.*r);
 if(r<1.19||r>2.33)return 0.;
 if(r<1.52)return .39*grain;
 if(r>1.95&&r<2.04)return .06;
 if(abs(r-2.26)<.012)return .12;
 return grain*(r>2.04?.82:1.16);
}
void main(){
 vec3 col=sky(),n;
 float h=radians(a);
 vec3 sun=normalize(vec3(-.88*cos(h),sin(h),.475*cos(h)));
 float depth=sphere(vec3(0),1.,n);
 if(depth>-99.){
  float lat=n.y+.024*fbm(vec2(atan(n.z,n.x)+phase,n.y*12.));
  float grain=fbm(vec2(atan(n.z,n.x)+phase,lat*80.));
  float bands=.48+.15*sin(lat*17.)+.1*sin(lat*48.)+.38*grain;
  vec3 cloud=mix(vec3(.56,.29,.17),vec3(1.,.91,.69),bands);
  cloud=mix(cloud,vec3(.48,.62,.68),smoothstep(.6,1.,abs(lat))*.76);
  float lighting=pow(max(dot(n,sun),0.),.55);
  if(sun.y*n.y<0.)lighting*=1.-.85*opacity(length(n-n.y/sun.y*sun));
  col=cloud*(.105+1.09*lighting)+.025;
  col+=pow(1.-max(dot(n,Z),0.),3.)*vec3(.42,.56,.67)*(.2+lighting);
 }else{
  col+=vec3(.22,.33,.49)*exp(-26.*abs(length(O)-1.))*(.5+.4*dot(normalize(O),sun));
 }
 if(abs(Z.y)>.0001){
  float t=-O.y/Z.y;
  vec3 p=O+t*Z;
  float r=length(p);
  if(t>depth&&r>1.19&&r<2.33){
   float light=abs(sun.y);
   float shadow=smoothstep(.97,1.02,length(p-max(dot(-p,sun),0.)*(-sun)));
   vec3 ice=mix(vec3(.66,.51,.4),vec3(1.,.93,.81),.5+.42*sin(r*17.)+.08*sin(r*124.));
   col=mix(col,ice*(.09+1.23*sqrt(light)*shadow),min(1.,opacity(r)*1.22));
  }
 }
 gl_FragColor=vec4(col,1.);
}
