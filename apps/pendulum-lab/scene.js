const worlds=['Moon','Mars','Earth'], gravity=[1.62,3.71,9.81];
const lab={
 category:'Motion & gravity',color:'#80efd8',pitch:.08,scale:3.75,
 controls:[['Length',4,20,15,v=>(v/10).toFixed(1)+' m'],['Gravity',0,2,2,v=>worlds[v]]],
 measure:'One full swing',metric:(a,b)=>(2*Math.PI*Math.sqrt(a/10/gravity[b])).toFixed(2)+' s',
 speed:(a,b)=>sqrt(gravity[b]/(a/10)),
 question:'Can you make a two-second clock?',
 lesson:'Try a one-metre pendulum on Earth. One full swing returns to the starting side. Switch to the Moon without changing the length and watch it slow down. This small-angle model uses a 14° release, a point mass and no friction. The time for one cycle is approximately 2π√(length ÷ gravity).',
 source:'https://phet.colorado.edu/en/simulations/pendulum-lab',
 draw(line,ball){
  const t=.244*cos(phase),p=[a*.1*sin(t),.9-a*.1*cos(t),0];
  line([[-1,.9,0],[1,.9,0]],'#88aab5',.05);
  line([[0,.9,0],p],'#eaf2ff',.022);
  ball([0,.9,0],.08,'#cbf8f2');ball(p,.21,'#e3a657');
 }
};
