const lab={
 category:'Orbital mechanics',color:'#9edfff',pitch:.58,scale:6.2,
 controls:[['Blue star mass',1,8,3,v=>v+' M☉'],['Separation',5,20,15,v=>(v/10).toFixed(1)+' AU']],
 measure:'Orbital period',metric:(a,b)=>Math.round(365.25*Math.sqrt((b/10)**3/(a+1)))+' days',
 speed:(a,b)=>2*PI/(12*sqrt((b/10)**3/(a+1))),
 question:'Which star moves farther?',
 lesson:'The orange star has one solar mass. Raise the blue star’s mass and watch its orbit shrink towards the cross marking their shared centre of mass. Separate the stars and they take longer to orbit. One AU is roughly the Earth–Sun distance. These circular orbits use Kepler’s law with 12 seconds per year. Star sizes and colours are illustrative.',
 source:'https://science.nasa.gov/solar-system/what-is-a-barycenter/',
 draw(line,ball){
  for(const [r,c,s] of [[b*.14/(a+1),'#7edaff',.16+.019*a],[-a*b*.14/(a+1),'#ff9b54',.14]]){
   const pos=t=>[r*cos(t),0,r*sin(t)];
   line(Array.from({length:121},(_,i)=>pos(i*PI/60)),c,.012);
   ball(pos(phase),s,c);
  }
 }
};
