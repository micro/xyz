float depth=-100.;
vec3 col;
void star(float r,float rad,vec3 color){
 vec3 c=r*vec3(cos(phase),0.,sin(phase)),n;
 float d=length(O-c+Z*dot(c,Z))/rad;
 float t=sphere(c,rad,n);
 if(t>depth){
  float g=fbm(n.xy*12.+n.z*3.+phase*.25);
  float face=max(0.,dot(n,Z));
  col=color*(.89+.5*g)+pow(face,1.4)*(.22+.48*g);
  depth=t;
 }else if(depth<-99.||dot(c,Z)>depth){
  col+=color*(.58*exp(-2.8*abs(d-1.))+.37*exp(-.47*d));
 }
}
void main(){
 col=sky();
 float r=b*.14/(1.+a);
 vec3 blue=vec3(.25,.63,1.),gold=vec3(1.,.39,.085);
 if(abs(Z.y)>.001){
  vec3 p=O-Z*(O.y/Z.y);
  float d=length(p);
  float w=scale/min(size.x,size.y);
  float f=fract((atan(p.z,p.x)-phase)/(2.*PI));
  col+=blue*exp(-abs(d-r)/w)*(.32+.65*f);
  col+=gold*exp(-abs(d-a*r)/w)*(.4+.6*fract(f+.5));
 }
 vec2 v=abs(vec2(dot(O,X),dot(O,Y)));
 if(min(v.x,v.y)<max(.007,scale/size.y)&&max(v.x,v.y)<.072)col=vec3(.92);
 star(-a*r,.14,gold);
 star(r,.16+.019*a,blue);
 gl_FragColor=vec4(col,1.);
}
