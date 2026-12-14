const lab={
 category:'Planetary science',color:'#ffce93',pitch:.35,scale:5.65,
 controls:[['Sun height',-45,45,24,v=>v+'°'],['Rotation',1,10,3,v=>v+'×']],
 measure:'Light on rings',metric:a=>Math.round(Math.abs(Math.sin(a*Math.PI/180))*100)+'%',
 speed:(_,b)=>b*.08,
 question:'Why do the rings go dark near 0°?',
 lesson:'Drag above the planet and move the Sun across the ring plane. The same rays spread over more area as the angle falls. The readout shows projected sunlight on a flat sheet relative to direct overhead light. The real rings are swarms of icy particles. This illustration exaggerates the gaps and speeds up cloud motion.',
 source:'https://science.nasa.gov/saturn/facts/',
 draw(line,ball){
  function half(sign){
   for(let i=0;i<32;i++){
    if(i===20||i===21)continue;
    const r=1.24+i*.035;
    line(Array.from({length:81},(_,j)=>{
     const t=sign*j*PI/80-yaw;
     return [r*cos(t),0,r*sin(t)];
    }),'hsla(36,60%,74%,'+((i%3?.6:.98)*(.13+sqrt(Math.abs(sin(a*PI/180)))))+')',.024);
   }
  }
  half(-1);ball([0,0,0],1,'#e4b87b');
  ball([.94*cos(phase),.25,.94*sin(phase)],.042,'#9c6937');half(1);
 }
};
