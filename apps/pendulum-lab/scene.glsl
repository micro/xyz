vec3 col;
float depth=-100.;
void metal(vec3 p,float r,vec3 tint){
 vec3 n;
 float t=sphere(p,r,n);
 if(t<=depth)return;
 depth=t;
 vec3 ref=reflect(-Z,n);
 float rim=pow(1.-max(dot(n,Z),0.),2.);
 float strip=smoothstep(.82,.96,sin(ref.x*4.+ref.y*2.));
 col=tint*(.25+.37*ref.y+.55*strip+.25*abs(ref.z))+.16*tint;
 col+=pow(max(dot(ref,normalize(vec3(-.4,.8,.55))),0.),18.)*vec3(1.,.93,.8)+rim*.64;
}
void rod(vec3 p,vec3 q,float r){
 vec3 d=q-p,v=d-Z*dot(d,Z),w=O-p;
 float t=clamp(dot(w,v)/max(.00001,dot(v,v)),0.,1.);
 metal(p+d*t,r,vec3(.65,.81,.9));
}
void main(){
 vec3 bg=sky();
 col=bg*.13+vec3(.018,.055,.09)+vec3(.04,.14,.18)*exp(-length(O+Y*.8));
 float angle=.244*cos(phase),len=a*.1;
 vec3 top=vec3(0,.9,0),bob=top+len*vec3(sin(angle),-cos(angle),0.);
 if(abs(Z.z)>.001){
  vec3 p=O-Z*O.z/Z.z-top;
  float d=length(p),t=atan(p.x,-p.y);
  if(abs(t)<.25&&abs(d-len)<.009)col+=vec3(.09,.48,.48);
  if(abs(t)<.255&&abs(d-len-.075)<.035&&cos(t*128.)>.88)col+=.37;
  if(abs(p.x)<.004&&p.y<0.&&p.y>-2.2&&sin(p.y*55.)>.0)col+=.18;
 }
 if(abs(Z.y)>.01){
  vec3 p=O-Z*(O.y+1.48)/Z.y;
  vec2 grid=abs(fract(p.xz*2.+.5)-.5);
  if(min(grid.x,grid.y)<.011)col+=vec3(.09,.33,.32)*exp(-.38*length(p));
  col*=1.-.7*exp(-6.*length(p.xz-bob.xz));
 }
 rod(vec3(-1.,.9,0.),vec3(1.,.9,0.),.045);
 rod(top,bob,.015);
 metal(top,.084,vec3(.38,.94,.85));
 metal(bob,.21,vec3(1.,.64,.23));
 gl_FragColor=vec4(col,1.);
}
